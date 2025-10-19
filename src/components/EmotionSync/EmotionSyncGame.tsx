import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { soundManager } from '../../utils/soundManager';
import PhaseSelector from './PhaseSelector';
import EmotionArena from './EmotionArena';
import EmotionResults from './EmotionResults';

interface Phase {
  id: number;
  name: string;
  emotion: 'serenity' | 'flow' | 'fury' | 'transcendence';
  duration: number;
  targetHits: number;
  beatSpeed: number;
}

const phases: Phase[] = [
  {
    id: 1,
    name: 'Serenity',
    emotion: 'serenity',
    duration: 60,
    targetHits: 30,
    beatSpeed: 0.8,
  },
  {
    id: 2,
    name: 'Flow',
    emotion: 'flow',
    duration: 75,
    targetHits: 45,
    beatSpeed: 1.2,
  },
  {
    id: 3,
    name: 'Fury',
    emotion: 'fury',
    duration: 90,
    targetHits: 60,
    beatSpeed: 1.6,
  },
  {
    id: 4,
    name: 'Transcendence',
    emotion: 'transcendence',
    duration: 120,
    targetHits: 80,
    beatSpeed: 2.0,
  },
];

interface Beat {
  id: number;
  x: number;
  y: number;
  timestamp: number;
  emotionColor: string;
}

interface Hit {
  timing: 'perfect' | 'good' | 'miss';
  score: number;
  timestamp: number;
  emotion: string;
}

interface EmotionSyncGameProps {
  onBack: () => void;
}

export default function EmotionSyncGame({ onBack }: EmotionSyncGameProps) {
  const [gameState, setGameState] = useState<'select' | 'playing' | 'results'>('select');
  const [selectedPhase, setSelectedPhase] = useState<Phase | null>(null);
  const [beats, setBeats] = useState<Beat[]>([]);
  const [hits, setHits] = useState<Hit[]>([]);
  const [totalScore, setTotalScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [currentEmotion, setCurrentEmotion] = useState<'calm' | 'neutral' | 'intense'>('neutral');
  const [emotionalFootprint, setEmotionalFootprint] = useState<string[]>([]);
  const [isPaused, setIsPaused] = useState(false);
  
  const animationFrameRef = useRef<number>();
  const startTimeRef = useRef<number>();
  const lastBeatTimeRef = useRef<number>(0);
  const beatIdCounterRef = useRef(0);

  const getEmotionColor = (emotion: string) => {
    switch (emotion) {
      case 'serenity': return '#00d4ff';
      case 'flow': return '#b24bf3';
      case 'fury': return '#ff2e97';
      case 'transcendence': return '#ffd700';
      case 'calm': return '#00d4ff';
      case 'intense': return '#ff2e97';
      default: return '#b24bf3';
    }
  };

  const handleStartPhase = (phase: Phase) => {
    setSelectedPhase(phase);
    setGameState('playing');
    setBeats([]);
    setHits([]);
    setTotalScore(0);
    setCombo(0);
    setMaxCombo(0);
    setTimeRemaining(phase.duration);
    setCurrentEmotion('neutral');
    setEmotionalFootprint([]);
    setIsPaused(false);
    startTimeRef.current = performance.now();
    lastBeatTimeRef.current = 0;
    beatIdCounterRef.current = 0;
  };

  const spawnBeat = useCallback((currentTime: number, phase: Phase) => {
    const beat: Beat = {
      id: beatIdCounterRef.current++,
      x: Math.random() * 80 + 10,
      y: -5,
      timestamp: currentTime,
      emotionColor: getEmotionColor(phase.emotion),
    };
    setBeats(prev => [...prev, beat]);
  }, []);

  useEffect(() => {
    if (gameState !== 'playing' || !selectedPhase || isPaused) return;

    const animate = (currentTime: number) => {
      if (!startTimeRef.current) {
        startTimeRef.current = currentTime;
      }

      const elapsed = (currentTime - startTimeRef.current) / 1000;
      const remaining = Math.max(0, selectedPhase.duration - elapsed);
      setTimeRemaining(remaining);

      if (remaining <= 0) {
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }
        setGameState('results');
        return;
      }

      // Spawn beats
      const beatInterval = 1000 / selectedPhase.beatSpeed;
      if (currentTime - lastBeatTimeRef.current >= beatInterval) {
        spawnBeat(currentTime, selectedPhase);
        lastBeatTimeRef.current = currentTime;
      }

      // Update beat positions
      setBeats(prev => {
        return prev
          .map(beat => {
            const beatElapsed = (currentTime - beat.timestamp) / 1000;
            const newY = beat.y + selectedPhase.beatSpeed * beatElapsed * 12;
            return { ...beat, y: newY };
          })
          .filter(beat => beat.y < 110);
      });

      // Update emotion based on combo
      if (combo > 10) {
        setCurrentEmotion('intense');
      } else if (combo > 5) {
        setCurrentEmotion('neutral');
      } else {
        setCurrentEmotion('calm');
      }

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [gameState, selectedPhase, isPaused, combo, spawnBeat]);

  const handleHit = useCallback((beatId: number) => {
    if (!selectedPhase || gameState !== 'playing' || isPaused) return;

    const beat = beats.find(b => b.id === beatId);
    if (!beat) return;

    const inHitZone = beat.y >= 80 && beat.y <= 100;
    let timing: 'perfect' | 'good' | 'miss';
    let score: number;
    let newCombo = combo;

    if (inHitZone) {
      const distance = Math.abs(beat.y - 90);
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

    const comboMultiplier = 1 + (newCombo * 0.1);
    const finalScore = Math.floor(score * comboMultiplier);

    const hit: Hit = {
      timing,
      score: finalScore,
      timestamp: performance.now(),
      emotion: currentEmotion,
    };

    setHits(prev => [...prev, hit]);
    setTotalScore(prev => prev + finalScore);
    setCombo(newCombo);
    setMaxCombo(prev => Math.max(prev, newCombo));
    setEmotionalFootprint(prev => [...prev, currentEmotion]);
    setBeats(prev => prev.filter(b => b.id !== beatId));
  }, [selectedPhase, gameState, beats, combo, currentEmotion, isPaused]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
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

  const handleBackToSelect = () => {
    setGameState('select');
    setSelectedPhase(null);
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
  };

  const handleRetry = () => {
    if (selectedPhase) {
      handleStartPhase(selectedPhase);
    }
  };

  return (
    <div className="relative w-full h-full">
      <AnimatePresence mode="wait">
        {gameState === 'select' && (
          <motion.div
            key="phase-select"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
          >
            <PhaseSelector
              phases={phases}
              onSelectPhase={handleStartPhase}
              onBack={onBack}
            />
          </motion.div>
        )}

        {gameState === 'playing' && selectedPhase && (
          <motion.div
            key="playing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
          >
            <EmotionArena
              phase={selectedPhase}
              beats={beats}
              timeRemaining={timeRemaining}
              totalScore={totalScore}
              combo={combo}
              currentEmotion={currentEmotion}
              onHit={handleHit}
              onExit={handleBackToSelect}
              isPaused={isPaused}
              recentHit={hits[hits.length - 1]}
            />

            {isPaused && (
              <motion.div
                className="absolute inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <div className="text-center">
                  <h2 className="font-orbitron font-black text-6xl mb-8 text-purple-400">
                    PAUSED
                  </h2>
                  <p className="font-rajdhani text-2xl text-gray-400 mb-8">
                    Press ESC to resume
                  </p>
                  <button
                    onClick={handleBackToSelect}
                    className="px-8 py-4 font-orbitron font-bold text-lg border-2 border-red-500 text-red-500 hover:bg-red-500 hover:text-black transition-all"
                  >
                    QUIT TO MENU
                  </button>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}

        {gameState === 'results' && selectedPhase && (
          <motion.div
            key="results"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
          >
            <EmotionResults
              phase={selectedPhase}
              hits={hits}
              totalScore={totalScore}
              maxCombo={maxCombo}
              emotionalFootprint={emotionalFootprint}
              onRetry={handleRetry}
              onBack={handleBackToSelect}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
