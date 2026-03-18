import { motion } from "framer-motion";
import { MapPin, Calendar, ChevronRight, Flag } from "lucide-react";
import { format, isPast, parseISO } from "date-fns";
import { calendar2026 } from "../data/calendar2026";
import { useApp } from "../context/AppContext";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.04 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export function CalendarPage() {
  const { navigateToRace } = useApp();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-emerald-500 text-sm font-semibold tracking-widest uppercase mb-2">
          <Flag size={14} />
          2026 Season
        </div>
        <h1 className="text-4xl font-black text-white tracking-tight">
          Race Calendar
        </h1>
        <p className="text-slate-400 mt-1">
          {calendar2026.length} Grand Prix · Formula 1 World Championship
        </p>
      </div>

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
      >
        {calendar2026.map((race) => {
          const raceDate = parseISO(race.date);
          const completed = isPast(raceDate);
          const isNext = !completed && calendar2026.find(r => !isPast(parseISO(r.date)))?.round === race.round;

          return (
            <motion.button
              key={race.round}
              variants={item}
              onClick={() => navigateToRace(race.round)}
              className={`group text-left rounded-2xl border p-5 transition-all duration-200 cursor-pointer w-full ${
                isNext
                  ? "border-emerald-500/60 bg-emerald-500/5 hover:border-emerald-400 hover:bg-emerald-500/10"
                  : completed
                  ? "border-slate-700/50 bg-slate-800/40 hover:border-slate-600 hover:bg-slate-800/70"
                  : "border-slate-700/50 bg-slate-800/40 hover:border-slate-600 hover:bg-slate-800/70"
              }`}
            >
              {/* Round + status */}
              <div className="flex items-start justify-between mb-3">
                <span className="text-xs font-bold text-slate-500 tracking-widest uppercase">
                  Round {race.round}
                </span>
                <span
                  className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                    completed
                      ? "bg-slate-700 text-slate-400"
                      : isNext
                      ? "bg-emerald-500 text-slate-900"
                      : "bg-slate-700/60 text-slate-300"
                  }`}
                >
                  {completed ? "Completed" : isNext ? "Next Race" : "Upcoming"}
                </span>
              </div>

              {/* Race name */}
              <h3 className="font-black text-white text-base leading-tight mb-1 group-hover:text-emerald-400 transition-colors">
                {race.name}
              </h3>

              {/* Circuit */}
              <p className="text-xs text-slate-500 mb-3">{race.circuit}</p>

              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <MapPin size={11} className="text-emerald-500 shrink-0" />
                  {race.location}, {race.country}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Calendar size={11} className="text-emerald-500 shrink-0" />
                  {format(raceDate, "d MMM yyyy")}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-end text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-xs font-semibold mr-1">View</span>
                <ChevronRight size={14} />
              </div>
            </motion.button>
          );
        })}
      </motion.div>
    </div>
  );
}
