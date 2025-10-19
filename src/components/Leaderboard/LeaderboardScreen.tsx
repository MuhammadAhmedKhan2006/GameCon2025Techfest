import { motion } from 'framer-motion';
import { soundManager } from '../../utils/soundManager';
import { useState } from 'react';

interface PlayerData {
  rank: number;
  name: string;
  score: number;
  accuracy: number;
  maxCombo: number;
  bestMode: string;
  tier: 'Bronze' | 'Silver' | 'Gold' | 'Diamond' | 'NeuroLegend';
}

// Mock leaderboard data
const mockLeaderboard: PlayerData[] = [
  { rank: 1, name: 'NeuroPulse', score: 15000, accuracy: 98, maxCombo: 150, bestMode: 'Time Fracture', tier: 'NeuroLegend' },
  { rank: 2, name: 'ReflexMaster', score: 14500, accuracy: 96, maxCombo: 140, bestMode: 'Adrenaline Overdrive', tier: 'NeuroLegend' },
  { rank: 3, name: 'SyncKing', score: 13800, accuracy: 95, maxCombo: 135, bestMode: 'Global Sync', tier: 'Diamond' },
  { rank: 4, name: 'FocusQueen', score: 12900, accuracy: 94, maxCombo: 128, bestMode: 'NeuroFocus Lab', tier: 'Diamond' },
  { rank: 5, name: 'RhythmPro', score: 11500, accuracy: 92, maxCombo: 120, bestMode: 'Emotion Sync', tier: 'Diamond' },
  { rank: 6, name: 'BeatHunter', score: 10200, accuracy: 90, maxCombo: 110, bestMode: 'Reflex Duel', tier: 'Gold' },
  { rank: 7, name: 'ComboBreaker', score: 9500, accuracy: 88, maxCombo: 105, bestMode: 'Time Fracture', tier: 'Gold' },
  { rank: 8, name: 'FlowState', score: 8800, accuracy: 85, maxCombo: 98, bestMode: 'Emotion Sync', tier: 'Gold' },
  { rank: 9, name: 'PulseRider', score: 7900, accuracy: 82, maxCombo: 90, bestMode: 'Adrenaline Overdrive', tier: 'Silver' },
  { rank: 10, name: 'ZenMaster', score: 7200, accuracy: 80, maxCombo: 85, bestMode: 'NeuroFocus Lab', tier: 'Silver' },
];

interface LeaderboardScreenProps {
  onBack: () => void;
}

export default function LeaderboardScreen({ onBack }: LeaderboardScreenProps) {
  const [hoveredRank, setHoveredRank] = useState<number | null>(null);

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'NeuroLegend': return { primary: '#ffd700', glow: 'rgba(255, 215, 0, 0.8)' };
      case 'Diamond': return { primary: '#00d4ff', glow: 'rgba(0, 212, 255, 0.6)' };
      case 'Gold': return { primary: '#ffaa00', glow: 'rgba(255, 170, 0, 0.6)' };
      case 'Silver': return { primary: '#c0c0c0', glow: 'rgba(192, 192, 192, 0.6)' };
      case 'Bronze': return { primary: '#cd7f32', glow: 'rgba(205, 127, 50, 0.6)' };
      default: return { primary: '#888888', glow: 'rgba(136, 136, 136, 0.6)' };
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
        className="absolute top-8 left-8 px-6 py-3 font-orbitron font-bold text-sm border-2 border-neon-cyan text-neon-cyan hover:bg-neon-cyan hover:text-black transition-all z-20"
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
        className="text-center mb-12 mt-16"
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <motion.div
          className="text-6xl mb-4"
          animate={{
            rotateY: [0, 360],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
          }}
        >
          🏆
        </motion.div>
        <h1
          className="font-orbitron font-black text-5xl md:text-6xl mb-3 tracking-wider"
          style={{
            background: 'linear-gradient(90deg, #ffd700 0%, #00d4ff 50%, #b24bf3 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          HALL OF PULSE LEGENDS
        </h1>
        <p className="font-rajdhani text-xl text-gray-400">
          Global Rankings & Achievements
        </p>
      </motion.div>

      {/* Leaderboard Table */}
      <motion.div
        className="w-full max-w-6xl"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        {/* Table Header */}
        <div className="grid grid-cols-7 gap-4 px-6 py-4 font-orbitron font-bold text-sm text-gray-400 border-b-2 border-gray-700">
          <div>RANK</div>
          <div className="col-span-2">PLAYER</div>
          <div>SCORE</div>
          <div>ACCURACY</div>
          <div>COMBO</div>
          <div>TIER</div>
        </div>

        {/* Leaderboard Entries */}
        <div className="space-y-2 mt-4">
          {mockLeaderboard.map((player, index) => {
            const tierColors = getTierColor(player.tier);
            const isTopThree = player.rank <= 3;

            return (
              <motion.div
                key={player.rank}
                className="relative group"
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                onMouseEnter={() => {
                  soundManager.playHover();
                  setHoveredRank(player.rank);
                }}
                onMouseLeave={() => setHoveredRank(null)}
              >
                {/* Glow Effect for Top 3 */}
                {isTopThree && (
                  <motion.div
                    className="absolute inset-0 rounded-lg opacity-20"
                    style={{
                      background: `radial-gradient(circle, ${tierColors.glow} 0%, transparent 70%)`,
                    }}
                    animate={{
                      scale: [1, 1.05, 1],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                    }}
                  />
                )}

                {/* Entry Container */}
                <div
                  className="relative glass-effect p-4 rounded-lg transition-all"
                  style={{
                    borderColor: hoveredRank === player.rank ? tierColors.primary : 'rgba(255, 255, 255, 0.1)',
                    boxShadow: hoveredRank === player.rank ? `0 0 30px ${tierColors.glow}` : 'none',
                  }}
                >
                  <div className="grid grid-cols-7 gap-4 items-center">
                    {/* Rank */}
                    <div className="flex items-center">
                      <motion.div
                        className="font-orbitron font-black text-2xl"
                        style={{
                          color: isTopThree ? tierColors.primary : '#ffffff',
                          textShadow: isTopThree ? `0 0 20px ${tierColors.glow}` : 'none',
                        }}
                        animate={
                          isTopThree
                            ? {
                                scale: [1, 1.1, 1],
                              }
                            : {}
                        }
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                        }}
                      >
                        #{player.rank}
                      </motion.div>
                    </div>

                    {/* Player Name */}
                    <div className="col-span-2">
                      <p className="font-orbitron font-bold text-lg text-white">
                        {player.name}
                      </p>
                      {hoveredRank === player.rank && (
                        <motion.p
                          className="font-rajdhani text-sm text-gray-400"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                        >
                          Best: {player.bestMode}
                        </motion.p>
                      )}
                    </div>

                    {/* Score */}
                    <div>
                      <p className="font-orbitron font-bold text-lg text-cyan-400">
                        {player.score.toLocaleString()}
                      </p>
                    </div>

                    {/* Accuracy */}
                    <div>
                      <p className="font-orbitron font-bold text-lg text-green-400">
                        {player.accuracy}%
                      </p>
                    </div>

                    {/* Max Combo */}
                    <div>
                      <p className="font-orbitron font-bold text-lg text-yellow-400">
                        {player.maxCombo}x
                      </p>
                    </div>

                    {/* Tier Badge */}
                    <div>
                      <motion.div
                        className="px-3 py-1 rounded-full font-rajdhani font-bold text-xs text-center"
                        style={{
                          background: tierColors.glow,
                          color: tierColors.primary,
                          boxShadow: `0 0 15px ${tierColors.glow}`,
                        }}
                        animate={
                          hoveredRank === player.rank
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
                        {player.tier}
                      </motion.div>
                    </div>
                  </div>
                </div>

                {/* Particle Ribbons for Top Players */}
                {isTopThree && hoveredRank === player.rank && (
                  <motion.div
                    className="absolute inset-0 pointer-events-none"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    {[...Array(5)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="absolute w-2 h-2 rounded-full"
                        style={{
                          background: tierColors.primary,
                          left: `${20 + i * 15}%`,
                          top: '50%',
                        }}
                        animate={{
                          y: [-20, 20, -20],
                          opacity: [0.5, 1, 0.5],
                        }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          delay: i * 0.2,
                        }}
                      />
                    ))}
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Bottom Info */}
      <motion.div
        className="mt-12 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
      >
        <p className="font-rajdhani text-sm text-gray-500">
          Rankings update in real-time • Hover to see player details
        </p>
      </motion.div>
    </div>
  );
}
