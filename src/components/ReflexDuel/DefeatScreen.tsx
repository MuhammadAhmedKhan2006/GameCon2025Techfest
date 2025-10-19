import { motion } from 'framer-motion';
import { soundManager } from '../../utils/soundManager';

interface DefeatScreenProps {
  score: number;
  maxCombo: number;
  onRestart: () => void;
  onBack: () => void;
}

export default function DefeatScreen({ score, maxCombo, onRestart, onBack }: DefeatScreenProps) {
  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      style={{
        background: 'radial-gradient(circle, rgba(255, 68, 68, 0.2) 0%, rgba(10, 10, 30, 0.95) 70%)',
      }}
    >
      <div className="relative max-w-2xl w-full mx-8">
        {/* Defeat Card */}
        <motion.div
          className="relative p-12 glass-effect border-2 border-red-500 overflow-hidden"
          style={{
            boxShadow: '0 0 50px rgba(255, 68, 68, 0.6), inset 0 0 50px rgba(255, 68, 68, 0.2)',
          }}
          initial={{ scale: 0.8, y: 50 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5, type: 'spring' }}
        >
          {/* Animated Background */}
          <motion.div
            className="absolute inset-0 opacity-30"
            style={{
              background: 'radial-gradient(circle, rgba(255, 68, 68, 0.4) 0%, transparent 70%)',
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
            {/* Defeat Title */}
            <motion.h1
              className="font-orbitron font-black text-7xl mb-4 text-red-500"
              style={{
                textShadow: '0 0 40px rgba(255, 68, 68, 0.8)',
              }}
              initial={{ y: -20, opacity: 0 }}
              animate={{ 
                y: 0, 
                opacity: 1,
                textShadow: [
                  '0 0 40px rgba(255, 68, 68, 0.8)',
                  '0 0 60px rgba(255, 68, 68, 1)',
                  '0 0 40px rgba(255, 68, 68, 0.8)',
                ],
              }}
              transition={{ 
                y: { delay: 0.5 },
                opacity: { delay: 0.5 },
                textShadow: { duration: 2, repeat: Infinity },
              }}
            >
              DEFEATED
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              className="font-rajdhani text-2xl text-red-400 mb-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
            >
              The AI has prevailed... for now
            </motion.p>

            {/* Stats */}
            <motion.div
              className="space-y-4 mb-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
            >
              <div className="flex justify-between items-center py-3 border-b border-red-500/30">
                <span className="font-rajdhani text-lg text-gray-400">Score:</span>
                <span className="font-orbitron text-3xl text-red-400 font-bold">
                  {score.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-red-500/30">
                <span className="font-rajdhani text-lg text-gray-400">Max Combo:</span>
                <span className="font-orbitron text-3xl text-red-400 font-bold">
                  {maxCombo}x
                </span>
              </div>
            </motion.div>

            {/* Motivation Message */}
            <motion.p
              className="font-rajdhani text-lg text-gray-400 mb-8 italic"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.0 }}
            >
              "Every defeat is a lesson. Adapt and overcome."
            </motion.p>

            {/* Buttons */}
            <motion.div
              className="flex flex-col sm:flex-row gap-4 justify-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1 }}
            >
              <motion.button
                onClick={() => {
                  soundManager.playActivate();
                  onRestart();
                }}
                onMouseEnter={() => soundManager.playHover()}
                className="px-8 py-4 font-orbitron font-bold text-lg border-2 border-red-500 text-red-400 hover:bg-red-500 hover:text-white transition-all"
                style={{
                  boxShadow: '0 0 20px rgba(255, 68, 68, 0.5)',
                }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                ↻ TRY AGAIN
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

          {/* Glitch Effect Lines */}
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute left-0 right-0 h-px bg-red-500"
              style={{
                top: `${20 + i * 15}%`,
              }}
              animate={{
                opacity: [0, 1, 0],
                scaleX: [0, 1, 0],
              }}
              transition={{
                duration: 0.5,
                delay: i * 0.1,
                repeat: Infinity,
                repeatDelay: 2,
              }}
            />
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
}
