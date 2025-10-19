import { motion } from 'framer-motion';
import { soundManager } from '../../utils/soundManager';
import { useState } from 'react';

interface Level {
  id: number;
  name: string;
  difficulty: 'easy' | 'medium' | 'hard';
  breathCycles: number;
  breathDuration: number;
  perfectWindow: number;
  goodWindow: number;
  targetScore: number;
}

interface LevelSelectorProps {
  levels: Level[];
  onSelectLevel: (level: Level) => void;
  onBack: () => void;
}

const difficultyColors = {
  easy: {
    primary: '#00d4ff',
    glow: 'rgba(0, 212, 255, 0.6)',
    gradient: 'linear-gradient(135deg, #00d4ff 0%, #0099cc 100%)',
  },
  medium: {
    primary: '#b24bf3',
    glow: 'rgba(178, 75, 243, 0.6)',
    gradient: 'linear-gradient(135deg, #b24bf3 0%, #8a2be2 100%)',
  },
  hard: {
    primary: '#ff2e97',
    glow: 'rgba(255, 46, 151, 0.6)',
    gradient: 'linear-gradient(135deg, #ff2e97 0%, #cc0066 100%)',
  },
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
        transition={{ duration: 0.5 }}
      >
        ← BACK
      </motion.button>

      {/* Title */}
      <motion.div
        className="text-center mb-16"
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <motion.div
          className="text-6xl mb-4"
          animate={{
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          🧠
        </motion.div>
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
          NEUROFOCUS LAB
        </h1>
        <p className="font-rajdhani text-xl text-gray-400 mb-2">
          Mind Training Through Rhythm
        </p>
        <p className="font-rajdhani text-sm text-gray-500">
          Hit the breathing peaks perfectly to achieve maximum brain sync
        </p>
      </motion.div>

      {/* Level Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl w-full px-4">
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
              className="group relative p-8 overflow-hidden"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.2, duration: 0.6 }}
              whileHover={{ scale: 1.05, y: -10 }}
              whileTap={{ scale: 0.95 }}
            >
              {/* Background Glow */}
              <motion.div
                className="absolute inset-0 opacity-30 group-hover:opacity-50 transition-opacity"
                style={{
                  background: `radial-gradient(circle at center, ${colors.glow} 0%, transparent 70%)`,
                }}
                animate={
                  hoveredLevel === level.id
                    ? {
                        scale: [1, 1.3, 1],
                      }
                    : {}
                }
                transition={{
                  duration: 2,
                  repeat: Infinity,
                }}
              />

              {/* Glass Border */}
              <div
                className="absolute inset-0 glass-effect transition-all"
                style={{
                  borderColor: colors.primary,
                  boxShadow: `0 0 30px ${colors.glow}, inset 0 0 30px ${colors.glow}`,
                }}
              />

              {/* Animated Gradient Scan */}
              <motion.div
                className="absolute inset-0 opacity-0 group-hover:opacity-100"
                style={{
                  background: colors.gradient,
                  opacity: 0.2,
                }}
                animate={{
                  y: ['-100%', '200%'],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'linear',
                }}
              />

              {/* Content */}
              <div className="relative z-10 flex flex-col items-center text-center">
                {/* Level Name */}
                <h3
                  className="font-orbitron font-bold text-3xl mb-4 tracking-wide"
                  style={{
                    color: colors.primary,
                    textShadow: `0 0 20px ${colors.glow}, 0 0 40px ${colors.glow}`,
                  }}
                >
                  {level.name}
                </h3>

                {/* Difficulty Badge */}
                <motion.div
                  className="px-4 py-2 mb-6 rounded-full font-rajdhani font-bold text-sm uppercase tracking-wider"
                  style={{
                    background: colors.gradient,
                    boxShadow: `0 0 20px ${colors.glow}`,
                  }}
                  animate={
                    hoveredLevel === level.id
                      ? {
                          scale: [1, 1.1, 1],
                        }
                      : {}
                  }
                  transition={{
                    duration: 1,
                    repeat: Infinity,
                  }}
                >
                  {level.difficulty}
                </motion.div>

                {/* Stats */}
                <div className="space-y-3 w-full">
                  <div className="flex justify-between items-center">
                    <span className="font-rajdhani text-gray-400 text-sm">Breath Cycles:</span>
                    <span className="font-orbitron font-bold text-white">{level.breathCycles}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-rajdhani text-gray-400 text-sm">Cycle Duration:</span>
                    <span className="font-orbitron font-bold text-white">{level.breathDuration}s</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-rajdhani text-gray-400 text-sm">Target Score:</span>
                    <span
                      className="font-orbitron font-bold"
                      style={{ color: colors.primary }}
                    >
                      {level.targetScore}%
                    </span>
                  </div>
                </div>

                {/* Breathing Icon */}
                <motion.div
                  className="mt-6 text-5xl"
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.6, 1, 0.6],
                  }}
                  transition={{
                    duration: level.breathDuration,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                >
                  ⭕
                </motion.div>

                {/* Pulse Ring */}
                <motion.div
                  className="absolute inset-0 rounded-lg border-2 opacity-0 group-hover:opacity-100"
                  style={{
                    borderColor: colors.primary,
                  }}
                  animate={{
                    scale: [1, 1.1, 1],
                    opacity: [0, 0.6, 0],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                  }}
                />
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Instructions */}
      <motion.div
        className="mt-16 text-center max-w-2xl"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 1 }}
      >
        <h3 className="font-orbitron font-bold text-xl mb-4 text-neon-cyan">
          How to Play
        </h3>
        <div className="space-y-2 font-rajdhani text-gray-400">
          <p>• Press <span className="text-white font-bold">SPACE</span> or <span className="text-white font-bold">CLICK</span> at the breathing peaks</p>
          <p>• Perfect timing = Maximum brain sync score</p>
          <p>• Build combos for score multipliers</p>
          <p>• Reach the target score to master each level</p>
        </div>
      </motion.div>
    </div>
  );
}
