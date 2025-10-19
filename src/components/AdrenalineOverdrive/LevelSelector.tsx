import { motion } from 'framer-motion';
import { soundManager } from '../../utils/soundManager';
import { useState } from 'react';

interface Level {
  id: number;
  name: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'extreme';
  startSpeed: number;
  accelerationRate: number;
  maxSpeed: number;
  targetSurvivalTime: number;
}

interface LevelSelectorProps {
  levels: Level[];
  onSelectLevel: (level: Level) => void;
  onBack: () => void;
}

const difficultyColors = {
  easy: { primary: '#39ff14', glow: 'rgba(57, 255, 20, 0.6)' },
  medium: { primary: '#ff6b35', glow: 'rgba(255, 107, 53, 0.6)' },
  hard: { primary: '#ff2e97', glow: 'rgba(255, 46, 151, 0.6)' },
  extreme: { primary: '#ff0000', glow: 'rgba(255, 0, 0, 0.8)' },
};

export default function LevelSelector({ levels, onSelectLevel, onBack }: LevelSelectorProps) {
  const [hoveredLevel, setHoveredLevel] = useState<number | null>(null);

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center px-4 py-8">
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
      >
        ← BACK
      </motion.button>

      {/* Title */}
      <motion.div
        className="text-center mb-16"
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <motion.div
          className="text-6xl mb-4"
          animate={{
            scale: [1, 1.3, 1],
            rotate: [0, 360],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
          }}
        >
          💥
        </motion.div>
        <h1
          className="font-orbitron font-black text-5xl md:text-6xl mb-3 tracking-wider"
          style={{
            background: 'linear-gradient(90deg, #ff6b35 0%, #ff2e97 50%, #ff0000 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          ADRENALINE OVERDRIVE
        </h1>
        <p className="font-rajdhani text-xl text-gray-400 mb-2">
          Reflex Under Pressure
        </p>
        <p className="font-rajdhani text-sm text-gray-500">
          Speed doubles every 10 seconds until you fail
        </p>
      </motion.div>

      {/* Level Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl w-full px-4">
        {levels.map((level, index) => {
          const colors = difficultyColors[level.difficulty];
          
          return (
            <motion.button
              key={level.id}
              onClick={() => {
                soundManager.playActivate();
                onSelectLevel(level);
              }}
              onMouseEnter={() => {
                soundManager.playHover();
                setHoveredLevel(level.id);
              }}
              onMouseLeave={() => setHoveredLevel(null)}
              className="group relative p-6 overflow-hidden"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.15, duration: 0.6 }}
              whileHover={{ scale: 1.05, y: -10 }}
              whileTap={{ scale: 0.95 }}
            >
              {/* Pulsing Background */}
              <motion.div
                className="absolute inset-0 opacity-30"
                style={{
                  background: `radial-gradient(circle, ${colors.glow} 0%, transparent 70%)`,
                }}
                animate={
                  hoveredLevel === level.id
                    ? {
                        scale: [1, 1.5, 1],
                      }
                    : {}
                }
                transition={{
                  duration: 0.5,
                  repeat: Infinity,
                }}
              />

              {/* Glass Border */}
              <div
                className="absolute inset-0 glass-effect"
                style={{
                  borderColor: colors.primary,
                  boxShadow: `0 0 30px ${colors.glow}`,
                }}
              />

              {/* Content */}
              <div className="relative z-10 flex flex-col items-center text-center">
                <h3
                  className="font-orbitron font-bold text-2xl mb-3"
                  style={{
                    color: colors.primary,
                    textShadow: `0 0 20px ${colors.glow}`,
                  }}
                >
                  {level.name}
                </h3>

                <div className="space-y-2 w-full text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Start Speed:</span>
                    <span className="text-white font-bold">{level.startSpeed}x</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Max Speed:</span>
                    <span className="text-white font-bold">{level.maxSpeed}x</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Survive:</span>
                    <span style={{ color: colors.primary }} className="font-bold">
                      {level.targetSurvivalTime}s
                    </span>
                  </div>
                </div>

                {/* Pulse Icon */}
                <motion.div
                  className="mt-4 text-4xl"
                  animate={{
                    scale: [1, 1.3, 1],
                  }}
                  transition={{
                    duration: 0.6,
                    repeat: Infinity,
                  }}
                >
                  ⚡
                </motion.div>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Instructions */}
      <motion.div
        className="mt-12 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
      >
        <p className="font-rajdhani text-gray-400">
          ← → to move lanes • SPACE to hit • Survive the acceleration
        </p>
      </motion.div>
    </div>
  );
}
