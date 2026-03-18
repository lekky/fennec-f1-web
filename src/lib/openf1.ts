const BASE_URL = "https://api.openf1.org/v1";

export interface OpenF1Meeting {
  meeting_key: number;
  meeting_name: string;
  meeting_official_name: string;
  location: string;
  country_name: string;
  circuit_short_name: string;
  date_start: string;
  year: number;
}

export interface OpenF1Session {
  session_key: number;
  session_name: string;
  session_type: string;
  date_start: string;
  date_end: string;
  meeting_key: number;
  year: number;
}

export interface OpenF1Driver {
  driver_number: number;
  broadcast_name: string;
  full_name: string;
  name_acronym: string;
  team_name: string;
  team_colour: string;
  headshot_url: string;
  country_code: string;
}

export interface OpenF1Position {
  date: string;
  driver_number: number;
  meeting_key: number;
  position: number;
  session_key: number;
}

export async function fetchMeetings(year = 2026): Promise<OpenF1Meeting[]> {
  const res = await fetch(`${BASE_URL}/meetings?year=${year}`);
  if (!res.ok) throw new Error(`OpenF1 meetings error: ${res.status}`);
  return res.json();
}

export async function fetchSessions(meetingKey: number): Promise<OpenF1Session[]> {
  const res = await fetch(`${BASE_URL}/sessions?meeting_key=${meetingKey}`);
  if (!res.ok) throw new Error(`OpenF1 sessions error: ${res.status}`);
  return res.json();
}

export async function fetchDrivers(sessionKey: number): Promise<OpenF1Driver[]> {
  const res = await fetch(`${BASE_URL}/drivers?session_key=${sessionKey}`);
  if (!res.ok) throw new Error(`OpenF1 drivers error: ${res.status}`);
  return res.json();
}

export async function fetchPositions(sessionKey: number): Promise<OpenF1Position[]> {
  const res = await fetch(`${BASE_URL}/position?session_key=${sessionKey}`);
  if (!res.ok) throw new Error(`OpenF1 positions error: ${res.status}`);
  return res.json();
}

export interface FinalResult {
  position: number;
  driverNumber: number;
  driverName: string;
  teamName: string;
  teamColour: string;
  headshotUrl: string;
  acronym: string;
}

export async function getSessionFinalResults(sessionKey: number): Promise<FinalResult[]> {
  const [positions, drivers] = await Promise.all([
    fetchPositions(sessionKey),
    fetchDrivers(sessionKey),
  ]);

  // Group by driver_number, take latest timestamp
  const latestByDriver = new Map<number, OpenF1Position>();
  for (const pos of positions) {
    const existing = latestByDriver.get(pos.driver_number);
    if (!existing || pos.date > existing.date) {
      latestByDriver.set(pos.driver_number, pos);
    }
  }

  const driverMap = new Map<number, OpenF1Driver>();
  for (const d of drivers) driverMap.set(d.driver_number, d);

  return Array.from(latestByDriver.values())
    .sort((a, b) => a.position - b.position)
    .slice(0, 10)
    .map((pos) => {
      const d = driverMap.get(pos.driver_number);
      return {
        position: pos.position,
        driverNumber: pos.driver_number,
        driverName: d?.full_name ?? `Driver #${pos.driver_number}`,
        teamName: d?.team_name ?? "Unknown",
        teamColour: d ? `#${d.team_colour}` : "#10b981",
        headshotUrl: d?.headshot_url ?? "",
        acronym: d?.name_acronym ?? "???",
      };
    });
}
