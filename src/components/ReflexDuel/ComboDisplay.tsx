import { motion, AnimatePresence } from 'framer-motion';

interface ComboDisplayProps {
  combo: number;
  maxCombo: number;
}

export default function ComboDisplay({ combo, maxCombo }: ComboDisplayProps) {
  const comboLevel = Math.floor(combo / 5);
  const colors = ['#00d4ff', '#00fff9', '#39ff14', '#ffd700', '#ff2e97'];
  const currentColor = colors[Math.min(comboLevel, colors.length - 1)];

  return (
    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
      <AnimatePresence mode="wait">
        {combo > 0 && (
          <motion.div
            key={combo}
            className="flex flex-col items-center gap-2"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.5, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* Combo Number */}
            <motion.div
              className="font-orbitron font-black text-8xl"
              style={{
                color: currentColor,
                textShadow: `0 0 20px ${currentColor}, 0 0 40px ${currentColor}, 0 0 60px ${currentColor}`,
              }}
              animate={{
                scale: [1, 1.2, 1],
              }}
              transition={{
                duration: 0.3,
              }}
            >
              {combo}
            </motion.div>

            {/* Combo Text */}
            <motion.div
              className="font-orbitron font-bold text-2xl tracking-widest"
              style={{
                color: currentColor,
                textShadow: `0 0 10px ${currentColor}`,
              }}
            >
              COMBO
            </motion.div>

            {/* Multiplier */}
            {comboLevel > 0 && (
              <motion.div
                className="font-rajdhani text-xl"
                style={{ color: currentColor }}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
              >
                ×{comboLevel + 1} MULTIPLIER
              </motion.div>
            )}

            {/* Combo Rings */}
            {[...Array(3)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute inset-0 rounded-full border-4"
                style={{
                  borderColor: currentColor,
                  width: '200px',
                  height: '200px',
                  left: '50%',
                  top: '50%',
                  transform: 'translate(-50%, -50%)',
                }}
                initial={{ scale: 0.5, opacity: 0.8 }}
                animate={{
                  scale: 2 + i * 0.5,
                  opacity: 0,
                }}
                transition={{
                  duration: 1,
                  delay: i * 0.1,
                  repeat: Infinity,
                }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Max Combo Indicator */}
      {maxCombo > 0 && (
        <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 font-rajdhani text-sm text-gray-400">
          Best: {maxCombo}
        </div>
      )}
    </div>
  );
}
