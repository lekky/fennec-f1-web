import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Clock,
  Trophy,
  Zap,
  BookOpen,
  Sparkles,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { format, isPast, parseISO } from "date-fns";
import { calendar2026 } from "../data/calendar2026";
import { useApp } from "../context/AppContext";
import { getTrackInsights } from "../lib/gemini";
import type { TrackInsights } from "../lib/gemini";
import {
  fetchMeetings,
  fetchSessions,
  getSessionFinalResults,
} from "../lib/openf1";
import type { FinalResult, OpenF1Session } from "../lib/openf1";

function SessionTypeIcon({ type }: { type: string }) {
  switch (type) {
    case "race": return <Trophy size={13} className="text-emerald-500" />;
    case "qualifying":
    case "sprint_qualifying": return <Zap size={13} className="text-yellow-400" />;
    case "sprint": return <Zap size={13} className="text-orange-400" />;
    default: return <Clock size={13} className="text-slate-400" />;
  }
}

function SessionRow({
  session,
  meetingKey,
}: {
  session: { name: string; dateStart: string; dateEnd: string; type: string };
  meetingKey: number | null;
}) {
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState<FinalResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionKey, setSessionKey] = useState<number | null>(null);

  const sessionDate = parseISO(session.dateStart);
  const isCompleted = isPast(parseISO(session.dateEnd));

  async function loadResults() {
    if (!meetingKey || sessionKey !== null) {
      if (sessionKey) {
        setOpen((o) => !o);
      }
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const sessions: OpenF1Session[] = await fetchSessions(meetingKey);
      const match = sessions.find(
        (s) =>
          s.session_name.toLowerCase().includes(session.name.toLowerCase()) ||
          session.name.toLowerCase().includes(s.session_name.toLowerCase())
      );
      if (!match) {
        setError("Session data not yet available.");
        setLoading(false);
        return;
      }
      setSessionKey(match.session_key);
      const res = await getSessionFinalResults(match.session_key);
      setResults(res);
      setOpen(true);
    } catch (e) {
      setError("Could not load results.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-xl border border-slate-700/60 overflow-hidden">
      <div
        className={`flex items-center justify-between px-4 py-3 ${
          isCompleted ? "bg-slate-800/60" : "bg-slate-800/30"
        }`}
      >
        <div className="flex items-center gap-3">
          <SessionTypeIcon type={session.type} />
          <div>
            <p className="text-sm font-semibold text-white">{session.name}</p>
            <p className="text-xs text-slate-400">
              {format(sessionDate, "EEE d MMM · HH:mm")} UTC
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-medium ${
              isCompleted
                ? "bg-slate-700 text-slate-300"
                : "bg-emerald-500/20 text-emerald-400"
            }`}
          >
            {isCompleted ? "Completed" : "Upcoming"}
          </span>
          {isCompleted && meetingKey && (
            <button
              onClick={loadResults}
              className="flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300 font-medium transition-colors cursor-pointer"
            >
              {loading ? (
                <Loader2 size={12} className="animate-spin" />
              ) : (
                <>
                  Results
                  {open ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                </>
              )}
            </button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {open && results.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="px-4 py-3 border-t border-slate-700/60 space-y-2">
              {results.map((r) => (
                <div key={r.driverNumber} className="flex items-center gap-3">
                  <span className="text-xs font-bold w-5 text-center text-slate-400">
                    {r.position}
                  </span>
                  <div
                    className="w-1 h-8 rounded-full shrink-0"
                    style={{ backgroundColor: r.teamColour }}
                  />
                  {r.headshotUrl && (
                    <img
                      src={r.headshotUrl}
                      alt={r.driverName}
                      className="w-7 h-7 rounded-full object-cover bg-slate-700"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">
                      {r.driverName}
                    </p>
                    <p className="text-xs text-slate-400 truncate">{r.teamName}</p>
                  </div>
                  <span className="text-xs font-mono text-slate-500 shrink-0">
                    #{r.driverNumber}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
        {open && error && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-4 py-3 border-t border-slate-700/60">
              <p className="text-xs text-red-400">{error}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function InsightCard({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-700/60 bg-slate-800/40 p-4">
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <h4 className="text-xs font-bold tracking-widest uppercase text-slate-400">
          {title}
        </h4>
      </div>
      <div className="text-sm text-slate-200 leading-relaxed">{children}</div>
    </div>
  );
}

export function RaceDetailPage() {
  const { selectedRound, setPage, geminiKey } = useApp();
  const race = calendar2026.find((r) => r.round === selectedRound);

  const [insights, setInsights] = useState<TrackInsights | null>(null);
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [insightsError, setInsightsError] = useState<string | null>(null);
  const [meetingKey, setMeetingKey] = useState<number | null>(null);

  useEffect(() => {
    if (!race) return;
    // Try to find the OpenF1 meeting key
    fetchMeetings(2026)
      .then((meetings) => {
        const match = meetings.find(
          (m) =>
            m.location.toLowerCase().includes(race.location.toLowerCase()) ||
            race.location.toLowerCase().includes(m.location.toLowerCase())
        );
        if (match) setMeetingKey(match.meeting_key);
      })
      .catch(() => {});
  }, [race]);

  useEffect(() => {
    if (!race || !geminiKey) return;
    setInsightsLoading(true);
    setInsightsError(null);
    getTrackInsights(race.name, race.circuit, geminiKey)
      .then(setInsights)
      .catch((e) => setInsightsError(e.message))
      .finally(() => setInsightsLoading(false));
  }, [race, geminiKey]);

  if (!race) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-slate-400">
        Race not found.
      </div>
    );
  }

  const raceDate = parseISO(race.date);

  // Circuit layout image from Wikipedia SVG (publicly available)
  const circuitImageMap: Record<string, string> = {
    "Albert Park Circuit": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Albert_Park_Circuit_2021.svg/400px-Albert_Park_Circuit_2021.svg.png",
    "Shanghai International Circuit": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Shanghai_International_Circuit_track_map.svg/400px-Shanghai_International_Circuit_track_map.svg.png",
    "Suzuka International Racing Course": "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b0/Suzuka_Circuit_track_map.svg/400px-Suzuka_Circuit_track_map.svg.png",
    "Bahrain International Circuit": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/Bahrain_International_Circuit--Grand_Prix_Layout.svg/400px-Bahrain_International_Circuit--Grand_Prix_Layout.svg.png",
    "Jeddah Corniche Circuit": "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/Jeddah_Corniche_Circuit.svg/400px-Jeddah_Corniche_Circuit.svg.png",
    "Miami International Autodrome": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Miami_International_Autodrome_track_map.svg/400px-Miami_International_Autodrome_track_map.svg.png",
    "Autodromo Enzo e Dino Ferrari": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Autodromo_enzo_e_dino_ferrari_map.svg/400px-Autodromo_enzo_e_dino_ferrari_map.svg.png",
    "Circuit de Monaco": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7h/Monte_Carlo_Formula_1_track_map.svg/400px-Monte_Carlo_Formula_1_track_map.svg.png",
    "Circuit de Barcelona-Catalunya": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/06/Circuit_de_barcelona_catalunya.svg/400px-Circuit_de_barcelona_catalunya.svg.png",
    "Circuit Gilles-Villeneuve": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Circuit_Gilles_Villeneuve_track_map.svg/400px-Circuit_Gilles_Villeneuve_track_map.svg.png",
    "Red Bull Ring": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Red_Bull_Ring_track_map.svg/400px-Red_Bull_Ring_track_map.svg.png",
    "Silverstone Circuit": "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/Silverstone_circuit_2010.svg/400px-Silverstone_circuit_2010.svg.png",
    "Circuit de Spa-Francorchamps": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Spa-Francorchamps_track_map.svg/400px-Spa-Francorchamps_track_map.svg.png",
    "Hungaroring": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9c/Hungaroring_track_map.svg/400px-Hungaroring_track_map.svg.png",
    "Circuit Zandvoort": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Zandvoort_track_map.svg/400px-Zandvoort_track_map.svg.png",
    "Autodromo Nazionale Monza": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c9/Monza_track_map.svg/400px-Monza_track_map.svg.png",
    "Baku City Circuit": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/33/Baku_Formula_1_track.svg/400px-Baku_Formula_1_track.svg.png",
    "Marina Bay Street Circuit": "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Marina_Bay_Circuit_2023.svg/400px-Marina_Bay_Circuit_2023.svg.png",
    "Circuit of the Americas": "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e9/Circuit_of_the_Americas_track_map.svg/400px-Circuit_of_the_Americas_track_map.svg.png",
    "Autodromo Hermanos Rodriguez": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/73/Autodromo_Hermanos_Rodriguez_track_map.svg/400px-Autodromo_Hermanos_Rodriguez_track_map.svg.png",
    "Autodromo Jose Carlos Pace": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/Interlagos-track-map.svg/400px-Interlagos-track-map.svg.png",
    "Las Vegas Street Circuit": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Las_Vegas_Street_Circuit.svg/400px-Las_Vegas_Street_Circuit.svg.png",
    "Lusail International Circuit": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Lusail_International_Circuit_track_map.svg/400px-Lusail_International_Circuit_track_map.svg.png",
    "Yas Marina Circuit": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a3/Yas_Marina_Circuit_track_map.svg/400px-Yas_Marina_Circuit_track_map.svg.png",
  };

  const circuitImageUrl = circuitImageMap[race.circuit];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
    >
      {/* Back button */}
      <button
        onClick={() => setPage("calendar")}
        className="flex items-center gap-2 text-slate-400 hover:text-white text-sm font-medium mb-8 transition-colors cursor-pointer group"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
        Back to Calendar
      </button>

      {/* Hero */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-emerald-500 text-xs font-bold tracking-widest uppercase mb-2">
          Round {race.round} · 2026 FIA Formula One World Championship
        </div>
        <h1 className="text-5xl sm:text-6xl font-black text-white tracking-tight leading-none mb-3">
          {race.name}
        </h1>
        <div className="flex flex-wrap items-center gap-4 text-slate-400">
          <div className="flex items-center gap-1.5">
            <MapPin size={14} className="text-emerald-500" />
            <span className="text-sm">{race.circuit}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar size={14} className="text-emerald-500" />
            <span className="text-sm">{format(raceDate, "EEEE, d MMMM yyyy")}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: Track layout + sessions */}
        <div className="lg:col-span-2 space-y-6">
          {/* Circuit layout */}
          {circuitImageUrl && (
            <div className="rounded-2xl border border-slate-700/60 bg-slate-800/40 p-6">
              <h3 className="text-xs font-bold tracking-widest uppercase text-slate-400 mb-4 flex items-center gap-2">
                <MapPin size={13} />
                Track Layout
              </h3>
              <div className="flex items-center justify-center bg-slate-900/50 rounded-xl p-4">
                <img
                  src={circuitImageUrl}
                  alt={`${race.circuit} layout`}
                  className="max-h-56 object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).parentElement!.style.display = "none";
                  }}
                />
              </div>
            </div>
          )}

          {/* Session Schedule */}
          <div className="rounded-2xl border border-slate-700/60 bg-slate-800/40 p-6">
            <h3 className="text-xs font-bold tracking-widest uppercase text-slate-400 mb-4 flex items-center gap-2">
              <Clock size={13} />
              Session Schedule
            </h3>
            <div className="space-y-2">
              {race.sessions.map((session) => (
                <SessionRow
                  key={session.name}
                  session={session}
                  meetingKey={meetingKey}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right column: Track insights */}
        <div className="space-y-4">
          {!geminiKey ? (
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5">
              <div className="flex items-start gap-3">
                <AlertCircle size={16} className="text-amber-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-amber-300 mb-1">
                    Gemini API Key Required
                  </p>
                  <p className="text-xs text-amber-400/80 leading-relaxed">
                    Add your Gemini API key in Settings (⚙️ top right) to unlock
                    AI-powered track insights, history, and fun facts.
                  </p>
                </div>
              </div>
            </div>
          ) : insightsLoading ? (
            <div className="rounded-2xl border border-slate-700/60 bg-slate-800/40 p-6 flex items-center gap-3 text-slate-400">
              <Loader2 size={16} className="animate-spin text-emerald-500" />
              <span className="text-sm">Loading track insights…</span>
            </div>
          ) : insightsError ? (
            <div className="rounded-2xl border border-red-500/30 bg-red-500/5 p-4">
              <p className="text-xs text-red-400">{insightsError}</p>
            </div>
          ) : insights ? (
            <>
              <InsightCard
                icon={<BookOpen size={13} className="text-emerald-500" />}
                title="History"
              >
                {insights.history}
              </InsightCard>
              <InsightCard
                icon={<MapPin size={13} className="text-emerald-500" />}
                title="Circuit Overview"
              >
                {insights.overview}
              </InsightCard>
              <InsightCard
                icon={<Trophy size={13} className="text-yellow-400" />}
                title="2025 Winner"
              >
                {insights.previousWinner}
              </InsightCard>
              <InsightCard
                icon={<Zap size={13} className="text-yellow-400" />}
                title="Fastest Lap Record"
              >
                <span className="font-mono text-emerald-400">{insights.fastestLap}</span>
              </InsightCard>
              <div className="rounded-2xl border border-slate-700/60 bg-slate-800/40 p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles size={13} className="text-emerald-500" />
                  <h4 className="text-xs font-bold tracking-widest uppercase text-slate-400">
                    Fun Facts
                  </h4>
                </div>
                <ul className="space-y-2">
                  {insights.funFacts.map((fact, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-200">
                      <span className="text-emerald-500 font-bold mt-0.5 shrink-0">
                        {i + 1}.
                      </span>
                      {fact}
                    </li>
                  ))}
                </ul>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </motion.div>
  );
}
