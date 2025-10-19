import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { soundManager } from '../../utils/soundManager';
import LevelSelector from './LevelSelector';
import OverdriveArena from './OverdriveArena';
import OverdriveResults from './OverdriveResults';

interface Level {
  id: number;
  name: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'extreme';
  startSpeed: number; // beats per second
  accelerationRate: number; // speed increase per 10 seconds
  maxSpeed: number; // maximum speed cap
  targetSurvivalTime: number; // seconds to survive for win
}

const levels: Level[] = [
  {
    id: 1,
    name: 'Warm-Up',
    difficulty: 'easy',
    startSpeed: 0.4,
    accelerationRate: 0.2,
    maxSpeed: 2,
    targetSurvivalTime: 60,
  },
  {
    id: 2,
    name: 'Rush Zone',
    difficulty: 'medium',
    startSpeed: 0.5,
    accelerationRate: 0.25,
    maxSpeed: 2.5,
    targetSurvivalTime: 75,
  },
  {
    id: 3,
    name: 'Hyper Rush',
    difficulty: 'hard',
    startSpeed: 0.6,
    accelerationRate: 0.3,
    maxSpeed: 3,
    targetSurvivalTime: 90,
  },
  {
    id: 4,
    name: 'Final Frenzy',
    difficulty: 'extreme',
    startSpeed: 0.7,
    accelerationRate: 0.35,
    maxSpeed: 3.5,
    targetSurvivalTime: 120,
  },
];

interface Beat {
  id: number;
  lane: number; // 0-4 (5 lanes)
  y: number;
  timestamp: number;
  speed: number;
}

interface Hit {
  timing: 'perfect' | 'good' | 'miss';
  score: number;
  timestamp: number;
}

interface AdrenalineGameProps {
  onBack: () => void;
}

export default function AdrenalineGame({ onBack }: AdrenalineGameProps) {
  const [gameState, setGameState] = useState<'select' | 'playing' | 'results'>('select');
  const [selectedLevel, setSelectedLevel] = useState<Level | null>(null);
  const [beats, setBeats] = useState<Beat[]>([]);
  const [hits, setHits] = useState<Hit[]>([]);
  const [totalScore, setTotalScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [survivalTime, setSurvivalTime] = useState(0);
  const [currentSpeed, setCurrentSpeed] = useState(1);
  const [health, setHealth] = useState(100);
  const [isPaused, setIsPaused] = useState(false);
  const [activeLane, setActiveLane] = useState(2); // Player position (0-4)
  
  const animationFrameRef = useRef<number>();
  const startTimeRef = useRef<number>();
  const lastBeatTimeRef = useRef<number>(0);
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
    setSurvivalTime(0);
    setCurrentSpeed(level.startSpeed);
    setHealth(100);
    setIsPaused(false);
    setActiveLane(2);
    startTimeRef.current = performance.now();
    lastBeatTimeRef.current = 0;
    beatIdCounterRef.current = 0;
    gameTimeRef.current = 0;
  };

  // Spawn beat
  const spawnBeat = useCallback((currentTime: number, speed: number) => {
    const lane = Math.floor(Math.random() * 5);
    const beat: Beat = {
      id: beatIdCounterRef.current++,
      lane,
      y: -5,
      timestamp: currentTime,
      speed,
    };
    
    setBeats(prev => [...prev, beat]);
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
      setSurvivalTime(elapsed);

      // Calculate current speed (doubles every 10 seconds via acceleration)
      const speedIncrease = Math.floor(elapsed / 10) * selectedLevel.accelerationRate;
      const newSpeed = Math.min(selectedLevel.startSpeed + speedIncrease, selectedLevel.maxSpeed);
      setCurrentSpeed(newSpeed);

      // Check win condition
      if (elapsed >= selectedLevel.targetSurvivalTime) {
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }
        setGameState('results');
        return;
      }

      // Check lose condition
      if (health <= 0) {
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }
        setGameState('results');
        return;
      }

      // Spawn beats
      const beatInterval = 1000 / newSpeed;
      if (currentTime - lastBeatTimeRef.current >= beatInterval) {
        spawnBeat(currentTime, newSpeed);
        lastBeatTimeRef.current = currentTime;
      }

      // Update beat positions and check for misses
      setBeats(prev => {
        const updated = prev.map(beat => {
          const beatElapsed = (currentTime - beat.timestamp) / 1000;
          const newY = -5 + beat.speed * beatElapsed * 10;
          return { ...beat, y: newY };
        });

        // Check for beats that passed the hit zone (auto-miss)
        updated.forEach(beat => {
          if (beat.y > 105 && beat.y < 110) {
            // Beat missed - lose health
            setHealth(prev => Math.max(0, prev - 10));
            setCombo(0);
            soundManager.playMiss();
          }
        });

        return updated.filter(beat => beat.y < 110);
      });

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [gameState, selectedLevel, isPaused, health, spawnBeat]);

  // Handle hit
  const handleHit = useCallback(() => {
    if (!selectedLevel || gameState !== 'playing' || isPaused) return;

    // Find beats in active lane within hit zone
    const beatsInLane = beats.filter(b => b.lane === activeLane && b.y >= 80 && b.y <= 100);
    
    if (beatsInLane.length === 0) {
      // Miss - no beat in lane
      setHealth(prev => Math.max(0, prev - 5));
      setCombo(0);
      soundManager.playMiss();
      return;
    }

    // Hit the closest beat
    const closest = beatsInLane.reduce((prev, curr) => 
      Math.abs(curr.y - 90) < Math.abs(prev.y - 90) ? curr : prev
    );

    const distance = Math.abs(closest.y - 90);
    let timing: 'perfect' | 'good' | 'miss';
    let score: number;
    let newCombo = combo;

    if (distance <= 5) {
      timing = 'perfect';
      score = 100;
      newCombo = combo + 1;
      soundManager.playSuccess();
    } else if (distance <= 10) {
      timing = 'good';
      score = 50;
      newCombo = combo + 1;
      soundManager.playHit();
    } else {
      timing = 'miss';
      score = 0;
      newCombo = 0;
      setHealth(prev => Math.max(0, prev - 5));
      soundManager.playMiss();
    }

    // Apply combo multiplier and speed bonus
    const comboMultiplier = 1 + (newCombo * 0.1);
    const speedBonus = currentSpeed / selectedLevel.startSpeed;
    const finalScore = Math.floor(score * comboMultiplier * speedBonus);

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
    setBeats(prev => prev.filter(b => b.id !== closest.id));
  }, [selectedLevel, gameState, beats, combo, activeLane, currentSpeed, isPaused]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        handleHit();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        setActiveLane(prev => Math.max(0, prev - 1));
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        setActiveLane(prev => Math.min(4, prev + 1));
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
            <OverdriveArena
              level={selectedLevel}
              beats={beats}
              survivalTime={survivalTime}
              targetTime={selectedLevel.targetSurvivalTime}
              totalScore={totalScore}
              combo={combo}
              health={health}
              currentSpeed={currentSpeed}
              activeLane={activeLane}
              onHit={handleHit}
              onChangeLane={setActiveLane}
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
                      color: '#ff6b35',
                      textShadow: '0 0 30px rgba(255, 107, 53, 0.8)',
                    }}
                  >
                    PAUSED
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
            <OverdriveResults
              level={selectedLevel}
              hits={hits}
              totalScore={totalScore}
              maxCombo={maxCombo}
              survivalTime={survivalTime}
              maxSpeed={currentSpeed}
              onRetry={handleRetry}
              onBack={handleBackToSelect}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
