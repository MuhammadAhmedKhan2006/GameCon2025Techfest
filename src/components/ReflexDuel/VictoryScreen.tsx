import { motion } from 'framer-motion';
import { soundManager } from '../../utils/soundManager';
import { useEffect } from 'react';

interface VictoryScreenProps {
  score: number;
  maxCombo: number;
  level: string;
  onRestart: () => void;
  onNextLevel?: () => void;
  onBack: () => void;
}

export default function VictoryScreen({
  score,
  maxCombo,
  level,
  onRestart,
  onNextLevel,
  onBack,
}: VictoryScreenProps) {
  useEffect(() => {
    // Play victory sound
    soundManager.playActivate();
  }, []);

  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      style={{
        background: 'radial-gradient(circle, rgba(0, 212, 255, 0.2) 0%, rgba(10, 10, 30, 0.95) 70%)',
      }}
    >
      <div className="relative max-w-2xl w-full mx-8">
        {/* AI Disintegration Effect */}
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-4 h-4 bg-red-500 rounded-full"
              style={{
                left: '50%',
                top: '50%',
              }}
              initial={{ scale: 1, opacity: 1 }}
              animate={{
                x: (Math.random() - 0.5) * 500,
                y: (Math.random() - 0.5) * 500,
                scale: 0,
                opacity: 0,
              }}
              transition={{
                duration: 2,
                delay: i * 0.05,
                ease: 'easeOut',
              }}
            />
          ))}
        </div>

        {/* Victory Card */}
        <motion.div
          className="relative p-12 glass-effect border-2 border-neon-cyan overflow-hidden"
          style={{
            boxShadow: '0 0 50px rgba(0, 212, 255, 0.6), inset 0 0 50px rgba(0, 212, 255, 0.2)',
          }}
          initial={{ scale: 0.8, y: 50 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5, type: 'spring' }}
        >
          {/* Animated Background */}
          <motion.div
            className="absolute inset-0 opacity-30"
            style={{
              background: 'radial-gradient(circle, rgba(0, 212, 255, 0.4) 0%, transparent 70%)',
            }}
            animate={{
              scale: [1, 1.2, 1],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
            }}
          />

          {/* Content */}
          <div className="relative z-10 text-center">
            {/* Victory Title */}
            <motion.h1
              className="font-orbitron font-black text-7xl mb-4"
              style={{
                background: 'linear-gradient(90deg, #00d4ff 0%, #00fff9 50%, #00d4ff 100%)',
                backgroundSize: '200% 100%',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                textShadow: '0 0 40px rgba(0, 212, 255, 0.8)',
              }}
              animate={{
                backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                y: 0,
                opacity: 1,
              }}
              initial={{ y: -20, opacity: 0 }}
              transition={{
                backgroundPosition: { duration: 3, repeat: Infinity },
                y: { delay: 0.5 },
                opacity: { delay: 0.5 },
              }}
            >
              VICTORY
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              className="font-rajdhani text-2xl text-neon-cyan mb-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
            >
              AI Disintegrated • {level} Completed
            </motion.p>

            {/* Stats */}
            <motion.div
              className="space-y-4 mb-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
            >
              <div className="flex justify-between items-center py-3 border-b border-neon-cyan/30">
                <span className="font-rajdhani text-lg text-gray-400">Final Score:</span>
                <span className="font-orbitron text-3xl text-neon-cyan font-bold">
                  {score.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-neon-cyan/30">
                <span className="font-rajdhani text-lg text-gray-400">Max Combo:</span>
                <span className="font-orbitron text-3xl text-neon-cyan font-bold">
                  {maxCombo}x
                </span>
              </div>
              <div className="flex justify-between items-center py-3">
                <span className="font-rajdhani text-lg text-gray-400">Rank:</span>
                <span className="font-orbitron text-3xl text-yellow-400 font-bold">
                  {score > 5000 ? 'S' : score > 3000 ? 'A' : score > 1500 ? 'B' : 'C'}
                </span>
              </div>
            </motion.div>

            {/* Buttons */}
            <motion.div
              className="flex flex-col sm:flex-row gap-4 justify-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1 }}
            >
              {onNextLevel && (
                <motion.button
                  onClick={() => {
                    soundManager.playActivate();
                    onNextLevel();
                  }}
                  onMouseEnter={() => soundManager.playHover()}
                  className="px-8 py-4 font-orbitron font-bold text-lg border-2 border-neon-cyan text-neon-cyan hover:bg-neon-cyan hover:text-black transition-all"
                  style={{
                    boxShadow: '0 0 20px rgba(0, 212, 255, 0.5)',
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  NEXT LEVEL →
                </motion.button>
              )}
              <motion.button
                onClick={() => {
                  soundManager.playClick();
                  onRestart();
                }}
                onMouseEnter={() => soundManager.playHover()}
                className="px-8 py-4 font-orbitron font-bold text-lg border-2 border-gray-500 text-gray-400 hover:border-white hover:text-white transition-all"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                ↻ RETRY
              </motion.button>
              <motion.button
                onClick={() => {
                  soundManager.playClick();
                  onBack();
                }}
                onMouseEnter={() => soundManager.playHover()}
                className="px-8 py-4 font-orbitron font-bold text-lg border-2 border-gray-500 text-gray-400 hover:border-white hover:text-white transition-all"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                ← MENU
              </motion.button>
            </motion.div>
          </div>

          {/* Decorative Elements */}
          {[...Array(4)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 bg-neon-cyan rounded-full"
              style={{
                top: `${25 + i * 20}%`,
                left: i % 2 === 0 ? '5%' : '95%',
              }}
              animate={{
                y: [0, -20, 0],
                opacity: [1, 0.5, 1],
              }}
              transition={{
                duration: 2,
                delay: i * 0.2,
                repeat: Infinity,
              }}
            />
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
}
