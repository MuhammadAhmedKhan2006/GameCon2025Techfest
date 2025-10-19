import { motion } from 'framer-motion';
import { soundManager } from '../../utils/soundManager';

interface Level {
  id: number;
  name: string;
  tempo: number;
  aiSpeed: number;
  description: string;
}

interface LevelSelectorProps {
  levels: Level[];
  onSelectLevel: (levelId: number) => void;
  onBack: () => void;
}

export default function LevelSelector({ levels, onSelectLevel, onBack }: LevelSelectorProps) {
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
        className="absolute top-8 left-8 px-6 py-3 font-orbitron font-bold text-sm tracking-wider border-2 border-neon-cyan text-neon-cyan hover:bg-neon-cyan hover:text-black transition-all z-20"
        style={{ boxShadow: '0 0 20px rgba(0, 212, 255, 0.5)' }}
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
            background: 'linear-gradient(90deg, #00d4ff 0%, #b24bf3 100%)',
            backgroundSize: '200% 100%',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          ⚔️ REFLEX DUEL
        </h1>
        <p className="font-rajdhani text-xl text-gray-400">
          Battle Against the Machine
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
                background: `radial-gradient(circle at center, rgba(0, 212, 255, 0.6) 0%, transparent 70%)`,
              }}
            />

            {/* Glass Border */}
            <div
              className="absolute inset-0 glass-effect border-2 border-neon-cyan"
              style={{
                boxShadow: '0 0 30px rgba(0, 212, 255, 0.4), inset 0 0 30px rgba(0, 212, 255, 0.2)',
              }}
            />

            {/* Scan Line Effect */}
            <motion.div
              className="absolute inset-0 opacity-0 group-hover:opacity-100"
              style={{
                background: 'linear-gradient(90deg, transparent 0%, rgba(0, 212, 255, 0.6) 50%, transparent 100%)',
              }}
              animate={{
                x: ['-100%', '200%'],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: 'linear',
              }}
            />

            {/* Content */}
            <div className="relative z-10 flex flex-col items-start text-left">
              {/* Level Number */}
              <div className="flex items-center gap-4 mb-4">
                <motion.div
                  className="font-orbitron font-black text-6xl text-neon-cyan"
                  style={{
                    textShadow: '0 0 20px rgba(0, 212, 255, 0.8)',
                  }}
                  animate={{
                    textShadow: [
                      '0 0 20px rgba(0, 212, 255, 0.8)',
                      '0 0 40px rgba(0, 212, 255, 1)',
                      '0 0 20px rgba(0, 212, 255, 0.8)',
                    ],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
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
                  <span className="font-rajdhani text-sm text-gray-400">Tempo:</span>
                  <span className="font-orbitron text-neon-cyan">{level.tempo} BPM</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-rajdhani text-sm text-gray-400">AI Speed:</span>
                  <div className="flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <div
                        key={i}
                        className={`w-2 h-4 ${
                          i < level.aiSpeed * 2 ? 'bg-neon-cyan' : 'bg-gray-700'
                        }`}
                        style={{
                          boxShadow: i < level.aiSpeed * 2 ? '0 0 5px rgba(0, 212, 255, 0.8)' : 'none',
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Difficulty Badge */}
              <motion.div
                className="absolute top-4 right-4 px-3 py-1 font-orbitron text-xs border border-neon-cyan text-neon-cyan"
                style={{
                  boxShadow: '0 0 10px rgba(0, 212, 255, 0.5)',
                }}
                animate={{
                  boxShadow: [
                    '0 0 10px rgba(0, 212, 255, 0.5)',
                    '0 0 20px rgba(0, 212, 255, 0.8)',
                    '0 0 10px rgba(0, 212, 255, 0.5)',
                  ],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                }}
              >
                {level.id === 1 && 'TUTORIAL'}
                {level.id === 2 && 'NORMAL'}
                {level.id === 3 && 'HARD'}
                {level.id === 4 && 'EXTREME'}
              </motion.div>
            </div>

            {/* Pulse Effect */}
            <motion.div
              className="absolute inset-0 border-2 border-neon-cyan opacity-0 group-hover:opacity-100"
              animate={{
                scale: [1, 1.05, 1],
                opacity: [0, 0.5, 0],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
              }}
            />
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
          Click on the <span className="text-neon-cyan">blue orbs</span> as they approach the center.
          Build combos to increase damage. Avoid letting <span className="text-red-400">red orbs</span> reach the center!
        </p>
      </motion.div>
    </div>
  );
}
