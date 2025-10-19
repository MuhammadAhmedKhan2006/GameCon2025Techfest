import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { soundManager } from '../../utils/soundManager';
import LevelSelector from './LevelSelector';
import BreathingOrb from './BreathingOrb';
import BrainSyncScore from './BrainSyncScore';

interface Level {
  id: number;
  name: string;
  difficulty: 'easy' | 'medium' | 'hard';
  breathCycles: number;
  breathDuration: number; // seconds per breath cycle
  perfectWindow: number; // milliseconds for perfect timing
  goodWindow: number; // milliseconds for good timing
  targetScore: number; // minimum score to pass
}

const levels: Level[] = [
  {
    id: 1,
    name: 'Calm Flow',
    difficulty: 'easy',
    breathCycles: 5,
    breathDuration: 6,
    perfectWindow: 300,
    goodWindow: 600,
    targetScore: 70,
  },
  {
    id: 2,
    name: 'Deep Focus',
    difficulty: 'medium',
    breathCycles: 8,
    breathDuration: 5,
    perfectWindow: 250,
    goodWindow: 500,
    targetScore: 75,
  },
  {
    id: 3,
    name: 'Zen Storm',
    difficulty: 'hard',
    breathCycles: 12,
    breathDuration: 4,
    perfectWindow: 200,
    goodWindow: 400,
    targetScore: 80,
  },
];

interface Hit {
  timing: 'perfect' | 'good' | 'miss';
  score: number;
  timestamp: number;
}

interface NeuroFocusGameProps {
  onBack: () => void;
}

export default function NeuroFocusGame({ onBack }: NeuroFocusGameProps) {
  const [gameState, setGameState] = useState<'select' | 'playing' | 'results'>('select');
  const [selectedLevel, setSelectedLevel] = useState<Level | null>(null);
  const [currentCycle, setCurrentCycle] = useState(0);
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'exhale'>('inhale');
  const [cycleProgress, setCycleProgress] = useState(0);
  const [hits, setHits] = useState<Hit[]>([]);
  const [totalScore, setTotalScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  
  const animationFrameRef = useRef<number>();
  const startTimeRef = useRef<number>();
  const lastHitTimeRef = useRef<number>(0);

  // Start level
  const handleStartLevel = (level: Level) => {
    setSelectedLevel(level);
    setGameState('playing');
    setCurrentCycle(0);
    setBreathPhase('inhale');
    setCycleProgress(0);
    setHits([]);
    setTotalScore(0);
    setCombo(0);
    setMaxCombo(0);
    setIsPaused(false);
    startTimeRef.current = performance.now();
  };

  // Game loop
  useEffect(() => {
    if (gameState !== 'playing' || !selectedLevel || isPaused) return;

    const animate = (currentTime: number) => {
      if (!startTimeRef.current) {
        startTimeRef.current = currentTime;
      }

      const elapsed = currentTime - startTimeRef.current;
      const cycleDuration = selectedLevel.breathDuration * 1000;
      const halfCycle = cycleDuration / 2;
      
      const cycleTime = elapsed % cycleDuration;
      const progress = cycleTime / cycleDuration;
      
      setCycleProgress(progress);
      
      // Switch between inhale and exhale
      if (cycleTime < halfCycle && breathPhase !== 'inhale') {
        setBreathPhase('inhale');
      } else if (cycleTime >= halfCycle && breathPhase !== 'exhale') {
        setBreathPhase('exhale');
      }

      // Check if cycle completed
      const completedCycles = Math.floor(elapsed / cycleDuration);
      if (completedCycles !== currentCycle) {
        setCurrentCycle(completedCycles);
        
        // End game if all cycles completed
        if (completedCycles >= selectedLevel.breathCycles) {
          if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
          }
          setGameState('results');
          return;
        }
      }

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [gameState, selectedLevel, breathPhase, currentCycle, isPaused]);

  // Handle player input (spacebar or click)
  const handleHit = useCallback(() => {
    if (!selectedLevel || gameState !== 'playing' || isPaused) return;

    const now = performance.now();
    
    // Prevent spam clicking (minimum 200ms between hits)
    if (now - lastHitTimeRef.current < 200) return;
    lastHitTimeRef.current = now;

    // Calculate timing accuracy
    // Perfect hit is at the peak (0.5 progress) or valley (0.0/1.0 progress)
    const peakDistance = Math.abs(cycleProgress - 0.5);
    const valleyDistance = Math.min(cycleProgress, 1 - cycleProgress);
    const closestDistance = Math.min(peakDistance, valleyDistance);
    const timingMs = closestDistance * selectedLevel.breathDuration * 1000;

    let timing: 'perfect' | 'good' | 'miss';
    let score: number;
    let newCombo = combo;

    if (timingMs <= selectedLevel.perfectWindow) {
      timing = 'perfect';
      score = 100;
      newCombo = combo + 1;
      soundManager.playSuccess();
    } else if (timingMs <= selectedLevel.goodWindow) {
      timing = 'good';
      score = 50;
      newCombo = combo + 1;
      soundManager.playHit();
    } else {
      timing = 'miss';
      score = 0;
      newCombo = 0;
      soundManager.playMiss();
    }

    // Apply combo multiplier
    const comboMultiplier = 1 + (newCombo * 0.1);
    const finalScore = Math.floor(score * comboMultiplier);

    const hit: Hit = {
      timing,
      score: finalScore,
      timestamp: now,
    };

    setHits(prev => [...prev, hit]);
    setTotalScore(prev => prev + finalScore);
    setCombo(newCombo);
    setMaxCombo(prev => Math.max(prev, newCombo));
  }, [selectedLevel, gameState, cycleProgress, combo, isPaused]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        handleHit();
      } else if (e.code === 'Escape') {
        setIsPaused(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleHit]);

  // Back to level select
  const handleBackToSelect = () => {
    setGameState('select');
    setSelectedLevel(null);
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
  };

  // Retry level
  const handleRetry = () => {
    if (selectedLevel) {
      handleStartLevel(selectedLevel);
    }
  };

  return (
    <div className="relative w-full h-full">
      <AnimatePresence mode="wait">
        {gameState === 'select' && (
          <motion.div
            key="level-select"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
          >
            <LevelSelector
              levels={levels}
              onSelectLevel={handleStartLevel}
              onBack={onBack}
            />
          </motion.div>
        )}

        {gameState === 'playing' && selectedLevel && (
          <motion.div
            key="playing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
          >
            {/* HUD */}
            <div className="absolute top-8 left-0 right-0 z-20 flex justify-between items-start px-8">
              {/* Left: Level Info */}
              <div className="text-left">
                <motion.h2
                  className="font-orbitron font-bold text-2xl mb-2"
                  style={{
                    color: '#00d4ff',
                    textShadow: '0 0 20px rgba(0, 212, 255, 0.8)',
                  }}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                >
                  {selectedLevel.name}
                </motion.h2>
                <motion.p
                  className="font-rajdhani text-lg text-gray-400"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  Cycle: {currentCycle + 1} / {selectedLevel.breathCycles}
                </motion.p>
              </div>

              {/* Center: Score */}
              <div className="text-center">
                <motion.div
                  className="font-orbitron font-black text-5xl mb-2"
                  style={{
                    background: 'linear-gradient(90deg, #00d4ff 0%, #b24bf3 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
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
                    initial={{ scale: 1.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    key={combo}
                  >
                    {combo}x COMBO
                  </motion.div>
                )}
              </div>

              {/* Right: Controls */}
              <div className="text-right">
                <motion.button
                  onClick={handleBackToSelect}
                  className="px-4 py-2 font-orbitron font-bold text-sm border-2 border-neon-cyan text-neon-cyan hover:bg-neon-cyan hover:text-black transition-all mb-2"
                  style={{
                    boxShadow: '0 0 20px rgba(0, 212, 255, 0.5)',
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                >
                  EXIT
                </motion.button>
                <motion.p
                  className="font-rajdhani text-sm text-gray-500"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  SPACE to sync
                </motion.p>
                <motion.p
                  className="font-rajdhani text-sm text-gray-500"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                >
                  ESC to pause
                </motion.p>
              </div>
            </div>

            {/* Breathing Orb */}
            <BreathingOrb
              progress={cycleProgress}
              phase={breathPhase}
              level={selectedLevel}
              onHit={handleHit}
              isPaused={isPaused}
              recentHit={hits[hits.length - 1]}
            />

            {/* Pause Overlay */}
            {isPaused && (
              <motion.div
                className="absolute inset-0 bg-black bg-opacity-80 flex items-center justify-center z-30"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <div className="text-center">
                  <h2
                    className="font-orbitron font-black text-6xl mb-8"
                    style={{
                      color: '#00d4ff',
                      textShadow: '0 0 30px rgba(0, 212, 255, 0.8)',
                    }}
                  >
                    PAUSED
                  </h2>
                  <p className="font-rajdhani text-2xl text-gray-400 mb-8">
                    Press ESC to continue
                  </p>
                  <button
                    onClick={handleBackToSelect}
                    className="px-8 py-4 font-orbitron font-bold text-lg border-2 border-red-500 text-red-500 hover:bg-red-500 hover:text-black transition-all"
                    style={{
                      boxShadow: '0 0 20px rgba(255, 68, 68, 0.5)',
                    }}
                  >
                    QUIT TO MENU
                  </button>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}

        {gameState === 'results' && selectedLevel && (
          <motion.div
            key="results"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
          >
            <BrainSyncScore
              level={selectedLevel}
              hits={hits}
              totalScore={totalScore}
              maxCombo={maxCombo}
              onRetry={handleRetry}
              onBack={handleBackToSelect}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
