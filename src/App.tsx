import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Background3D from './components/Background3D';
import HomeScreen from './components/HomeScreen';
import GameModeScreen from './components/GameModeScreen';
import ReflexDuelGame from './components/ReflexDuel/ReflexDuelGame';
import GlobalSyncGame from './components/GlobalSync/GlobalSyncGame';
import NeuroFocusGame from './components/NeuroFocus/NeuroFocusGame';
import TimeFractureGame from './components/TimeFracture/TimeFractureGame';
import AdrenalineGame from './components/AdrenalineOverdrive/AdrenalineGame';
import FocusTrainingGame from './components/FocusTraining/FocusTrainingGame';
import LeaderboardScreen from './components/Leaderboard/LeaderboardScreen';
import ComboStormGame from './components/ComboStorm/ComboStormGame';
import QuantumPulseGame from './components/QuantumPulse/QuantumPulseGame';
import WorldSyncGame from './components/WorldSync/WorldSyncGame';

type Screen = 'home' | 'modes' | 'game';

function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('home');
  const [selectedMode, setSelectedMode] = useState<number | null>(null);

  const handleStartGame = () => {
    setCurrentScreen('modes');
  };

  const handleLeaderboard = () => {
    setCurrentScreen('modes');
    setSelectedMode(7);
  };

  const handleBack = () => {
    setCurrentScreen('home');
    setSelectedMode(null);
  };

  const handleSelectMode = (modeId: number) => {
    setSelectedMode(modeId);
    if (modeId === 1 || modeId === 2 || modeId === 3 || modeId === 4 || modeId === 5 || modeId === 6 || modeId === 7 || modeId === 8 || modeId === 9 || modeId === 10) {
      // All game modes and leaderboard
      setCurrentScreen('game');
    } else {
      // Other modes - to be implemented
      console.log(`Selected mode: ${modeId}`);
    }
  };

  const handleBackToModes = () => {
    setCurrentScreen('modes');
    setSelectedMode(null);
  };

  return (
    <div className="w-full h-screen bg-black overflow-hidden">
      <Background3D />
      
      <AnimatePresence mode="wait">
        {currentScreen === 'home' && (
          <motion.div
            key="home"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
          >
            <HomeScreen
              onStartGame={handleStartGame}
              onLeaderboard={handleLeaderboard}
            />
          </motion.div>
        )}

        {currentScreen === 'modes' && (
          <motion.div
            key="modes"
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
          >
            <GameModeScreen
              onBack={handleBack}
              onSelectMode={handleSelectMode}
            />
          </motion.div>
        )}

        {currentScreen === 'game' && selectedMode === 1 && (
          <motion.div
            key="reflex-duel"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
          >
            <ReflexDuelGame onBack={handleBackToModes} />
          </motion.div>
        )}

        {currentScreen === 'game' && selectedMode === 2 && (
          <motion.div
            key="global-sync"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
          >
            <GlobalSyncGame onBack={handleBackToModes} />
          </motion.div>
        )}

        {currentScreen === 'game' && selectedMode === 3 && (
          <motion.div
            key="neurofocus"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
          >
            <NeuroFocusGame onBack={handleBackToModes} />
          </motion.div>
        )}

        {currentScreen === 'game' && selectedMode === 4 && (
          <motion.div
            key="time-fracture"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
          >
            <TimeFractureGame onBack={handleBackToModes} />
          </motion.div>
        )}

        {currentScreen === 'game' && selectedMode === 5 && (
          <motion.div
            key="adrenaline"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
          >
            <AdrenalineGame onBack={handleBackToModes} />
          </motion.div>
        )}

        {currentScreen === 'game' && selectedMode === 6 && (
          <motion.div
            key="focus-training"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
          >
            <FocusTrainingGame onBack={handleBackToModes} />
          </motion.div>
        )}

        {currentScreen === 'game' && selectedMode === 7 && (
          <motion.div
            key="leaderboard"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
          >
            <LeaderboardScreen onBack={handleBackToModes} />
          </motion.div>
        )}

        {currentScreen === 'game' && selectedMode === 8 && (
          <motion.div
            key="combo-storm"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
          >
            <ComboStormGame onBack={handleBackToModes} />
          </motion.div>
        )}

        {currentScreen === 'game' && selectedMode === 9 && (
          <motion.div
            key="quantum-pulse"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
          >
            <QuantumPulseGame onBack={handleBackToModes} />
          </motion.div>
        )}

        {currentScreen === 'game' && selectedMode === 10 && (
          <motion.div
            key="world-sync"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
          >
            <WorldSyncGame onBack={handleBackToModes} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Vignette Effect */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(circle at center, transparent 0%, rgba(0, 0, 0, 0.8) 100%)',
        }}
      />
    </div>
  );
}

export default App;
