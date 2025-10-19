import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { soundManager } from '../../utils/soundManager';
import LevelSelector from './LevelSelector';
import FractureArena from './FractureArena';
import FractureResults from './FractureResults';

interface Level {
  id: number;
  name: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'boss';
  duration: number; // seconds
  baseSpeed: number; // beats per second
  fractureTypes: ('freeze' | 'reverse' | 'glitch' | 'warp')[];
  fractureFrequency: number; // seconds between fractures
  targetScore: number;
}

const levels: Level[] = [
  {
    id: 1,
    name: 'Freeze Beats',
    difficulty: 'easy',
    duration: 60,
    baseSpeed: 0.5,
    fractureTypes: ['freeze'],
    fractureFrequency: 8,
    targetScore: 70,
  },
  {
    id: 2,
    name: 'Tempo Shifts',
    difficulty: 'medium',
    duration: 75,
    baseSpeed: 0.7,
    fractureTypes: ['freeze', 'reverse'],
    fractureFrequency: 6,
    targetScore: 75,
  },
  {
    id: 3,
    name: 'Full Fracture',
    difficulty: 'hard',
    duration: 90,
    baseSpeed: 0.9,
    fractureTypes: ['freeze', 'reverse', 'glitch'],
    fractureFrequency: 5,
    targetScore: 80,
  },
  {
    id: 4,
    name: 'Chrono Boss Fight',
    difficulty: 'boss',
    duration: 120,
    baseSpeed: 1.2,
    fractureTypes: ['freeze', 'reverse', 'glitch', 'warp'],
    fractureFrequency: 4,
    targetScore: 85,
  },
];

interface Beat {
  id: number;
  x: number;
  y: number;
  timestamp: number;
  speed: number;
  reversed: boolean;
  glitched: boolean;
}

interface Hit {
  timing: 'perfect' | 'good' | 'miss';
  score: number;
  timestamp: number;
}

type FractureType = 'freeze' | 'reverse' | 'glitch' | 'warp' | null;

interface TimeFractureGameProps {
  onBack: () => void;
}

export default function TimeFractureGame({ onBack }: TimeFractureGameProps) {
  const [gameState, setGameState] = useState<'select' | 'playing' | 'results'>('select');
  const [selectedLevel, setSelectedLevel] = useState<Level | null>(null);
  const [beats, setBeats] = useState<Beat[]>([]);
  const [hits, setHits] = useState<Hit[]>([]);
  const [totalScore, setTotalScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [currentFracture, setCurrentFracture] = useState<FractureType>(null);
  const [fractureIntensity, setFractureIntensity] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  
  const animationFrameRef = useRef<number>();
  const startTimeRef = useRef<number>();
  const lastBeatTimeRef = useRef<number>(0);
  const lastFractureTimeRef = useRef<number>(0);
  const beatIdCounterRef = useRef(0);
  const gameTimeRef = useRef(0);

  // Start level
  const handleStartLevel = (level: Level) => {
    setSelectedLevel(level);
    setGameState('playing');
    setBeats([]);
    setHits([]);
    setTotalScore(0);
    setCombo(0);
    setMaxCombo(0);
    setTimeRemaining(level.duration);
    setCurrentFracture(null);
    setFractureIntensity(0);
    setIsPaused(false);
    startTimeRef.current = performance.now();
    lastBeatTimeRef.current = 0;
    lastFractureTimeRef.current = 0;
    beatIdCounterRef.current = 0;
    gameTimeRef.current = 0;
  };

  // Spawn beat
  const spawnBeat = useCallback((currentTime: number, level: Level) => {
    const beat: Beat = {
      id: beatIdCounterRef.current++,
      x: Math.random() * 80 + 10, // 10-90% of screen width
      y: -5, // Start above screen
      timestamp: currentTime,
      speed: level.baseSpeed * (currentFracture === 'reverse' ? -1 : 1),
      reversed: currentFracture === 'reverse',
      glitched: currentFracture === 'glitch',
    };
    
    setBeats(prev => [...prev, beat]);
  }, [currentFracture]);

  // Trigger random fracture
  const triggerFracture = useCallback((level: Level) => {
    const fractureType = level.fractureTypes[Math.floor(Math.random() * level.fractureTypes.length)];
    setCurrentFracture(fractureType);
    setFractureIntensity(1);
    
    // Play fracture sound
    soundManager.playActivate();
    
    // Fracture duration: 2-4 seconds
    const duration = 2000 + Math.random() * 2000;
    setTimeout(() => {
      setCurrentFracture(null);
      setFractureIntensity(0);
    }, duration);
  }, []);

  // Game loop
  useEffect(() => {
    if (gameState !== 'playing' || !selectedLevel || isPaused) return;

    const animate = (currentTime: number) => {
      if (!startTimeRef.current) {
        startTimeRef.current = currentTime;
      }

      const elapsed = (currentTime - startTimeRef.current) / 1000;
      gameTimeRef.current = elapsed;
      const remaining = Math.max(0, selectedLevel.duration - elapsed);
      setTimeRemaining(remaining);

      // End game if time is up
      if (remaining <= 0) {
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }
        setGameState('results');
        return;
      }

      // Spawn beats
      const beatInterval = 1000 / selectedLevel.baseSpeed;
      if (currentTime - lastBeatTimeRef.current >= beatInterval && currentFracture !== 'freeze') {
        spawnBeat(currentTime, selectedLevel);
        lastBeatTimeRef.current = currentTime;
      }

      // Trigger fractures
      if (elapsed - lastFractureTimeRef.current >= selectedLevel.fractureFrequency && !currentFracture) {
        triggerFracture(selectedLevel);
        lastFractureTimeRef.current = elapsed;
      }

      // Update beat positions
      setBeats(prev => {
        return prev
          .map(beat => {
            const beatElapsed = (currentTime - beat.timestamp) / 1000;
            let newY = beat.y;
            
            if (currentFracture === 'freeze') {
              // Don't move during freeze
              newY = beat.y;
            } else if (currentFracture === 'warp') {
              // Warp: teleport randomly
              newY = beat.y + beat.speed * beatElapsed * 12 * (Math.random() * 2);
            } else {
              // Normal or reversed movement
              newY = beat.y + beat.speed * beatElapsed * 8;
            }
            
            return { ...beat, y: newY };
          })
          .filter(beat => beat.y < 110 && beat.y > -10); // Remove off-screen beats
      });

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [gameState, selectedLevel, isPaused, currentFracture, spawnBeat, triggerFracture]);

  // Handle hit
  const handleHit = useCallback((beatId: number) => {
    if (!selectedLevel || gameState !== 'playing' || isPaused) return;

    const beat = beats.find(b => b.id === beatId);
    if (!beat) return;

    // Check if beat is in hit zone (80-100% of screen height)
    const hitZoneStart = 80;
    const hitZoneEnd = 100;
    const inHitZone = beat.y >= hitZoneStart && beat.y <= hitZoneEnd;

    let timing: 'perfect' | 'good' | 'miss';
    let score: number;
    let newCombo = combo;

    if (inHitZone) {
      const hitZoneCenter = (hitZoneStart + hitZoneEnd) / 2;
      const distance = Math.abs(beat.y - hitZoneCenter);
      
      if (distance <= 5) {
        timing = 'perfect';
        score = 100;
        newCombo = combo + 1;
        soundManager.playSuccess();
      } else {
        timing = 'good';
        score = 50;
        newCombo = combo + 1;
        soundManager.playHit();
      }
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
      timestamp: performance.now(),
    };

    setHits(prev => [...prev, hit]);
    setTotalScore(prev => prev + finalScore);
    setCombo(newCombo);
    setMaxCombo(prev => Math.max(prev, newCombo));

    // Remove the hit beat
    setBeats(prev => prev.filter(b => b.id !== beatId));
  }, [selectedLevel, gameState, beats, combo, isPaused]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        // Hit the closest beat in hit zone
        const beatsInZone = beats.filter(b => b.y >= 80 && b.y <= 100);
        if (beatsInZone.length > 0) {
          const closest = beatsInZone.reduce((prev, curr) => 
            Math.abs(curr.y - 90) < Math.abs(prev.y - 90) ? curr : prev
          );
          handleHit(closest.id);
        }
      } else if (e.code === 'Escape') {
        setIsPaused(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleHit, beats]);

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
            <FractureArena
              level={selectedLevel}
              beats={beats}
              timeRemaining={timeRemaining}
              totalScore={totalScore}
              combo={combo}
              currentFracture={currentFracture}
              fractureIntensity={fractureIntensity}
              onHit={handleHit}
              onExit={handleBackToSelect}
              isPaused={isPaused}
              recentHit={hits[hits.length - 1]}
            />

            {/* Pause Overlay */}
            {isPaused && (
              <motion.div
                className="absolute inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <div className="text-center">
                  <h2
                    className="font-orbitron font-black text-6xl mb-8"
                    style={{
                      color: '#00fff9',
                      textShadow: '0 0 30px rgba(0, 255, 249, 0.8)',
                    }}
                  >
                    TIME FROZEN
                  </h2>
                  <p className="font-rajdhani text-2xl text-gray-400 mb-8">
                    Press ESC to resume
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
            <FractureResults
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
