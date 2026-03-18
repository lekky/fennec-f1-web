import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Trophy, Users, AlertCircle, Loader2, RefreshCw } from "lucide-react";
import { useApp } from "../context/AppContext";
import { getChampionshipStandings } from "../lib/gemini";
import type { StandingsData } from "../lib/gemini";

const TEAM_COLORS: Record<string, string> = {
  "Mercedes": "#00D2BE",
  "Red Bull Racing": "#3671C6",
  "Ferrari": "#E8002D",
  "McLaren": "#FF8000",
  "Aston Martin": "#358C75",
  "Alpine": "#FF87BC",
  "Williams": "#64C4FF",
  "Haas": "#B6BABD",
  "Sauber": "#52E252",
  "Racing Bulls": "#6692FF",
  "Audi": "#52E252",
};

function getTeamColor(team: string): string {
  for (const [key, color] of Object.entries(TEAM_COLORS)) {
    if (team.toLowerCase().includes(key.toLowerCase()) || key.toLowerCase().includes(team.toLowerCase())) {
      return color;
    }
  }
  return "#10b981";
}

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.04 } },
};
const item = {
  hidden: { opacity: 0, x: -12 },
  show: { opacity: 1, x: 0 },
};

export function StandingsPage() {
  const { geminiKey } = useApp();
  const [tab, setTab] = useState<"drivers" | "constructors">("drivers");
  const [standings, setStandings] = useState<StandingsData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadStandings() {
    if (!geminiKey) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getChampionshipStandings(geminiKey);
      setStandings(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load standings");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (geminiKey && !standings) {
      loadStandings();
    }
  }, [geminiKey]);

  const maxDriverPoints = standings?.drivers[0]?.points ?? 1;
  const maxConstructorPoints = standings?.constructors[0]?.points ?? 1;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-emerald-500 text-sm font-semibold tracking-widest uppercase mb-2">
          <Trophy size={14} />
          2026 Season
        </div>
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-4xl font-black text-white tracking-tight">
              Championship
            </h1>
            <p className="text-slate-400 mt-1">
              Formula 1 World Championship Standings
            </p>
          </div>
          {standings && geminiKey && (
            <button
              onClick={loadStandings}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-400 hover:text-white border border-slate-700 hover:border-slate-500 transition-all cursor-pointer"
            >
              <RefreshCw size={13} />
              Refresh
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-slate-800/60 rounded-xl w-fit mb-6">
        <button
          onClick={() => setTab("drivers")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
            tab === "drivers"
              ? "bg-emerald-500 text-slate-900"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Users size={14} />
          Drivers
        </button>
        <button
          onClick={() => setTab("constructors")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
            tab === "constructors"
              ? "bg-emerald-500 text-slate-900"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Trophy size={14} />
          Constructors
        </button>
      </div>

      {/* Content */}
      {!geminiKey ? (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-6">
          <div className="flex items-start gap-3">
            <AlertCircle size={18} className="text-amber-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-base font-semibold text-amber-300 mb-1">
                Gemini API Key Required
              </p>
              <p className="text-sm text-amber-400/80 leading-relaxed">
                Championship standings are powered by Gemini AI. Add your API key
                in Settings (⚙️ top right) to load the standings.
              </p>
            </div>
          </div>
        </div>
      ) : loading ? (
        <div className="flex items-center gap-3 text-slate-400 py-12">
          <Loader2 size={20} className="animate-spin text-emerald-500" />
          <span>Loading standings from Gemini AI…</span>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/5 p-4">
          <p className="text-sm text-red-400 mb-2">{error}</p>
          <button
            onClick={loadStandings}
            className="text-xs text-emerald-400 hover:text-emerald-300 cursor-pointer"
          >
            Try again
          </button>
        </div>
      ) : standings ? (
        <>
          {tab === "drivers" && (
            <motion.div
              key="drivers"
              variants={container}
              initial="hidden"
              animate="show"
              className="space-y-2"
            >
              {standings.drivers.map((d, idx) => {
                const color = getTeamColor(d.team);
                const barWidth = Math.round((d.points / maxDriverPoints) * 100);
                return (
                  <motion.div
                    key={d.driver}
                    variants={item}
                    className="rounded-xl border border-slate-700/60 bg-slate-800/40 px-5 py-4 overflow-hidden relative"
                  >
                    {/* Progress bar background */}
                    <div
                      className="absolute inset-y-0 left-0 opacity-10 rounded-xl transition-all duration-700"
                      style={{ width: `${barWidth}%`, backgroundColor: color }}
                    />
                    <div className="relative flex items-center gap-4">
                      <span
                        className={`text-lg font-black w-8 text-center shrink-0 ${
                          idx === 0 ? "text-yellow-400" : "text-slate-500"
                        }`}
                      >
                        {d.position}
                      </span>
                      <div
                        className="w-1 h-10 rounded-full shrink-0"
                        style={{ backgroundColor: color }}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-white text-sm">{d.driver}</p>
                        <p className="text-xs text-slate-400">{d.team}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-lg font-black text-white">{d.points}</p>
                        <p className="text-xs text-slate-500">pts</p>
                      </div>
                      <div className="text-right shrink-0 hidden sm:block">
                        <p className="text-sm font-bold text-slate-300">{d.wins}</p>
                        <p className="text-xs text-slate-500">wins</p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}

          {tab === "constructors" && (
            <motion.div
              key="constructors"
              variants={container}
              initial="hidden"
              animate="show"
              className="space-y-2"
            >
              {standings.constructors.map((c, idx) => {
                const color = getTeamColor(c.team);
                const barWidth = Math.round((c.points / maxConstructorPoints) * 100);
                return (
                  <motion.div
                    key={c.team}
                    variants={item}
                    className="rounded-xl border border-slate-700/60 bg-slate-800/40 px-5 py-4 overflow-hidden relative"
                  >
                    <div
                      className="absolute inset-y-0 left-0 opacity-10 rounded-xl transition-all duration-700"
                      style={{ width: `${barWidth}%`, backgroundColor: color }}
                    />
                    <div className="relative flex items-center gap-4">
                      <span
                        className={`text-lg font-black w-8 text-center shrink-0 ${
                          idx === 0 ? "text-yellow-400" : "text-slate-500"
                        }`}
                      >
                        {c.position}
                      </span>
                      <div
                        className="w-1 h-10 rounded-full shrink-0"
                        style={{ backgroundColor: color }}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-white text-sm">{c.team}</p>
                        <p className="text-xs text-slate-400">Constructor</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-lg font-black text-white">{c.points}</p>
                        <p className="text-xs text-slate-500">pts</p>
                      </div>
                      <div className="text-right shrink-0 hidden sm:block">
                        <p className="text-sm font-bold text-slate-300">{c.wins}</p>
                        <p className="text-xs text-slate-500">wins</p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}

          <p className="text-xs text-slate-600 mt-4 text-center">
            Standings provided by Gemini AI · May not reflect real-time data
          </p>
        </>
      ) : null}
    </div>
  );
}
