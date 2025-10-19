import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { soundManager } from '../../utils/soundManager';

interface Level {
  id: number;
  name: string;
  difficulty: 'adaptive' | 'chaotic' | 'quantum' | 'singularity';
  duration: number;
  shiftFrequency: number; // seconds between speed shifts
  minSpeed: number;
  maxSpeed: number;
}

const levels: Level[] = [
  { id: 1, name: 'Adaptive Flow', difficulty: 'adaptive', duration: 60, shiftFrequency: 5, minSpeed: 0.5, maxSpeed: 2 },
  { id: 2, name: 'Chaotic Rhythm', difficulty: 'chaotic', duration: 75, shiftFrequency: 4, minSpeed: 0.4, maxSpeed: 2.5 },
  { id: 3, name: 'Quantum Flux', difficulty: 'quantum', duration: 90, shiftFrequency: 3, minSpeed: 0.3, maxSpeed: 3 },
  { id: 4, name: 'Singularity', difficulty: 'singularity', duration: 120, shiftFrequency: 2, minSpeed: 0.2, maxSpeed: 3.5 },
];

interface Beat {
  id: number;
  x: number;
  y: number;
  timestamp: number;
  speed: number;
}

interface QuantumPulseGameProps {
  onBack: () => void;
}

export default function QuantumPulseGame({ onBack }: QuantumPulseGameProps) {
  const [gameState, setGameState] = useState<'select' | 'playing' | 'results'>('select');
  const [selectedLevel, setSelectedLevel] = useState<Level | null>(null);
  const [beats, setBeats] = useState<Beat[]>([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [currentSpeed, setCurrentSpeed] = useState(1);
  const [speedPhase, setSpeedPhase] = useState<'slow' | 'normal' | 'fast' | 'ultra'>('normal');
  const [isPaused, setIsPaused] = useState(false);
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  
  const animationFrameRef = useRef<number>();
  const startTimeRef = useRef<number>();
  const lastBeatTimeRef = useRef<number>(0);
  const lastShiftTimeRef = useRef<number>(0);
  const beatIdCounterRef = useRef(0);

  const handleStartLevel = (level: Level) => {
    setSelectedLevel(level);
    setGameState('playing');
    setBeats([]);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setHits(0);
    setMisses(0);
    setTimeRemaining(level.duration);
    setCurrentSpeed(1);
    setSpeedPhase('normal');
    setIsPaused(false);
    startTimeRef.current = performance.now();
    lastBeatTimeRef.current = 0;
    lastShiftTimeRef.current = 0;
    beatIdCounterRef.current = 0;
  };

  const getRandomSpeed = useCallback((level: Level) => {
    const random = Math.random();
    if (random < 0.2) {
      setSpeedPhase('slow');
      return level.minSpeed;
    } else if (random < 0.5) {
      setSpeedPhase('normal');
      return (level.minSpeed + level.maxSpeed) / 2;
    } else if (random < 0.8) {
      setSpeedPhase('fast');
      return level.maxSpeed * 0.8;
    } else {
      setSpeedPhase('ultra');
      return level.maxSpeed;
    }
  }, []);

  const spawnBeat = useCallback((currentTime: number, speed: number) => {
    const beat: Beat = {
      id: beatIdCounterRef.current++,
      x: Math.random() * 70 + 15,
      y: -5,
      timestamp: currentTime,
      speed,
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

      // Speed shift logic
      if (elapsed - lastShiftTimeRef.current >= selectedLevel.shiftFrequency) {
        const newSpeed = getRandomSpeed(selectedLevel);
        setCurrentSpeed(newSpeed);
        lastShiftTimeRef.current = elapsed;
      }

      // Spawn beats
      const beatInterval = 800 / currentSpeed;
      if (currentTime - lastBeatTimeRef.current >= beatInterval) {
        spawnBeat(currentTime, currentSpeed);
        lastBeatTimeRef.current = currentTime;
      }

      // Update beat positions
      setBeats(prev => {
        return prev
          .map(beat => {
            const beatElapsed = (currentTime - beat.timestamp) / 1000;
            const newY = -5 + beat.speed * beatElapsed * 15;
            return { ...beat, y: newY };
          })
          .filter(beat => {
            if (beat.y > 110) {
              setMisses(prev => prev + 1);
              setCombo(0);
              return false;
            }
            return beat.y < 110;
          });
      });

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [gameState, selectedLevel, isPaused, currentSpeed, spawnBeat, getRandomSpeed]);

  const handleHit = useCallback((beatId: number) => {
    if (!selectedLevel || gameState !== 'playing' || isPaused) return;

    const beat = beats.find(b => b.id === beatId);
    if (!beat) return;

    const inHitZone = beat.y >= 80 && beat.y <= 100;
    
    if (inHitZone) {
      const distance = Math.abs(beat.y - 90);
      const baseScore = distance <= 5 ? 100 : 50;
      const finalScore = Math.floor(baseScore * (1 + combo * 0.1));
      
      setScore(prev => prev + finalScore);
      setCombo(prev => prev + 1);
      setMaxCombo(prev => Math.max(prev, combo + 1));
      setHits(prev => prev + 1);
      soundManager.playSuccess();
    } else {
      setCombo(0);
      setMisses(prev => prev + 1);
      soundManager.playMiss();
    }

    setBeats(prev => prev.filter(b => b.id !== beatId));
  }, [selectedLevel, gameState, beats, combo, isPaused]);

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

  const accuracy = hits + misses > 0 ? Math.round((hits / (hits + misses)) * 100) : 0;

  // Speed phase colors
  const getSpeedColor = () => {
    switch (speedPhase) {
      case 'slow': return '#00ffff';
      case 'normal': return '#00ff88';
      case 'fast': return '#ffaa00';
      case 'ultra': return '#ff0066';
      default: return '#00ff88';
    }
  };

  return (
    <div className="relative w-full h-full">
      <AnimatePresence mode="wait">
        {gameState === 'select' && (
          <motion.div key="select" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full h-full flex flex-col items-center justify-center px-4 py-8">
            <motion.button onClick={() => { soundManager.playClick(); onBack(); }} className="absolute top-8 left-8 px-6 py-3 font-orbitron font-bold text-sm border-2 border-cyan-500 text-cyan-500 hover:bg-cyan-500 hover:text-black transition-all z-20" whileHover={{ scale: 1.05 }}>
              ← BACK
            </motion.button>

            <motion.div className="text-center mb-16">
              <div className="text-6xl mb-4">⚡</div>
              <h1 className="font-orbitron font-black text-5xl md:text-6xl mb-3" style={{ background: 'linear-gradient(90deg, #00ffff 0%, #ff0066 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                QUANTUM PULSE
              </h1>
              <p className="font-rajdhani text-xl text-gray-400">Adapt Faster Than Time</p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl w-full px-4">
              {levels.map((level, index) => (
                <motion.button key={level.id} onClick={() => { soundManager.playActivate(); handleStartLevel(level); }}
                  className="group relative p-6" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.15 }} whileHover={{ scale: 1.05, y: -10 }}>
                  <div className="absolute inset-0 glass-effect" style={{ borderColor: '#00ffff', boxShadow: '0 0 30px rgba(0, 255, 255, 0.6)' }} />
                  <div className="relative z-10 text-center">
                    <h3 className="font-orbitron font-bold text-2xl mb-3 text-cyan-400">{level.name}</h3>
                    <p className="text-gray-400 text-sm">{level.duration}s • Shift every {level.shiftFrequency}s</p>
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {gameState === 'playing' && selectedLevel && (
          <motion.div key="playing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full h-full">
            <div className="relative w-full h-full overflow-hidden">
              {/* Warping Background */}
              <motion.div className="absolute inset-0" 
                style={{ background: `radial-gradient(circle, ${getSpeedColor()}20 0%, rgba(0, 0, 0, 1) 100%)` }}
                animate={{ 
                  scale: speedPhase === 'ultra' ? [1, 1.2, 1] : speedPhase === 'slow' ? [1, 0.9, 1] : 1,
                  opacity: [0.3, 0.6, 0.3]
                }}
                transition={{ duration: 0.5 }} />
              
              {/* Distortion Waves */}
              {[...Array(5)].map((_, i) => (
                <motion.div key={`distort-${i}`} className="absolute left-0 right-0 h-1 opacity-30"
                  style={{ 
                    top: `${20 + i * 15}%`,
                    background: `linear-gradient(90deg, transparent, ${getSpeedColor()}, transparent)`
                  }}
                  animate={{ 
                    x: ['-100%', '200%'],
                    scaleX: [1, 2, 1]
                  }}
                  transition={{ 
                    duration: speedPhase === 'ultra' ? 0.5 : speedPhase === 'slow' ? 3 : 1.5,
                    repeat: Infinity,
                    delay: i * 0.1
                  }} />
              ))}
              
              {/* Quantum Particles */}
              {[...Array(15)].map((_, i) => (
                <motion.div key={`particle-${i}`} className="absolute w-1 h-1 rounded-full"
                  style={{ 
                    left: `${Math.random() * 100}%`, 
                    top: `${Math.random() * 100}%`,
                    background: getSpeedColor()
                  }}
                  animate={{ 
                    scale: [0, 2, 0],
                    opacity: [0, 1, 0]
                  }}
                  transition={{ 
                    duration: speedPhase === 'ultra' ? 0.3 : speedPhase === 'slow' ? 2 : 1,
                    repeat: Infinity,
                    delay: Math.random()
                  }} />
              ))}
              
              <div className="absolute top-8 left-0 right-0 z-20 px-8 flex justify-between">
                <div>
                  <h2 className="font-orbitron font-bold text-2xl" style={{ color: getSpeedColor() }}>{selectedLevel.name}</h2>
                  <p className="text-gray-400">{Math.ceil(timeRemaining)}s</p>
                </div>
                <div className="text-center">
                  <div className="font-orbitron font-black text-5xl" style={{ color: getSpeedColor() }}>{score}</div>
                  <motion.div className="text-yellow-400 font-bold" animate={{ scale: combo > 0 ? [1, 1.2, 1] : 1 }}>
                    {combo}x COMBO
                  </motion.div>
                </div>
                <button onClick={handleBackToSelect} className="px-4 py-2 font-orbitron border-2 border-cyan-500 text-cyan-500 hover:bg-cyan-500 hover:text-black">EXIT</button>
              </div>

              {/* Speed Indicator */}
              <motion.div className="absolute top-32 left-1/2 transform -translate-x-1/2 z-30 px-8 py-4 rounded-lg font-orbitron font-bold text-2xl"
                style={{ 
                  background: `rgba(0, 0, 0, 0.7)`,
                  border: `3px solid ${getSpeedColor()}`,
                  color: getSpeedColor(),
                  boxShadow: `0 0 30px ${getSpeedColor()}`
                }}
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 0.3 }}>
                {speedPhase === 'slow' && '🐌 SLOW MOTION'}
                {speedPhase === 'normal' && '⚡ NORMAL'}
                {speedPhase === 'fast' && '🚀 FAST'}
                {speedPhase === 'ultra' && '💫 ULTRA SPEED'}
              </motion.div>

              <div className="absolute inset-0 flex items-center justify-center">
                {beats.map(beat => (
                  <motion.button key={beat.id} onClick={() => handleHit(beat.id)} className="absolute w-16 h-16 rounded-full"
                    style={{ 
                      left: `${beat.x}%`, 
                      top: `${beat.y}%`,
                      background: `radial-gradient(circle, ${getSpeedColor()} 0%, ${getSpeedColor()}80 100%)`,
                      boxShadow: `0 0 30px ${getSpeedColor()}`
                    }}
                    animate={{ rotate: 360 }}
                    transition={{ duration: speedPhase === 'ultra' ? 0.5 : speedPhase === 'slow' ? 3 : 1.5, repeat: Infinity, ease: 'linear' }}
                    whileHover={{ scale: 1.2 }}>
                    <motion.div className="absolute inset-0 rounded-full border-2" 
                      style={{ borderColor: getSpeedColor() }}
                      animate={{ scale: [1, 1.5, 1], opacity: [1, 0, 1] }} 
                      transition={{ duration: 1, repeat: Infinity }} />
                  </motion.button>
                ))}
              </div>

              <div className="absolute bottom-20 left-0 right-0 h-20 border-t-4 border-b-4 opacity-40" style={{ borderColor: getSpeedColor() }} />
            </div>

            {isPaused && (
              <motion.div className="absolute inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="text-center">
                  <h2 className="font-orbitron font-black text-6xl mb-8 text-cyan-400">PAUSED</h2>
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
                <div className="text-8xl mb-4">⚡✨</div>
                <h1 className="font-orbitron font-black text-6xl mb-4 text-cyan-400">TIME MASTERED!</h1>
                <p className="font-rajdhani text-2xl text-gray-400">{selectedLevel.name}</p>
              </motion.div>

              <div className="glass-effect p-8 mb-6" style={{ borderColor: '#00ffff' }}>
                <div className="text-center mb-6">
                  <p className="text-gray-400 mb-2">Final Score</p>
                  <div className="font-orbitron font-black text-7xl text-cyan-400">{score}</div>
                  <p className="text-gray-400 mt-2">Accuracy: {accuracy}%</p>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-black bg-opacity-50 rounded-lg">
                    <p className="text-gray-400 text-sm">Hits</p>
                    <p className="font-orbitron font-bold text-2xl text-green-400">{hits}</p>
                  </div>
                  <div className="text-center p-4 bg-black bg-opacity-50 rounded-lg">
                    <p className="text-gray-400 text-sm">Max Combo</p>
                    <p className="font-orbitron font-bold text-2xl text-yellow-400">{maxCombo}x</p>
                  </div>
                  <div className="text-center p-4 bg-black bg-opacity-50 rounded-lg">
                    <p className="text-gray-400 text-sm">Misses</p>
                    <p className="font-orbitron font-bold text-2xl text-red-400">{misses}</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 justify-center">
                <button onClick={() => { soundManager.playActivate(); handleRetry(); }} className="px-8 py-4 font-orbitron font-bold border-2 border-cyan-500 text-cyan-500 hover:bg-cyan-500 hover:text-black">RETRY</button>
                <button onClick={() => { soundManager.playClick(); handleBackToSelect(); }} className="px-8 py-4 font-orbitron font-bold border-2 border-purple-500 text-purple-500 hover:bg-purple-500 hover:text-black">BACK</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
