import { Calendar, Trophy, Settings, Zap } from "lucide-react";
import { useApp } from "../context/AppContext";
import type { Page } from "../context/AppContext";
import { useState } from "react";

export function Navbar() {
  const { page, setPage, geminiKey, setGeminiKey } = useApp();
  const [showSettings, setShowSettings] = useState(false);
  const [keyInput, setKeyInput] = useState(geminiKey);

  const navItems: { id: Page; label: string; icon: React.ReactNode }[] = [
    { id: "calendar", label: "Calendar", icon: <Calendar size={16} /> },
    { id: "standings", label: "Standings", icon: <Trophy size={16} /> },
  ];

  return (
    <>
      <nav className="sticky top-0 z-50 border-b border-slate-800 bg-slate-900/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <button
              onClick={() => setPage("calendar")}
              className="flex items-center gap-2 group cursor-pointer"
            >
              <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
                <Zap size={16} className="text-slate-900 fill-slate-900" />
              </div>
              <span className="font-black text-lg tracking-tight text-white">
                FENNEC<span className="text-emerald-500">F1</span>
              </span>
            </button>

            {/* Nav links */}
            <div className="flex items-center gap-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setPage(item.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all cursor-pointer ${
                    page === item.id
                      ? "bg-emerald-500 text-slate-900"
                      : "text-slate-400 hover:text-white hover:bg-slate-800"
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
              <button
                onClick={() => setShowSettings(true)}
                className="ml-2 p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
                title="Settings"
              >
                <Settings size={16} />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Settings modal */}
      {showSettings && (
        <div
          className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
          onClick={() => setShowSettings(false)}
        >
          <div
            className="bg-slate-800 border border-slate-700 rounded-2xl p-6 w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-bold text-white mb-1">Settings</h2>
            <p className="text-sm text-slate-400 mb-4">
              Configure your API keys for AI-powered features.
            </p>
            <label className="block text-sm font-medium text-slate-300 mb-1">
              Gemini API Key
            </label>
            <input
              type="password"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="AIza..."
              className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 mb-4"
            />
            <p className="text-xs text-slate-500 mb-4">
              Required for Track Insights and Championship Standings. Get a free key at{" "}
              <span className="text-emerald-400">aistudio.google.com</span>.
              Your key is stored only in your browser.
            </p>
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setShowSettings(false)}
                className="px-4 py-2 rounded-lg text-sm text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setGeminiKey(keyInput);
                  setShowSettings(false);
                }}
                className="px-4 py-2 rounded-lg text-sm bg-emerald-500 text-slate-900 font-semibold hover:bg-emerald-400 transition-colors cursor-pointer"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
