import { motion } from 'framer-motion';
import { soundManager } from '../../utils/soundManager';
import { useState } from 'react';

interface Level {
  id: number;
  name: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'boss';
  duration: number;
  baseSpeed: number;
  fractureTypes: ('freeze' | 'reverse' | 'glitch' | 'warp')[];
  fractureFrequency: number;
  targetScore: number;
}

interface LevelSelectorProps {
  levels: Level[];
  onSelectLevel: (level: Level) => void;
  onBack: () => void;
}

const difficultyColors = {
  easy: { primary: '#00fff9', glow: 'rgba(0, 255, 249, 0.6)' },
  medium: { primary: '#b24bf3', glow: 'rgba(178, 75, 243, 0.6)' },
  hard: { primary: '#ff2e97', glow: 'rgba(255, 46, 151, 0.6)' },
  boss: { primary: '#ffd700', glow: 'rgba(255, 215, 0, 0.8)' },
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
            rotateY: [0, 180, 360],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: 'linear',
          }}
        >
          ⏱️
        </motion.div>
        <h1
          className="font-orbitron font-black text-5xl md:text-6xl mb-3 tracking-wider"
          style={{
            background: 'linear-gradient(90deg, #00fff9 0%, #b24bf3 50%, #ff2e97 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          TIME FRACTURE
        </h1>
        <p className="font-rajdhani text-xl text-gray-400 mb-2">
          When Rhythm Breaks Reality
        </p>
        <p className="font-rajdhani text-sm text-gray-500">
          Survive the chaos as time freezes, reverses, and glitches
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
              {/* Glitch Effect */}
              <motion.div
                className="absolute inset-0 opacity-20"
                style={{
                  background: `radial-gradient(circle, ${colors.glow} 0%, transparent 70%)`,
                }}
                animate={
                  hoveredLevel === level.id
                    ? {
                        x: [-2, 2, -2],
                        y: [-2, 2, -2],
                      }
                    : {}
                }
                transition={{
                  duration: 0.1,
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
                    <span className="text-gray-400">Duration:</span>
                    <span className="text-white font-bold">{level.duration}s</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Speed:</span>
                    <span className="text-white font-bold">{level.baseSpeed}x</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Target:</span>
                    <span style={{ color: colors.primary }} className="font-bold">
                      {level.targetScore}%
                    </span>
                  </div>
                </div>

                {/* Fracture Types */}
                <div className="mt-4 flex flex-wrap gap-1 justify-center">
                  {level.fractureTypes.map((type, i) => (
                    <span
                      key={i}
                      className="px-2 py-1 text-xs font-rajdhani rounded"
                      style={{
                        background: colors.glow,
                        color: colors.primary,
                      }}
                    >
                      {type}
                    </span>
                  ))}
                </div>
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
          Hit beats in the target zone • Adapt to time fractures • Survive until time runs out
        </p>
      </motion.div>
    </div>
  );
}
