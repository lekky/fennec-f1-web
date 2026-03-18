// Gemini API helper - requires VITE_GEMINI_API_KEY in .env

const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";

export interface TrackInsights {
  history: string;
  overview: string;
  previousWinner: string;
  fastestLap: string;
  funFacts: string[];
}

export async function getTrackInsights(
  raceName: string,
  circuit: string,
  apiKey: string
): Promise<TrackInsights> {
  const prompt = `You are an F1 expert. For the ${raceName} held at ${circuit}, provide a JSON response with these exact keys:
- "history": A brief 2-sentence history of this Grand Prix
- "overview": A 2-sentence circuit overview (length, corners, key characteristics)
- "previousWinner": The race winner at this venue in 2025 (driver name and team)
- "fastestLap": The all-time fastest lap record at this circuit (time, driver, year)
- "funFacts": An array of exactly 3 interesting fun facts about this circuit or race

Respond ONLY with valid JSON, no markdown, no extra text.`;

  const body = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.7,
      topK: 40,
      topP: 0.95,
      maxOutputTokens: 600,
    },
  };

  const res = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Gemini API error ${res.status}: ${err}`);
  }

  const data = await res.json();
  const text: string = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

  // Strip markdown code fences if present
  const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

  try {
    return JSON.parse(cleaned) as TrackInsights;
  } catch {
    throw new Error(`Failed to parse Gemini response: ${cleaned}`);
  }
}

export interface StandingsData {
  drivers: DriverStanding[];
  constructors: ConstructorStanding[];
}

export interface DriverStanding {
  position: number;
  driver: string;
  team: string;
  points: number;
  wins: number;
  nationality: string;
}

export interface ConstructorStanding {
  position: number;
  team: string;
  points: number;
  wins: number;
}

export async function getChampionshipStandings(
  apiKey: string
): Promise<StandingsData> {
  const prompt = `You are an F1 data provider. The 2026 F1 season is underway. Based on your knowledge, provide the current 2026 Formula 1 World Championship standings as of the latest race in JSON format.

Use this exact structure:
{
  "drivers": [
    {"position": 1, "driver": "Full Name", "team": "Team Name", "points": 0, "wins": 0, "nationality": "Country"},
    ...top 10 drivers
  ],
  "constructors": [
    {"position": 1, "team": "Team Name", "points": 0, "wins": 0},
    ...all 10 teams
  ]
}

The 2026 teams are: Mercedes, Red Bull Racing, Ferrari, McLaren, Aston Martin, Alpine, Williams, Haas, Sauber (Audi), Racing Bulls.

If you don't have real 2026 season data, provide plausible projections clearly noting they are estimated.

Respond ONLY with valid JSON, no markdown, no extra text.`;

  const body = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.3,
      maxOutputTokens: 1000,
    },
  };

  const res = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Gemini API error ${res.status}: ${err}`);
  }

  const data = await res.json();
  const text: string = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

  try {
    return JSON.parse(cleaned) as StandingsData;
  } catch {
    throw new Error(`Failed to parse standings: ${cleaned}`);
  }
}
