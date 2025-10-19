import { motion } from 'framer-motion';
import { soundManager } from '../../utils/soundManager';

interface RaceLevel {
  id: number;
  name: string;
  difficulty: number;
  description: string;
  laps: number;
}

interface RaceLevelSelectorProps {
  levels: RaceLevel[];
  onSelectLevel: (levelId: number) => void;
  onBack: () => void;
}

export default function RaceLevelSelector({ levels, onSelectLevel, onBack }: RaceLevelSelectorProps) {
  const handleSelectLevel = (levelId: number) => {
    soundManager.playActivate();
    setTimeout(() => onSelectLevel(levelId), 300);
  };

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center px-8">
      {/* Back Button */}
      <motion.button
        onClick={() => {
          soundManager.playClick();
          onBack();
        }}
        onMouseEnter={() => soundManager.playHover()}
        className="absolute top-8 left-8 px-6 py-3 font-orbitron font-bold text-sm tracking-wider border-2 border-neon-purple text-neon-purple hover:bg-neon-purple hover:text-black transition-all z-20"
        style={{ boxShadow: '0 0 20px rgba(178, 75, 243, 0.5)' }}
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
        transition={{ duration: 0.8 }}
      >
        <h1
          className="font-orbitron font-black text-6xl mb-4 tracking-wider"
          style={{
            background: 'linear-gradient(90deg, #b24bf3 0%, #00fff9 100%)',
            backgroundSize: '200% 100%',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          🌍 GLOBAL SYNC ARENA
        </h1>
        <p className="font-rajdhani text-xl text-gray-400">
          World Rhythm Championship
        </p>
      </motion.div>

      {/* Level Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl w-full">
        {levels.map((level, index) => (
          <motion.button
            key={level.id}
            onClick={() => handleSelectLevel(level.id)}
            onMouseEnter={() => soundManager.playHover()}
            className="group relative p-8 overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.15, duration: 0.5 }}
            whileHover={{ scale: 1.05, y: -10 }}
            whileTap={{ scale: 0.95 }}
          >
            {/* Background Glow */}
            <motion.div
              className="absolute inset-0 opacity-20 group-hover:opacity-40 transition-opacity"
              style={{
                background: `radial-gradient(circle at center, rgba(178, 75, 243, 0.6) 0%, transparent 70%)`,
              }}
            />

            {/* Glass Border */}
            <div
              className="absolute inset-0 glass-effect border-2 border-neon-purple"
              style={{
                boxShadow: '0 0 30px rgba(178, 75, 243, 0.4), inset 0 0 30px rgba(178, 75, 243, 0.2)',
              }}
            />

            {/* Content */}
            <div className="relative z-10 flex flex-col items-start text-left">
              <div className="flex items-center gap-4 mb-4 w-full">
                <motion.div
                  className="font-orbitron font-black text-6xl text-neon-purple"
                  style={{
                    textShadow: '0 0 20px rgba(178, 75, 243, 0.8)',
                  }}
                >
                  {level.id}
                </motion.div>
                <div className="flex-1">
                  <h3 className="font-orbitron font-bold text-2xl text-white mb-1">
                    {level.name}
                  </h3>
                  <p className="font-rajdhani text-sm text-gray-400">
                    {level.description}
                  </p>
                </div>
              </div>

              {/* Stats */}
              <div className="w-full space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-rajdhani text-sm text-gray-400">Difficulty:</span>
                  <div className="flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <div
                        key={i}
                        className={`w-2 h-4 ${
                          i < level.difficulty * 2 ? 'bg-neon-purple' : 'bg-gray-700'
                        }`}
                        style={{
                          boxShadow: i < level.difficulty * 2 ? '0 0 5px rgba(178, 75, 243, 0.8)' : 'none',
                        }}
                      />
                    ))}
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-rajdhani text-sm text-gray-400">Laps:</span>
                  <span className="font-orbitron text-neon-purple">{level.laps}</span>
                </div>
              </div>

              {/* Difficulty Badge */}
              <motion.div
                className="absolute top-4 right-4 px-3 py-1 font-orbitron text-xs border border-neon-purple text-neon-purple"
                style={{
                  boxShadow: '0 0 10px rgba(178, 75, 243, 0.5)',
                }}
              >
                {level.id === 1 && 'CASUAL'}
                {level.id === 2 && 'REGIONAL'}
                {level.id === 3 && 'NATIONAL'}
                {level.id === 4 && 'ELITE'}
              </motion.div>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Instructions */}
      <motion.div
        className="mt-12 text-center max-w-2xl"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 1 }}
      >
        <p className="font-rajdhani text-gray-400 leading-relaxed">
          Click on <span className="text-neon-cyan">cyan orbs</span> as they approach the track.
          Perfect timing = maximum speed! Race against 5 AI opponents to reach 100% first!
        </p>
      </motion.div>
    </div>
  );
}
