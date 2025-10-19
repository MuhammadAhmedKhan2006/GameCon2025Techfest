import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { soundManager } from '../../utils/soundManager';

interface Level {
  id: number;
  name: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'master';
  duration: number;
  beatSpeed: number;
  targetAccuracy: number;
}

const levels: Level[] = [
  { id: 1, name: 'Calm Beginner', difficulty: 'beginner', duration: 60, beatSpeed: 0.5, targetAccuracy: 70 },
  { id: 2, name: 'Focused Mind', difficulty: 'intermediate', duration: 75, beatSpeed: 0.7, targetAccuracy: 75 },
  { id: 3, name: 'Deep Concentration', difficulty: 'advanced', duration: 90, beatSpeed: 0.9, targetAccuracy: 80 },
  { id: 4, name: 'Zen Master', difficulty: 'master', duration: 120, beatSpeed: 1.1, targetAccuracy: 85 },
];

interface Beat {
  id: number;
  x: number;
  y: number;
  timestamp: number;
}

interface Hit {
  timing: 'perfect' | 'good' | 'miss';
  score: number;
  timestamp: number;
  timingMs: number; // milliseconds off from perfect
}

interface FocusTrainingGameProps {
  onBack: () => void;
}

export default function FocusTrainingGame({ onBack }: FocusTrainingGameProps) {
  const [gameState, setGameState] = useState<'select' | 'playing' | 'results'>('select');
  const [selectedLevel, setSelectedLevel] = useState<Level | null>(null);
  const [beats, setBeats] = useState<Beat[]>([]);
  const [hits, setHits] = useState<Hit[]>([]);
  const [totalScore, setTotalScore] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  
  const animationFrameRef = useRef<number>();
  const startTimeRef = useRef<number>();
  const lastBeatTimeRef = useRef<number>(0);
  const beatIdCounterRef = useRef(0);

  const handleStartLevel = (level: Level) => {
    setSelectedLevel(level);
    setGameState('playing');
    setBeats([]);
    setHits([]);
    setTotalScore(0);
    setTimeRemaining(level.duration);
    setIsPaused(false);
    startTimeRef.current = performance.now();
    lastBeatTimeRef.current = 0;
    beatIdCounterRef.current = 0;
  };

  const spawnBeat = useCallback((currentTime: number) => {
    const beat: Beat = {
      id: beatIdCounterRef.current++,
      x: Math.random() * 70 + 15,
      y: -5,
      timestamp: currentTime,
    };
    setBeats(prev => [...prev, beat]);
  }, []);

  useEffect(() => {
    if (gameState !== 'playing' || !selectedLevel || isPaused) return;

    const animate = (currentTime: number) => {
      if (!startTimeRef.current) {
        startTimeRef.current = currentTime;
      }

      const elapsed = (currentTime - startTimeRef.current) / 1000;
      const remaining = Math.max(0, selectedLevel.duration - elapsed);
      setTimeRemaining(remaining);

      if (remaining <= 0) {
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }
        setGameState('results');
        return;
      }

      const beatInterval = 1000 / selectedLevel.beatSpeed;
      if (currentTime - lastBeatTimeRef.current >= beatInterval) {
        spawnBeat(currentTime);
        lastBeatTimeRef.current = currentTime;
      }

      setBeats(prev => {
        return prev
          .map(beat => {
            const beatElapsed = (currentTime - beat.timestamp) / 1000;
            const newY = beat.y + selectedLevel.beatSpeed * beatElapsed * 8;
            return { ...beat, y: newY };
          })
          .filter(beat => beat.y < 110);
      });

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [gameState, selectedLevel, isPaused, spawnBeat]);

  const handleHit = useCallback((beatId: number) => {
    if (!selectedLevel || gameState !== 'playing' || isPaused) return;

    const beat = beats.find(b => b.id === beatId);
    if (!beat) return;

    const inHitZone = beat.y >= 80 && beat.y <= 100;
    let timing: 'perfect' | 'good' | 'miss';
    let score: number;
    const distance = Math.abs(beat.y - 90);
    const timingMs = distance * 10; // Approximate timing in ms

    if (inHitZone) {
      if (distance <= 3) {
        timing = 'perfect';
        score = 100;
        soundManager.playSuccess();
      } else if (distance <= 7) {
        timing = 'good';
        score = 50;
        soundManager.playHit();
      } else {
        timing = 'miss';
        score = 0;
        soundManager.playMiss();
      }
    } else {
      timing = 'miss';
      score = 0;
      soundManager.playMiss();
    }

    const hit: Hit = {
      timing,
      score,
      timestamp: performance.now(),
      timingMs,
    };

    setHits(prev => [...prev, hit]);
    setTotalScore(prev => prev + score);
    setBeats(prev => prev.filter(b => b.id !== beatId));
  }, [selectedLevel, gameState, beats, isPaused]);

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
    setSelectedLevel(null);
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
  };

  const handleRetry = () => {
    if (selectedLevel) {
      handleStartLevel(selectedLevel);
    }
  };

  const perfectHits = hits.filter(h => h.timing === 'perfect').length;
  const goodHits = hits.filter(h => h.timing === 'good').length;
  const totalHits = hits.length;
  const accuracy = totalHits > 0 ? Math.round((perfectHits + goodHits) / totalHits * 100) : 0;
  const avgTimingMs = hits.length > 0 ? Math.round(hits.reduce((sum, h) => sum + h.timingMs, 0) / hits.length) : 0;

  return (
    <div className="relative w-full h-full">
      <AnimatePresence mode="wait">
        {gameState === 'select' && (
          <motion.div key="select" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full h-full flex flex-col items-center justify-center px-4 py-8">
            <motion.button onClick={() => { soundManager.playClick(); onBack(); }} className="absolute top-8 left-8 px-6 py-3 font-orbitron font-bold text-sm border-2 border-purple-500 text-purple-500 hover:bg-purple-500 hover:text-black transition-all z-20" whileHover={{ scale: 1.05 }}>
              ← BACK
            </motion.button>

            <motion.div className="text-center mb-16">
              <div className="text-6xl mb-4">🧠</div>
              <h1 className="font-orbitron font-black text-5xl md:text-6xl mb-3" style={{ background: 'linear-gradient(90deg, #a855f7 0%, #c084fc 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                FOCUS TRAINING
              </h1>
              <p className="font-rajdhani text-xl text-gray-400">Improve Timing & Concentration</p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl w-full px-4">
              {levels.map((level, index) => (
                <motion.button key={level.id} onClick={() => { soundManager.playActivate(); handleStartLevel(level); }}
                  className="group relative p-6" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.15 }} whileHover={{ scale: 1.05, y: -10 }}>
                  <div className="absolute inset-0 glass-effect" style={{ borderColor: '#a855f7', boxShadow: '0 0 30px rgba(168, 85, 247, 0.6)' }} />
                  <div className="relative z-10 text-center">
                    <h3 className="font-orbitron font-bold text-2xl mb-3 text-purple-400">{level.name}</h3>
                    <p className="text-gray-400 text-sm">{level.duration}s • {level.targetAccuracy}% target</p>
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {gameState === 'playing' && selectedLevel && (
          <motion.div key="playing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full h-full">
            <div className="relative w-full h-full overflow-hidden">
              {/* Brain Wave Visualization Background */}
              <motion.div className="absolute inset-0" style={{ background: 'radial-gradient(circle at 50% 50%, rgba(138, 43, 226, 0.2) 0%, rgba(0, 0, 50, 1) 100%)' }} />
              
              {/* Animated Brain Waves - Horizontal waves across screen */}
              {[...Array(8)].map((_, i) => (
                <motion.div key={`wave-${i}`} className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-purple-400 to-transparent opacity-40"
                  style={{ top: `${15 + i * 10}%` }}
                  animate={{ 
                    x: ['-100%', '100%'],
                    opacity: [0, 0.6, 0]
                  }}
                  transition={{ 
                    duration: 3 + i * 0.3, 
                    repeat: Infinity,
                    delay: i * 0.2,
                    ease: 'linear'
                  }} />
              ))}
              
              {/* Floating Neurons - Small particles */}
              {[...Array(20)].map((_, i) => (
                <motion.div key={`neuron-${i}`} className="absolute w-2 h-2 rounded-full bg-purple-400 opacity-60"
                  style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%` }}
                  animate={{ 
                    y: [0, -30, 0],
                    opacity: [0.3, 0.8, 0.3],
                    scale: [1, 1.5, 1]
                  }}
                  transition={{ 
                    duration: 2 + Math.random() * 2, 
                    repeat: Infinity,
                    delay: Math.random() * 2
                  }} />
              ))}
              
              {/* Central Brain Pulse */}
              <motion.div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full border-4 border-purple-500 opacity-20"
                animate={{ 
                  scale: [1, 1.5, 1],
                  opacity: [0.1, 0.3, 0.1]
                }}
                transition={{ duration: 2, repeat: Infinity }} />
              
              {/* Focus Meter - Visual representation of accuracy */}
              <div className="absolute left-8 top-1/2 transform -translate-y-1/2 w-4 h-64 bg-black bg-opacity-50 rounded-full overflow-hidden border-2 border-purple-500">
                <motion.div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-purple-600 via-purple-400 to-purple-200"
                  style={{ height: `${accuracy}%` }}
                  animate={{ opacity: [0.7, 1, 0.7] }}
                  transition={{ duration: 1, repeat: Infinity }} />
              </div>
              
              <div className="absolute top-8 left-0 right-0 z-20 px-8 flex justify-between">
                <div>
                  <h2 className="font-orbitron font-bold text-2xl text-purple-400">{selectedLevel.name}</h2>
                  <p className="text-gray-400">{Math.ceil(timeRemaining)}s</p>
                </div>
                <div className="text-center">
                  <div className="font-orbitron font-black text-5xl text-purple-400">{totalScore}</div>
                  <p className="text-gray-400 text-sm">Accuracy: {accuracy}%</p>
                </div>
                <button onClick={handleBackToSelect} className="px-4 py-2 font-orbitron border-2 border-purple-500 text-purple-500 hover:bg-purple-500 hover:text-black">EXIT</button>
              </div>

              <div className="absolute inset-0 flex items-center justify-center">
                {beats.map(beat => (
                  <motion.button key={beat.id} onClick={() => handleHit(beat.id)} className="absolute"
                    style={{ left: `${beat.x}%`, top: `${beat.y}%` }}
                    whileHover={{ scale: 1.2 }}>
                    {/* Synapse/Neuron style beat */}
                    <div className="relative w-12 h-12">
                      <motion.div className="absolute inset-0 rounded-full" style={{ background: 'radial-gradient(circle, #a855f7 0%, #7c3aed 100%)', boxShadow: '0 0 20px #a855f7' }} />
                      {/* Connecting dendrites */}
                      {[...Array(6)].map((_, i) => (
                        <motion.div key={i} className="absolute w-0.5 bg-purple-400 origin-center" 
                          style={{ 
                            left: '50%', 
                            top: '50%', 
                            height: '20px',
                            transform: `rotate(${i * 60}deg) translateY(-50%)`,
                            opacity: 0.6
                          }}
                          animate={{ height: ['15px', '25px', '15px'] }}
                          transition={{ duration: 1, repeat: Infinity, delay: i * 0.1 }} />
                      ))}
                      <motion.div className="absolute inset-0 rounded-full border-2 border-purple-300" animate={{ scale: [1, 1.8, 1], opacity: [0.8, 0, 0.8] }} transition={{ duration: 1.5, repeat: Infinity }} />
                    </div>
                  </motion.button>
                ))}
              </div>

              <div className="absolute bottom-20 left-0 right-0 h-20 border-t-4 border-b-4 opacity-40" style={{ borderColor: '#a855f7' }} />

              <AnimatePresence>
                {hits[hits.length - 1] && (
                  <motion.div className="absolute top-1/3 left-1/2 transform -translate-x-1/2 z-30 text-center" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1, y: -50 }} exit={{ opacity: 0 }}>
                    <div className="font-orbitron font-black text-5xl" style={{ color: hits[hits.length - 1].timing === 'perfect' ? '#c084fc' : '#a855f7' }}>
                      {hits[hits.length - 1].timing.toUpperCase()}!
                    </div>
                    <div className="font-rajdhani text-2xl text-gray-400 mt-2">±{hits[hits.length - 1].timingMs}ms</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {isPaused && (
              <motion.div className="absolute inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="text-center">
                  <h2 className="font-orbitron font-black text-6xl mb-8 text-purple-400">PAUSED</h2>
                  <p className="font-rajdhani text-2xl text-gray-400 mb-8">Press ESC to resume</p>
                  <button onClick={handleBackToSelect} className="px-8 py-4 font-orbitron font-bold border-2 border-red-500 text-red-500 hover:bg-red-500 hover:text-black">QUIT</button>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}

        {gameState === 'results' && selectedLevel && (
          <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full h-full flex items-center justify-center px-4 py-8">
            <div className="max-w-4xl w-full">
              <motion.div className="text-center mb-8">
                <div className="text-8xl mb-4">🧠✨</div>
                <h1 className="font-orbitron font-black text-6xl mb-4 text-purple-400">
                  {accuracy >= selectedLevel.targetAccuracy ? 'FOCUSED' : 'KEEP TRAINING'}
                </h1>
                <p className="font-rajdhani text-2xl text-gray-400">{selectedLevel.name}</p>
              </motion.div>

              <div className="glass-effect p-8 mb-6" style={{ borderColor: '#a855f7' }}>
                <div className="text-center mb-6">
                  <p className="text-gray-400 mb-2">Final Score</p>
                  <div className="font-orbitron font-black text-7xl text-purple-400">{totalScore}</div>
                  <p className="text-gray-400 mt-2">Accuracy: {accuracy}%</p>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-black bg-opacity-50 rounded-lg">
                    <p className="text-gray-400 text-sm">Perfect</p>
                    <p className="font-orbitron font-bold text-2xl text-purple-400">{perfectHits}</p>
                  </div>
                  <div className="text-center p-4 bg-black bg-opacity-50 rounded-lg">
                    <p className="text-gray-400 text-sm">Good</p>
                    <p className="font-orbitron font-bold text-2xl text-blue-400">{goodHits}</p>
                  </div>
                  <div className="text-center p-4 bg-black bg-opacity-50 rounded-lg">
                    <p className="text-gray-400 text-sm">Avg Timing</p>
                    <p className="font-orbitron font-bold text-2xl text-yellow-400">±{avgTimingMs}ms</p>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-purple-900 bg-opacity-20 rounded-lg">
                  <h3 className="font-orbitron font-bold text-lg text-purple-400 mb-2">🧠 Neural Analysis</h3>
                  <p className="font-rajdhani text-gray-300">
                    {accuracy >= 90 ? "Exceptional focus! Your timing is precise and consistent." :
                     accuracy >= 75 ? "Good concentration. Practice will improve your consistency." :
                     accuracy >= 60 ? "Decent effort. Focus on hitting the center of the zone." :
                     "Keep practicing! Relaxation and focus will improve your timing."}
                  </p>
                </div>
              </div>

              <div className="flex gap-4 justify-center">
                <button onClick={() => { soundManager.playActivate(); handleRetry(); }} className="px-8 py-4 font-orbitron font-bold border-2 border-purple-500 text-purple-500 hover:bg-purple-500 hover:text-black">RETRY</button>
                <button onClick={() => { soundManager.playClick(); handleBackToSelect(); }} className="px-8 py-4 font-orbitron font-bold border-2 border-purple-500 text-purple-500 hover:bg-purple-500 hover:text-black">BACK</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
