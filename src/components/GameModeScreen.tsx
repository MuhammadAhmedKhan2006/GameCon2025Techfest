import { motion } from 'framer-motion';
import { soundManager } from '../utils/soundManager';
import { useState } from 'react';

interface GameMode {
  id: number;
  name: string;
  icon: string;
  color: string;
  glowColor: string;
  description: string;
}

const gameModes: GameMode[] = [
  {
    id: 1,
    name: 'Reflex Duel',
    icon: '⚡',
    color: '#00d4ff',
    glowColor: 'rgba(0, 212, 255, 0.6)',
    description: 'Test your reaction speed in intense 1v1 battles',
  },
  {
    id: 2,
    name: 'Global Sync Arena',
    icon: '🌐',
    color: '#b24bf3',
    glowColor: 'rgba(178, 75, 243, 0.6)',
    description: 'Compete with players worldwide in real-time',
  },
  {
    id: 3,
    name: 'NeuroFocus Lab',
    icon: '🧠',
    color: '#ff2e97',
    glowColor: 'rgba(255, 46, 151, 0.6)',
    description: 'Train your concentration and mental clarity',
  },
  {
    id: 4,
    name: 'Time Fracture',
    icon: '⏱️',
    color: '#00fff9',
    glowColor: 'rgba(0, 255, 249, 0.6)',
    description: 'Master time-based rhythm challenges',
  },
  {
    id: 5,
    name: 'Adrenaline Overdrive',
    icon: '💥',
    color: '#39ff14',
    glowColor: 'rgba(57, 255, 20, 0.6)',
    description: 'Survive increasingly intense pulse sequences',
  },
  {
    id: 6,
    name: 'Focus Training',
    icon: '🧠',
    color: '#a855f7',
    glowColor: 'rgba(168, 85, 247, 0.6)',
    description: 'Brain-wave visualization training',
  },
  {
    id: 8,
    name: 'Combo Storm',
    icon: '🔥',
    color: '#ff6b35',
    glowColor: 'rgba(255, 107, 53, 0.6)',
    description: 'Chain combos and grab power-ups',
  },
  {
    id: 9,
    name: 'Quantum Pulse',
    icon: '⚡',
    color: '#00ffff',
    glowColor: 'rgba(0, 255, 255, 0.6)',
    description: 'Adapt faster than time itself',
  },
  {
    id: 10,
    name: 'World Sync',
    icon: '🌍',
    color: '#3b82f6',
    glowColor: 'rgba(59, 130, 246, 0.6)',
    description: 'One world. One rhythm.',
  },
  {
    id: 7,
    name: 'Leaderboard',
    icon: '🏆',
    color: '#ffd700',
    glowColor: 'rgba(255, 215, 0, 0.6)',
    description: 'View global rankings and achievements',
  },
  {
    id: 11,
    name: 'Exit',
    icon: '🚪',
    color: '#ff4444',
    glowColor: 'rgba(255, 68, 68, 0.6)',
    description: 'Return to main menu',
  },
];

interface GameModeScreenProps {
  onBack: () => void;
  onSelectMode: (modeId: number) => void;
}

export default function GameModeScreen({ onBack, onSelectMode }: GameModeScreenProps) {
  const [hoveredMode, setHoveredMode] = useState<number | null>(null);

  const handleModeClick = (mode: GameMode) => {
    soundManager.playModeSound(mode.id - 1);
    soundManager.playActivate();
    
    if (mode.id === 11) {
      setTimeout(() => onBack(), 300);
    } else {
      setTimeout(() => onSelectMode(mode.id), 300);
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center px-4 py-8 overflow-y-auto">
      {/* Back Button */}
      <motion.button
        onClick={() => {
          soundManager.playClick();
          onBack();
        }}
        onMouseEnter={() => soundManager.playHover()}
        className="absolute top-8 left-8 px-6 py-3 font-orbitron font-bold text-sm tracking-wider border-2 border-neon-cyan text-neon-cyan hover:bg-neon-cyan hover:text-black transition-all z-20"
        style={{
          boxShadow: '0 0 20px rgba(0, 212, 255, 0.5)',
        }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
      >
        ← BACK
      </motion.button>

      {/* Title */}
      <motion.div
        className="text-center mb-12 mt-16"
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h1
          className="font-orbitron font-black text-5xl md:text-6xl mb-3 tracking-wider"
          style={{
            background: 'linear-gradient(90deg, #00d4ff 0%, #b24bf3 50%, #ff2e97 100%)',
            backgroundSize: '200% 100%',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          SELECT MODE
        </h1>
        <p className="font-rajdhani text-lg text-gray-400">
          Choose your neural challenge
        </p>
      </motion.div>

      {/* Game Modes Grid */}
      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl w-full px-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.8 }}
      >
        {gameModes.map((mode, index) => (
          <motion.button
            key={mode.id}
            onClick={() => handleModeClick(mode)}
            onMouseEnter={() => {
              soundManager.playHover();
              setHoveredMode(mode.id);
            }}
            onMouseLeave={() => setHoveredMode(null)}
            className="group relative p-6 overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.5 }}
            whileHover={{ scale: 1.05, y: -5 }}
            whileTap={{ scale: 0.95 }}
          >
            {/* Background Glow */}
            <motion.div
              className="absolute inset-0 opacity-20 group-hover:opacity-40 transition-opacity"
              style={{
                background: `radial-gradient(circle at center, ${mode.glowColor} 0%, transparent 70%)`,
              }}
              animate={
                hoveredMode === mode.id
                  ? {
                      scale: [1, 1.2, 1],
                    }
                  : {}
              }
              transition={{
                duration: 1.5,
                repeat: Infinity,
              }}
            />

            {/* Glass Effect Border */}
            <div
              className="absolute inset-0 glass-effect transition-all"
              style={{
                borderColor: mode.color,
                boxShadow: `0 0 20px ${mode.glowColor}, inset 0 0 20px ${mode.glowColor}`,
              }}
            />

            {/* Animated Border Scan */}
            <motion.div
              className="absolute inset-0 opacity-0 group-hover:opacity-100"
              style={{
                background: `linear-gradient(90deg, transparent 0%, ${mode.glowColor} 50%, transparent 100%)`,
              }}
              animate={{
                x: ['-100%', '200%'],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'linear',
              }}
            />

            {/* Content */}
            <div className="relative z-10 flex flex-col items-center text-center">
              {/* Icon */}
              <motion.div
                className="text-6xl mb-4"
                animate={
                  hoveredMode === mode.id
                    ? {
                        rotate: [0, 10, -10, 0],
                        scale: [1, 1.2, 1],
                      }
                    : {}
                }
                transition={{
                  duration: 0.5,
                }}
              >
                {mode.icon}
              </motion.div>

              {/* Mode Name */}
              <h3
                className="font-orbitron font-bold text-xl mb-2 tracking-wide"
                style={{
                  color: mode.color,
                  textShadow: `0 0 10px ${mode.glowColor}, 0 0 20px ${mode.glowColor}`,
                }}
              >
                {mode.name}
              </h3>

              {/* Description */}
              <p className="font-rajdhani text-sm text-gray-400 leading-relaxed">
                {mode.description}
              </p>

              {/* Pulse Effect */}
              <motion.div
                className="absolute inset-0 rounded-lg border-2 opacity-0 group-hover:opacity-100"
                style={{
                  borderColor: mode.color,
                }}
                animate={{
                  scale: [1, 1.05, 1],
                  opacity: [0, 0.5, 0],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                }}
              />
            </div>
          </motion.button>
        ))}
      </motion.div>

      {/* Bottom Info */}
      <motion.div
        className="mt-12 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 1 }}
      >
        <p className="font-rajdhani text-sm text-gray-500">
          Hover over modes to preview their unique soundscapes
        </p>
      </motion.div>
    </div>
  );
}
