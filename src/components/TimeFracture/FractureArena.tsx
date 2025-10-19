import { motion, AnimatePresence } from 'framer-motion';

interface Level {
  id: number;
  name: string;
  difficulty: string;
  duration: number;
}

interface Beat {
  id: number;
  x: number;
  y: number;
  reversed: boolean;
  glitched: boolean;
}

interface Hit {
  timing: 'perfect' | 'good' | 'miss';
  score: number;
  timestamp: number;
}

type FractureType = 'freeze' | 'reverse' | 'glitch' | 'warp' | null;

interface FractureArenaProps {
  level: Level;
  beats: Beat[];
  timeRemaining: number;
  totalScore: number;
  combo: number;
  currentFracture: FractureType;
  fractureIntensity: number;
  onHit: (beatId: number) => void;
  onExit: () => void;
  isPaused: boolean;
  recentHit?: Hit;
}

export default function FractureArena({
  level,
  beats,
  timeRemaining,
  totalScore,
  combo,
  currentFracture,
  fractureIntensity,
  onHit,
  onExit,
  recentHit,
}: FractureArenaProps) {
  const getFractureColor = () => {
    switch (currentFracture) {
      case 'freeze': return '#00d4ff';
      case 'reverse': return '#b24bf3';
      case 'glitch': return '#ff2e97';
      case 'warp': return '#ffd700';
      default: return '#00fff9';
    }
  };

  const fractureColor = getFractureColor();

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* Warping Grid Background */}
      <div className="absolute inset-0 opacity-20">
        <motion.div
          className="absolute inset-0"
          style={{
            backgroundImage: `
              linear-gradient(${fractureColor} 1px, transparent 1px),
              linear-gradient(90deg, ${fractureColor} 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px',
          }}
          animate={
            currentFracture
              ? {
                  scale: [1, 1.2, 1],
                  rotate: [0, 5, -5, 0],
                  x: [-10, 10, -10],
                }
              : {}
          }
          transition={{
            duration: 2,
            repeat: Infinity,
          }}
        />
      </div>

      {/* Fracture Overlay */}
      <AnimatePresence>
        {currentFracture && (
          <motion.div
            className="absolute inset-0 pointer-events-none z-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: fractureIntensity * 0.3 }}
            exit={{ opacity: 0 }}
            style={{
              background: `radial-gradient(circle, ${fractureColor}40 0%, transparent 70%)`,
              mixBlendMode: 'screen',
            }}
          />
        )}
      </AnimatePresence>

      {/* HUD */}
      <div className="absolute top-8 left-0 right-0 z-20 flex justify-between items-start px-8">
        {/* Left: Level Info */}
        <div>
          <h2
            className="font-orbitron font-bold text-2xl mb-2"
            style={{
              color: '#00fff9',
              textShadow: '0 0 20px rgba(0, 255, 249, 0.8)',
            }}
          >
            {level.name}
          </h2>
          <div className="font-rajdhani text-lg text-gray-400">
            Time: {Math.ceil(timeRemaining)}s
          </div>
        </div>

        {/* Center: Score */}
        <div className="text-center">
          <motion.div
            className="font-orbitron font-black text-5xl mb-2"
            style={{
              background: 'linear-gradient(90deg, #00fff9 0%, #b24bf3 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
            key={totalScore}
          >
            {totalScore}
          </motion.div>
          {combo > 0 && (
            <motion.div
              className="font-rajdhani text-xl"
              style={{
                color: '#39ff14',
                textShadow: '0 0 10px rgba(57, 255, 20, 0.8)',
              }}
              initial={{ scale: 1.5 }}
              animate={{ scale: 1 }}
              key={combo}
            >
              {combo}x COMBO
            </motion.div>
          )}
        </div>

        {/* Right: Exit */}
        <motion.button
          onClick={onExit}
          className="px-4 py-2 font-orbitron font-bold text-sm border-2 border-neon-cyan text-neon-cyan hover:bg-neon-cyan hover:text-black transition-all"
          style={{
            boxShadow: '0 0 20px rgba(0, 212, 255, 0.5)',
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          EXIT
        </motion.button>
      </div>

      {/* Fracture Warning */}
      <AnimatePresence>
        {currentFracture && (
          <motion.div
            className="absolute top-32 left-1/2 transform -translate-x-1/2 z-20"
            initial={{ opacity: 0, y: -20, scale: 0.5 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.5 }}
          >
            <div
              className="font-orbitron font-black text-4xl px-8 py-4 rounded-lg"
              style={{
                color: fractureColor,
                textShadow: `0 0 30px ${fractureColor}`,
                background: `${fractureColor}20`,
                border: `2px solid ${fractureColor}`,
              }}
            >
              {currentFracture.toUpperCase()} ACTIVE!
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Game Arena */}
      <div className="absolute inset-0 flex items-center justify-center">
        {/* Hit Zone Indicator */}
        <div
          className="absolute bottom-0 left-0 right-0 h-20 border-t-4 border-b-4 opacity-30"
          style={{
            borderColor: '#00fff9',
            background: 'linear-gradient(to top, rgba(0, 255, 249, 0.2), transparent)',
          }}
        />

        {/* Beats */}
        {beats.map((beat) => (
          <motion.button
            key={beat.id}
            onClick={() => onHit(beat.id)}
            className="absolute w-16 h-16 rounded-full cursor-pointer"
            style={{
              left: `${beat.x}%`,
              top: `${beat.y}%`,
              background: beat.glitched
                ? `radial-gradient(circle, #ff2e97 0%, #cc0066 100%)`
                : beat.reversed
                ? `radial-gradient(circle, #b24bf3 0%, #8a2be2 100%)`
                : `radial-gradient(circle, #00fff9 0%, #00d4ff 100%)`,
              boxShadow: `0 0 30px ${beat.glitched ? '#ff2e97' : beat.reversed ? '#b24bf3' : '#00fff9'}`,
            }}
            animate={
              beat.glitched
                ? {
                    x: [-5, 5, -5],
                    scale: [1, 1.2, 1],
                  }
                : {}
            }
            transition={{
              duration: 0.1,
              repeat: Infinity,
            }}
            whileHover={{ scale: 1.2 }}
            whileTap={{ scale: 0.9 }}
          >
            <motion.div
              className="absolute inset-0 rounded-full border-2"
              style={{
                borderColor: beat.reversed ? '#b24bf3' : '#00fff9',
              }}
              animate={{
                scale: [1, 1.5, 1],
                opacity: [1, 0, 1],
              }}
              transition={{
                duration: 1,
                repeat: Infinity,
              }}
            />
          </motion.button>
        ))}
      </div>

      {/* Hit Feedback */}
      <AnimatePresence>
        {recentHit && (
          <motion.div
            className="absolute top-1/3 left-1/2 transform -translate-x-1/2 pointer-events-none z-30"
            initial={{ opacity: 0, scale: 0.5, y: 0 }}
            animate={{ opacity: 1, scale: 1, y: -50 }}
            exit={{ opacity: 0, scale: 0.5, y: -100 }}
            transition={{ duration: 0.8 }}
          >
            <div
              className="font-orbitron font-black text-5xl"
              style={{
                color:
                  recentHit.timing === 'perfect'
                    ? '#00ff88'
                    : recentHit.timing === 'good'
                    ? '#00d4ff'
                    : '#ff4444',
                textShadow: `0 0 20px ${
                  recentHit.timing === 'perfect'
                    ? 'rgba(0, 255, 136, 0.8)'
                    : recentHit.timing === 'good'
                    ? 'rgba(0, 212, 255, 0.8)'
                    : 'rgba(255, 68, 68, 0.8)'
                }`,
              }}
            >
              {recentHit.timing === 'perfect'
                ? 'PERFECT!'
                : recentHit.timing === 'good'
                ? 'GOOD!'
                : 'MISS'}
            </div>
            <div className="font-orbitron font-bold text-3xl text-white text-center mt-2">
              +{recentHit.score}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Instructions */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-center">
        <p className="font-rajdhani text-sm text-gray-500">
          Click beats in the target zone • SPACE for closest beat • ESC to pause
        </p>
      </div>
    </div>
  );
}
