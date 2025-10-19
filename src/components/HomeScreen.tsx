import { motion } from 'framer-motion';
import { soundManager } from '../utils/soundManager';
import { useEffect, useState } from 'react';

interface HomeScreenProps {
  onStartGame: () => void;
  onLeaderboard: () => void;
}

export default function HomeScreen({ onStartGame, onLeaderboard }: HomeScreenProps) {
  const [audioInitialized, setAudioInitialized] = useState(false);

  useEffect(() => {
    const initAudio = async () => {
      await soundManager.init();
      setAudioInitialized(true);
    };
    
    // Initialize audio on first user interaction
    const handleInteraction = () => {
      if (!audioInitialized) {
        initAudio();
      }
    };

    window.addEventListener('click', handleInteraction, { once: true });
    return () => window.removeEventListener('click', handleInteraction);
  }, [audioInitialized]);

  const handleStartGame = () => {
    soundManager.playActivate();
    setTimeout(() => onStartGame(), 300);
  };

  const handleLeaderboard = () => {
    soundManager.playActivate();
    setTimeout(() => onLeaderboard(), 300);
  };

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center px-8">
      {/* Floating Orbs Overlay */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full blur-xl"
            style={{
              width: `${Math.random() * 150 + 100}px`,
              height: `${Math.random() * 150 + 100}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              background: [
                'radial-gradient(circle, rgba(0,212,255,0.3) 0%, transparent 70%)',
                'radial-gradient(circle, rgba(178,75,243,0.3) 0%, transparent 70%)',
                'radial-gradient(circle, rgba(255,46,151,0.3) 0%, transparent 70%)',
                'radial-gradient(circle, rgba(0,255,249,0.3) 0%, transparent 70%)',
                'radial-gradient(circle, rgba(57,255,20,0.3) 0%, transparent 70%)',
              ][i % 5],
            }}
            animate={{
              y: [0, -30, 0],
              x: [0, Math.random() * 20 - 10, 0],
              scale: [1, 1.2, 1],
            }}
            transition={{
              duration: 4 + Math.random() * 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>

      {/* Main Content */}
      <motion.div
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: 'easeOut' }}
        className="text-center z-10"
      >
        {/* Title */}
        <motion.h1
          className="font-orbitron font-black text-7xl md:text-8xl lg:text-9xl mb-4 tracking-wider"
          style={{
            background: 'linear-gradient(90deg, #00d4ff 0%, #b24bf3 50%, #00d4ff 100%)',
            backgroundSize: '200% 100%',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
          animate={{
            backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: 'linear',
          }}
        >
          NEUROPULSE
        </motion.h1>

        {/* Subtitle */}
        <motion.h2
          className="font-rajdhani text-2xl md:text-3xl text-neon-cyan mb-4 tracking-widest text-glow"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 1 }}
        >
          Symphony of Reflex
        </motion.h2>

        {/* Description */}
        <motion.p
          className="font-rajdhani text-base md:text-lg text-gray-300 max-w-2xl mx-auto mb-12 leading-relaxed"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 1 }}
        >
          Train your mind, sync your rhythm. Experience the future of neural gaming.
        </motion.p>

        {/* Buttons */}
        <motion.div
          className="flex flex-col sm:flex-row gap-6 justify-center items-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.8 }}
        >
          {/* Start Game Button */}
          <motion.button
            onClick={handleStartGame}
            onMouseEnter={() => soundManager.playHover()}
            className="group relative px-10 py-4 font-orbitron font-bold text-lg tracking-wider overflow-hidden"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-neon-cyan to-neon-blue opacity-20 group-hover:opacity-40 transition-opacity" />
            <div
              className="absolute inset-0 border-2 border-neon-cyan"
              style={{
                boxShadow: '0 0 20px rgba(0, 212, 255, 0.5), inset 0 0 20px rgba(0, 212, 255, 0.2)',
              }}
            />
            <motion.div
              className="absolute inset-0 bg-neon-cyan opacity-0 group-hover:opacity-20"
              animate={{
                x: ['-100%', '100%'],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: 'linear',
              }}
            />
            <span className="relative flex items-center gap-3 text-neon-cyan text-glow">
              <span className="text-2xl">▶</span>
              START GAME
            </span>
          </motion.button>

          {/* Leaderboard Button */}
          <motion.button
            onClick={handleLeaderboard}
            onMouseEnter={() => soundManager.playHover()}
            className="group relative px-10 py-4 font-orbitron font-bold text-lg tracking-wider overflow-hidden"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-neon-purple to-neon-pink opacity-20 group-hover:opacity-40 transition-opacity" />
            <div
              className="absolute inset-0 border-2 border-neon-purple"
              style={{
                boxShadow: '0 0 20px rgba(178, 75, 243, 0.5), inset 0 0 20px rgba(178, 75, 243, 0.2)',
              }}
            />
            <motion.div
              className="absolute inset-0 bg-neon-purple opacity-0 group-hover:opacity-20"
              animate={{
                x: ['-100%', '100%'],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: 'linear',
              }}
            />
            <span className="relative flex items-center gap-3 text-neon-purple text-glow">
              <span className="text-2xl">🏆</span>
              LEADERBOARD
            </span>
          </motion.button>
        </motion.div>
      </motion.div>

      {/* Bottom Hint */}
      <motion.div
        className="absolute bottom-8 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <p className="font-rajdhani text-sm text-gray-500">
          Click anywhere to enable audio
        </p>
      </motion.div>
    </div>
  );
}
