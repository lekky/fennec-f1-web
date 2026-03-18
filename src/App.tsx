import { AppProvider, useApp } from "./context/AppContext";
import { Navbar } from "./components/Navbar";
import { CalendarPage } from "./pages/CalendarPage";
import { RaceDetailPage } from "./pages/RaceDetailPage";
import { StandingsPage } from "./pages/StandingsPage";
import { AnimatePresence, motion } from "framer-motion";

function AppContent() {
  const { page } = useApp();

  return (
    <div className="min-h-screen bg-slate-900">
      <Navbar />
      <AnimatePresence mode="wait">
        <motion.main
          key={page}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
        >
          {page === "calendar" && <CalendarPage />}
          {page === "race" && <RaceDetailPage />}
          {page === "standings" && <StandingsPage />}
        </motion.main>
      </AnimatePresence>
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
