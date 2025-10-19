import { motion } from 'framer-motion';
import type { Racer } from './GlobalSyncGame';

interface LeaderboardProps {
  racers: Racer[];
  playerRank: number;
}

export default function Leaderboard({ racers, playerRank }: LeaderboardProps) {
  const sortedRacers = [...racers].sort((a, b) => b.position - a.position);

  return (
    <motion.div
      className="absolute top-4 right-4 w-72 glass-effect border-2 border-neon-purple p-4 pointer-events-none"
      style={{
        boxShadow: '0 0 30px rgba(178, 75, 243, 0.4)',
      }}
      initial={{ x: 100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <h3 className="font-orbitron font-bold text-lg text-neon-purple mb-3 text-center">
        🌍 LIVE RANKINGS
      </h3>
      
      <div className="space-y-2">
        {sortedRacers.map((racer, index) => (
          <motion.div
            key={racer.id}
            className={`flex items-center gap-2 p-2 rounded ${
              racer.isPlayer ? 'bg-neon-cyan/20 border border-neon-cyan' : 'bg-white/5'
            }`}
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: index * 0.05 }}
          >
            {/* Rank */}
            <div
              className={`font-orbitron font-bold text-lg w-8 text-center ${
                index === 0 ? 'text-yellow-400' :
                index === 1 ? 'text-gray-300' :
                index === 2 ? 'text-orange-400' :
                'text-gray-500'
              }`}
            >
              {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}`}
            </div>

            {/* Name */}
            <div className="flex-1">
              <div
                className={`font-rajdhani font-bold ${
                  racer.isPlayer ? 'text-neon-cyan' : 'text-white'
                }`}
              >
                {racer.name}
              </div>
              {/* Progress Bar */}
              <div className="w-full h-1 bg-gray-700 rounded-full overflow-hidden mt-1">
                <motion.div
                  className="h-full rounded-full"
                  style={{
                    background: racer.color,
                    boxShadow: `0 0 10px ${racer.color}`,
                  }}
                  initial={{ width: 0 }}
                  animate={{ width: `${racer.position}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>

            {/* Position */}
            <div className="font-orbitron text-sm text-gray-400">
              {Math.floor(racer.position)}%
            </div>
          </motion.div>
        ))}
      </div>

      {/* Player Rank Highlight */}
      {playerRank <= 3 && (
        <motion.div
          className="mt-3 text-center font-rajdhani text-sm"
          animate={{
            opacity: [0.7, 1, 0.7],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
          }}
        >
          <span className="text-yellow-400">
            {playerRank === 1 ? '🏆 You\'re in the lead!' :
             playerRank === 2 ? '⚡ 2nd place! Push harder!' :
             '💪 3rd place! Keep going!'}
          </span>
        </motion.div>
      )}
    </motion.div>
  );
}
