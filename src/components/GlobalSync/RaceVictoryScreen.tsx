import { motion } from 'framer-motion';
import { soundManager } from '../../utils/soundManager';
import { useEffect } from 'react';

interface RaceVictoryScreenProps {
  rank: number;
  score: number;
  accuracy: number;
  level: string;
  onRestart: () => void;
  onNextLevel?: () => void;
  onBack: () => void;
}

export default function RaceVictoryScreen({
  rank,
  score,
  accuracy,
  level,
  onRestart,
  onNextLevel,
  onBack,
}: RaceVictoryScreenProps) {
  useEffect(() => {
    soundManager.playActivate();
  }, []);

  const getRankColor = () => {
    if (rank === 1) return '#ffd700';
    if (rank === 2) return '#c0c0c0';
    if (rank === 3) return '#cd7f32';
    return '#888888';
  };

  const getRankText = () => {
    if (rank === 1) return '🥇 CHAMPION!';
    if (rank === 2) return '🥈 2ND PLACE';
    if (rank === 3) return '🥉 3RD PLACE';
    return `${rank}TH PLACE`;
  };

  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      style={{
        background: 'radial-gradient(circle, rgba(178, 75, 243, 0.2) 0%, rgba(10, 10, 30, 0.95) 70%)',
      }}
    >
      <div className="relative max-w-2xl w-full mx-8">
        <motion.div
          className="relative p-12 glass-effect border-2 overflow-hidden"
          style={{
            borderColor: getRankColor(),
            boxShadow: `0 0 50px ${getRankColor()}66, inset 0 0 50px ${getRankColor()}33`,
          }}
          initial={{ scale: 0.8, y: 50 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5, type: 'spring' }}
        >
          {/* Content */}
          <div className="relative z-10 text-center">
            {/* Rank Title */}
            <motion.h1
              className="font-orbitron font-black text-7xl mb-4"
              style={{
                color: getRankColor(),
                textShadow: `0 0 40px ${getRankColor()}`,
              }}
              initial={{ y: -20, opacity: 0 }}
              animate={{ 
                y: 0, 
                opacity: 1,
                scale: [1, 1.1, 1],
              }}
              transition={{ 
                y: { delay: 0.5 },
                opacity: { delay: 0.5 },
                scale: { duration: 2, repeat: Infinity },
              }}
            >
              {getRankText()}
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              className="font-rajdhani text-2xl text-neon-purple mb-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
            >
              {level} Complete
            </motion.p>

            {/* Stats */}
            <motion.div
              className="space-y-4 mb-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
            >
              <div className="flex justify-between items-center py-3 border-b border-neon-purple/30">
                <span className="font-rajdhani text-lg text-gray-400">Final Score:</span>
                <span className="font-orbitron text-3xl text-neon-purple font-bold">
                  {score.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-neon-purple/30">
                <span className="font-rajdhani text-lg text-gray-400">Accuracy:</span>
                <span className="font-orbitron text-3xl text-neon-cyan font-bold">
                  {Math.floor(accuracy)}%
                </span>
              </div>
              <div className="flex justify-between items-center py-3">
                <span className="font-rajdhani text-lg text-gray-400">World Rank:</span>
                <span className="font-orbitron text-3xl font-bold" style={{ color: getRankColor() }}>
                  #{rank}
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
              {onNextLevel && rank <= 3 && (
                <motion.button
                  onClick={() => {
                    soundManager.playActivate();
                    onNextLevel();
                  }}
                  onMouseEnter={() => soundManager.playHover()}
                  className="px-8 py-4 font-orbitron font-bold text-lg border-2 border-neon-purple text-neon-purple hover:bg-neon-purple hover:text-black transition-all"
                  style={{
                    boxShadow: '0 0 20px rgba(178, 75, 243, 0.5)',
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  NEXT RACE →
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
        </motion.div>
      </div>
    </motion.div>
  );
}
