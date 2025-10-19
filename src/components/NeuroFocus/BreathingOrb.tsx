import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';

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

interface Hit {
  timing: 'perfect' | 'good' | 'miss';
  score: number;
  timestamp: number;
}

interface BreathingOrbProps {
  progress: number;
  phase: 'inhale' | 'exhale';
  level: Level;
  onHit: () => void;
  isPaused: boolean;
  recentHit?: Hit;
}

export default function BreathingOrb({
  progress,
  phase,
  level,
  onHit,
  isPaused,
  recentHit,
}: BreathingOrbProps) {
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; delay: number }>>([]);
  const [showFeedback, setShowFeedback] = useState(false);

  // Generate particles
  useEffect(() => {
    const particleCount = 20;
    const newParticles = Array.from({ length: particleCount }, (_, i) => ({
      id: i,
      x: Math.random() * 100 - 50,
      y: Math.random() * 100 - 50,
      delay: Math.random() * 2,
    }));
    setParticles(newParticles);
  }, []);

  // Show feedback when hit
  useEffect(() => {
    if (recentHit) {
      setShowFeedback(true);
      const timer = setTimeout(() => setShowFeedback(false), 1000);
      return () => clearTimeout(timer);
    }
  }, [recentHit]);

  // Calculate orb size based on breathing phase
  // Size oscillates: small -> large -> small
  const getOrbScale = () => {
    // Use sine wave for smooth breathing motion
    const sineProgress = Math.sin(progress * Math.PI * 2);
    // Map from -1,1 to 0.6,1.4 for size variation
    return 1 + sineProgress * 0.4;
  };

  const orbScale = getOrbScale();

  // Color shifts based on phase and difficulty
  const getOrbColors = () => {
    const baseColors = {
      easy: { primary: '#00d4ff', secondary: '#0099cc' },
      medium: { primary: '#b24bf3', secondary: '#8a2be2' },
      hard: { primary: '#ff2e97', secondary: '#cc0066' },
    };

    return baseColors[level.difficulty];
  };

  const colors = getOrbColors();

  // Heartbeat pulse effect
  const heartbeatScale = isPaused ? 1 : [1, 1.02, 1];
  const heartbeatDuration = level.breathDuration / 2;

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {/* Particle Field */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {particles.map((particle) => (
          <motion.div
            key={particle.id}
            className="absolute w-2 h-2 rounded-full"
            style={{
              left: '50%',
              top: '50%',
              background: `radial-gradient(circle, ${colors.primary} 0%, transparent 70%)`,
              opacity: 0.4,
            }}
            animate={
              !isPaused
                ? {
                    x: [0, particle.x * 2, particle.x * 4],
                    y: [0, particle.y * 2, particle.y * 4],
                    opacity: [0.6, 0.3, 0],
                    scale: [0, 1, 0.5],
                  }
                : {}
            }
            transition={{
              duration: 4,
              repeat: Infinity,
              delay: particle.delay,
              ease: 'easeOut',
            }}
          />
        ))}
      </div>

      {/* Outer Glow Rings */}
      {[1, 2, 3].map((ring) => (
        <motion.div
          key={ring}
          className="absolute rounded-full border-2"
          style={{
            width: `${300 + ring * 100}px`,
            height: `${300 + ring * 100}px`,
            borderColor: colors.primary,
            opacity: 0.1,
          }}
          animate={
            !isPaused
              ? {
                  scale: [1, 1.2, 1],
                  opacity: [0.1, 0.05, 0.1],
                }
              : {}
          }
          transition={{
            duration: level.breathDuration,
            repeat: Infinity,
            delay: ring * 0.3,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* Main Breathing Orb */}
      <motion.div
        className="relative cursor-pointer"
        onClick={onHit}
        animate={{
          scale: isPaused ? 1 : orbScale,
        }}
        transition={{
          duration: 0.1,
          ease: 'easeInOut',
        }}
      >
        {/* Core Orb */}
        <motion.div
          className="relative w-64 h-64 rounded-full flex items-center justify-center"
          style={{
            background: `radial-gradient(circle at 30% 30%, ${colors.primary} 0%, ${colors.secondary} 100%)`,
            boxShadow: `
              0 0 60px ${colors.primary},
              0 0 120px ${colors.primary},
              inset 0 0 60px ${colors.secondary}
            `,
          }}
          animate={
            !isPaused
              ? {
                  scale: heartbeatScale,
                }
              : {}
          }
          transition={{
            duration: heartbeatDuration,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {/* Inner Glow */}
          <motion.div
            className="absolute inset-0 rounded-full"
            style={{
              background: `radial-gradient(circle, rgba(255, 255, 255, 0.3) 0%, transparent 70%)`,
            }}
            animate={
              !isPaused
                ? {
                    opacity: [0.3, 0.6, 0.3],
                  }
                : {}
            }
            transition={{
              duration: level.breathDuration,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />

          {/* Phase Indicator */}
          <motion.div
            className="font-orbitron font-bold text-2xl z-10"
            style={{
              color: 'rgba(255, 255, 255, 0.9)',
              textShadow: '0 0 20px rgba(255, 255, 255, 0.8)',
            }}
            animate={
              !isPaused
                ? {
                    opacity: [0.6, 1, 0.6],
                  }
                : {}
            }
            transition={{
              duration: 1,
              repeat: Infinity,
            }}
          >
            {phase === 'inhale' ? 'INHALE' : 'EXHALE'}
          </motion.div>

          {/* Ripple Effect on Click */}
          <AnimatePresence>
            {showFeedback && recentHit && (
              <motion.div
                className="absolute inset-0 rounded-full border-4"
                style={{
                  borderColor:
                    recentHit.timing === 'perfect'
                      ? '#00ff88'
                      : recentHit.timing === 'good'
                      ? '#00d4ff'
                      : '#ff4444',
                }}
                initial={{ scale: 1, opacity: 1 }}
                animate={{ scale: 2, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
              />
            )}
          </AnimatePresence>
        </motion.div>

        {/* Perfect Timing Indicator Ring */}
        <motion.div
          className="absolute inset-0 rounded-full border-4 border-dashed pointer-events-none"
          style={{
            width: '280px',
            height: '280px',
            top: '-8px',
            left: '-8px',
            borderColor: '#00ff88',
            opacity: 0.3,
          }}
          animate={
            !isPaused
              ? {
                  rotate: [0, 360],
                  opacity: [0.2, 0.4, 0.2],
                }
              : {}
          }
          transition={{
            rotate: {
              duration: level.breathDuration * 2,
              repeat: Infinity,
              ease: 'linear',
            },
            opacity: {
              duration: level.breathDuration,
              repeat: Infinity,
              ease: 'easeInOut',
            },
          }}
        />
      </motion.div>

      {/* Hit Feedback Text */}
      <AnimatePresence>
        {showFeedback && recentHit && (
          <motion.div
            className="absolute top-1/4 left-1/2 transform -translate-x-1/2 pointer-events-none"
            initial={{ opacity: 0, y: 0, scale: 0.5 }}
            animate={{ opacity: 1, y: -50, scale: 1 }}
            exit={{ opacity: 0, y: -100, scale: 0.5 }}
            transition={{ duration: 0.8 }}
          >
            <div className="text-center">
              <div
                className="font-orbitron font-black text-5xl mb-2"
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
              <div className="font-orbitron font-bold text-3xl text-white">
                +{recentHit.score}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Breathing Guide Text */}
      <motion.div
        className="absolute bottom-32 left-1/2 transform -translate-x-1/2 text-center pointer-events-none"
        animate={
          !isPaused
            ? {
                opacity: [0.5, 1, 0.5],
              }
            : {}
        }
        transition={{
          duration: level.breathDuration,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        <p className="font-rajdhani text-xl text-gray-400 mb-2">
          {phase === 'inhale' ? 'Breathe in slowly...' : 'Breathe out gently...'}
        </p>
        <p className="font-rajdhani text-sm text-gray-500">
          Click or press SPACE at the peak
        </p>
      </motion.div>

      {/* Progress Indicator */}
      <div className="absolute bottom-16 left-1/2 transform -translate-x-1/2 w-96">
        <div className="relative h-2 bg-gray-800 rounded-full overflow-hidden">
          <motion.div
            className="absolute inset-y-0 left-0 rounded-full"
            style={{
              background: `linear-gradient(90deg, ${colors.primary} 0%, ${colors.secondary} 100%)`,
              boxShadow: `0 0 10px ${colors.primary}`,
            }}
            animate={{
              width: `${progress * 100}%`,
            }}
            transition={{
              duration: 0.1,
            }}
          />
        </div>
        <div className="flex justify-between mt-2 font-rajdhani text-xs text-gray-500">
          <span>Start</span>
          <span>Peak</span>
          <span>End</span>
        </div>
      </div>
    </div>
  );
}
