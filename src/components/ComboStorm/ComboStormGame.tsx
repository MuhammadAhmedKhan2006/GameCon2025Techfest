import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { soundManager } from '../../utils/soundManager';

interface Level {
  id: number;
  name: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'extreme';
  duration: number;
  beatSpeed: number;
  powerUpFrequency: number;
}

const levels: Level[] = [
  { id: 1, name: 'Storm Starter', difficulty: 'easy', duration: 60, beatSpeed: 0.6, powerUpFrequency: 15 },
  { id: 2, name: 'Combo Rush', difficulty: 'medium', duration: 75, beatSpeed: 0.8, powerUpFrequency: 12 },
  { id: 3, name: 'Neon Frenzy', difficulty: 'hard', duration: 90, beatSpeed: 1.0, powerUpFrequency: 10 },
  { id: 4, name: 'Ultimate Storm', difficulty: 'extreme', duration: 120, beatSpeed: 1.2, powerUpFrequency: 8 },
];

interface Beat {
  id: number;
  x: number;
  y: number;
  timestamp: number;
}

interface PowerUp {
  id: number;
  type: 'freeze' | 'neon' | 'double';
  x: number;
  y: number;
  timestamp: number;
}

interface Hit {
  timing: 'perfect' | 'good' | 'miss';
  score: number;
  timestamp: number;
}

interface ComboStormGameProps {
  onBack: () => void;
}

export default function ComboStormGame({ onBack }: ComboStormGameProps) {
  const [gameState, setGameState] = useState<'select' | 'playing' | 'results'>('select');
  const [selectedLevel, setSelectedLevel] = useState<Level | null>(null);
  const [beats, setBeats] = useState<Beat[]>([]);
  const [powerUps, setPowerUps] = useState<PowerUp[]>([]);
  const [hits, setHits] = useState<Hit[]>([]);
  const [totalScore, setTotalScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [comboMultiplier, setComboMultiplier] = useState(1);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [activePowerUp, setActivePowerUp] = useState<string | null>(null);
  const [powerUpTimeLeft, setPowerUpTimeLeft] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  
  const animationFrameRef = useRef<number>();
  const startTimeRef = useRef<number>();
  const lastBeatTimeRef = useRef<number>(0);
  const lastPowerUpTimeRef = useRef<number>(0);
  const beatIdCounterRef = useRef(0);
  const powerUpIdCounterRef = useRef(0);

  const handleStartLevel = (level: Level) => {
    setSelectedLevel(level);
    setGameState('playing');
    setBeats([]);
    setPowerUps([]);
    setHits([]);
    setTotalScore(0);
    setCombo(0);
    setMaxCombo(0);
    setComboMultiplier(1);
    setTimeRemaining(level.duration);
    setActivePowerUp(null);
    setPowerUpTimeLeft(0);
    setIsPaused(false);
    startTimeRef.current = performance.now();
    lastBeatTimeRef.current = 0;
    lastPowerUpTimeRef.current = 0;
    beatIdCounterRef.current = 0;
    powerUpIdCounterRef.current = 0;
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

  const spawnPowerUp = useCallback((currentTime: number) => {
    const types: ('freeze' | 'neon' | 'double')[] = ['freeze', 'neon', 'double'];
    const powerUp: PowerUp = {
      id: powerUpIdCounterRef.current++,
      type: types[Math.floor(Math.random() * types.length)],
      x: Math.random() * 70 + 15,
      y: -5,
      timestamp: currentTime,
    };
    setPowerUps(prev => [...prev, powerUp]);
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

      // Spawn beats
      const beatInterval = activePowerUp === 'freeze' ? 2000 : 1000 / selectedLevel.beatSpeed;
      if (currentTime - lastBeatTimeRef.current >= beatInterval) {
        spawnBeat(currentTime);
        lastBeatTimeRef.current = currentTime;
      }

      // Spawn power-ups
      if (elapsed - lastPowerUpTimeRef.current >= selectedLevel.powerUpFrequency) {
        spawnPowerUp(currentTime);
        lastPowerUpTimeRef.current = elapsed;
      }

      // Update beat positions
      setBeats(prev => {
        return prev
          .map(beat => {
            const beatElapsed = (currentTime - beat.timestamp) / 1000;
            const speed = activePowerUp === 'freeze' ? 0.3 : selectedLevel.beatSpeed;
            const newY = beat.y + speed * beatElapsed * 8;
            return { ...beat, y: newY };
          })
          .filter(beat => beat.y < 110);
      });

      // Update power-up positions
      setPowerUps(prev => {
        return prev
          .map(powerUp => {
            const powerUpElapsed = (currentTime - powerUp.timestamp) / 1000;
            const newY = powerUp.y + 0.5 * powerUpElapsed * 8;
            return { ...powerUp, y: newY };
          })
          .filter(powerUp => powerUp.y < 110);
      });

      // Update power-up timer
      if (activePowerUp && powerUpTimeLeft > 0) {
        setPowerUpTimeLeft(prev => Math.max(0, prev - 0.016));
        if (powerUpTimeLeft <= 0) {
          setActivePowerUp(null);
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
  }, [gameState, selectedLevel, isPaused, activePowerUp, powerUpTimeLeft, spawnBeat, spawnPowerUp]);

  const handleHit = useCallback((beatId: number) => {
    if (!selectedLevel || gameState !== 'playing' || isPaused) return;

    const beat = beats.find(b => b.id === beatId);
    if (!beat) return;

    const inHitZone = beat.y >= 80 && beat.y <= 100;
    let timing: 'perfect' | 'good' | 'miss';
    let score: number;
    let newCombo = combo;
    let newMultiplier = comboMultiplier;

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

      // Update multiplier based on combo
      if (newCombo >= 50) newMultiplier = 5;
      else if (newCombo >= 30) newMultiplier = 4;
      else if (newCombo >= 20) newMultiplier = 3;
      else if (newCombo >= 10) newMultiplier = 2;
      else newMultiplier = 1;

    } else {
      timing = 'miss';
      score = 0;
      newCombo = 0;
      newMultiplier = 1;
      soundManager.playMiss();
    }

    // Apply power-up bonuses
    if (activePowerUp === 'double') {
      score *= 2;
    } else if (activePowerUp === 'neon') {
      score = Math.floor(score * 1.5);
    }

    const finalScore = Math.floor(score * newMultiplier);

    const hit: Hit = {
      timing,
      score: finalScore,
      timestamp: performance.now(),
    };

    setHits(prev => [...prev, hit]);
    setTotalScore(prev => prev + finalScore);
    setCombo(newCombo);
    setComboMultiplier(newMultiplier);
    setMaxCombo(prev => Math.max(prev, newCombo));
    setBeats(prev => prev.filter(b => b.id !== beatId));
  }, [selectedLevel, gameState, beats, combo, comboMultiplier, activePowerUp, isPaused]);

  const handlePowerUpCollect = useCallback((powerUpId: number) => {
    const powerUp = powerUps.find(p => p.id === powerUpId);
    if (!powerUp) return;

    setActivePowerUp(powerUp.type);
    setPowerUpTimeLeft(5); // 5 seconds
    setPowerUps(prev => prev.filter(p => p.id !== powerUpId));
    soundManager.playActivate();
  }, [powerUps]);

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

  return (
    <div className="relative w-full h-full">
      <AnimatePresence mode="wait">
        {gameState === 'select' && (
          <motion.div key="select" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full h-full flex flex-col items-center justify-center px-4 py-8">
            <motion.button onClick={() => { soundManager.playClick(); onBack(); }} className="absolute top-8 left-8 px-6 py-3 font-orbitron font-bold text-sm border-2 border-orange-500 text-orange-500 hover:bg-orange-500 hover:text-black transition-all z-20" whileHover={{ scale: 1.05 }}>
              ← BACK
            </motion.button>

            <motion.div className="text-center mb-16">
              <div className="text-6xl mb-4">🔥</div>
              <h1 className="font-orbitron font-black text-5xl md:text-6xl mb-3" style={{ background: 'linear-gradient(90deg, #ff6b35 0%, #ff2e97 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                COMBO STORM
              </h1>
              <p className="font-rajdhani text-xl text-gray-400">Chain Combos & Grab Power-Ups</p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl w-full px-4">
              {levels.map((level, index) => (
                <motion.button key={level.id} onClick={() => { soundManager.playActivate(); handleStartLevel(level); }}
                  className="group relative p-6" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.15 }} whileHover={{ scale: 1.05, y: -10 }}>
                  <div className="absolute inset-0 glass-effect" style={{ borderColor: '#ff6b35', boxShadow: '0 0 30px rgba(255, 107, 53, 0.6)' }} />
                  <div className="relative z-10 text-center">
                    <h3 className="font-orbitron font-bold text-2xl mb-3 text-orange-400">{level.name}</h3>
                    <p className="text-gray-400 text-sm">{level.duration}s • Power-ups every {level.powerUpFrequency}s</p>
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {gameState === 'playing' && selectedLevel && (
          <motion.div key="playing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full h-full">
            <div className="relative w-full h-full overflow-hidden">
              <motion.div className="absolute inset-0" style={{ background: 'radial-gradient(circle, rgba(255, 107, 53, 0.2) 0%, rgba(50, 0, 0, 1) 100%)' }} animate={{ opacity: [0.5, 0.8, 0.5] }} transition={{ duration: 2, repeat: Infinity }} />
              
              {/* Lightning Bolts */}
              {combo > 10 && [...Array(Math.min(5, Math.floor(combo / 10)))].map((_, i) => (
                <motion.div key={i} className="absolute w-1 bg-gradient-to-b from-yellow-400 via-orange-500 to-transparent opacity-70"
                  style={{ left: `${20 + i * 15}%`, height: '100%', top: 0 }}
                  animate={{ opacity: [0, 1, 0], scaleY: [0, 1, 0] }}
                  transition={{ duration: 0.3, repeat: Infinity, delay: i * 0.2, repeatDelay: 1 }} />
              ))}
              
              <div className="absolute top-8 left-0 right-0 z-20 px-8 flex justify-between">
                <div>
                  <h2 className="font-orbitron font-bold text-2xl text-orange-400">{selectedLevel.name}</h2>
                  <p className="text-gray-400">{Math.ceil(timeRemaining)}s</p>
                </div>
                <div className="text-center">
                  <div className="font-orbitron font-black text-5xl text-orange-400">{totalScore}</div>
                  <motion.div className="text-yellow-400 font-bold" animate={{ scale: combo > 0 ? [1, 1.2, 1] : 1 }} transition={{ duration: 0.3 }}>
                    {combo}x COMBO • {comboMultiplier}x MULTIPLIER
                  </motion.div>
                </div>
                <button onClick={handleBackToSelect} className="px-4 py-2 font-orbitron border-2 border-orange-500 text-orange-500 hover:bg-orange-500 hover:text-black">EXIT</button>
              </div>

              {activePowerUp && (
                <motion.div className="absolute top-32 left-1/2 transform -translate-x-1/2 z-30 px-6 py-3 rounded-lg font-orbitron font-bold"
                  style={{ background: 'rgba(255, 107, 53, 0.3)', border: '2px solid #ff6b35' }}
                  initial={{ scale: 0 }} animate={{ scale: 1 }}>
                  {activePowerUp === 'freeze' ? '❄️ FREEZE TIME' : activePowerUp === 'double' ? '⚡ DOUBLE POINTS' : '💫 NEON BURST'}
                  <span className="ml-2 text-yellow-400">{powerUpTimeLeft.toFixed(1)}s</span>
                </motion.div>
              )}

              <div className="absolute inset-0 flex items-center justify-center">
                {beats.map(beat => (
                  <motion.button key={beat.id} onClick={() => handleHit(beat.id)} className="absolute w-16 h-16 rounded-full"
                    style={{ left: `${beat.x}%`, top: `${beat.y}%`, background: 'radial-gradient(circle, #ff6b35 0%, #ff2e97 100%)', boxShadow: '0 0 30px #ff6b35' }}
                    whileHover={{ scale: 1.2 }} />
                ))}

                {powerUps.map(powerUp => (
                  <motion.button key={powerUp.id} onClick={() => handlePowerUpCollect(powerUp.id)} className="absolute w-12 h-12 rounded-full flex items-center justify-center text-2xl"
                    style={{ left: `${powerUp.x}%`, top: `${powerUp.y}%`, background: 'radial-gradient(circle, #ffd700 0%, #ffaa00 100%)', boxShadow: '0 0 40px #ffd700' }}
                    animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                    whileHover={{ scale: 1.3 }}>
                    {powerUp.type === 'freeze' ? '❄️' : powerUp.type === 'double' ? '⚡' : '💫'}
                  </motion.button>
                ))}
              </div>

              <div className="absolute bottom-20 left-0 right-0 h-20 border-t-4 border-b-4 opacity-40" style={{ borderColor: '#ff6b35' }} />

              <AnimatePresence>
                {hits[hits.length - 1] && (
                  <motion.div className="absolute top-1/3 left-1/2 transform -translate-x-1/2 z-30 font-orbitron font-black text-5xl" style={{ color: hits[hits.length - 1].timing === 'perfect' ? '#00ff88' : '#ff6b35' }}
                    initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1, y: -50 }} exit={{ opacity: 0 }}>
                    {hits[hits.length - 1].timing.toUpperCase()}! +{hits[hits.length - 1].score}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {isPaused && (
              <motion.div className="absolute inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="text-center">
                  <h2 className="font-orbitron font-black text-6xl mb-8 text-orange-400">PAUSED</h2>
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
                <div className="text-8xl mb-4">🔥✨</div>
                <h1 className="font-orbitron font-black text-6xl mb-4 text-orange-400">STORM COMPLETE!</h1>
                <p className="font-rajdhani text-2xl text-gray-400">{selectedLevel.name}</p>
              </motion.div>

              <div className="glass-effect p-8 mb-6" style={{ borderColor: '#ff6b35' }}>
                <div className="text-center mb-6">
                  <p className="text-gray-400 mb-2">Final Score</p>
                  <div className="font-orbitron font-black text-7xl text-orange-400">{totalScore}</div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-black bg-opacity-50 rounded-lg">
                    <p className="text-gray-400 text-sm">Perfect</p>
                    <p className="font-orbitron font-bold text-2xl text-green-400">{perfectHits}</p>
                  </div>
                  <div className="text-center p-4 bg-black bg-opacity-50 rounded-lg">
                    <p className="text-gray-400 text-sm">Good</p>
                    <p className="font-orbitron font-bold text-2xl text-blue-400">{goodHits}</p>
                  </div>
                  <div className="text-center p-4 bg-black bg-opacity-50 rounded-lg">
                    <p className="text-gray-400 text-sm">Max Combo</p>
                    <p className="font-orbitron font-bold text-2xl text-yellow-400">{maxCombo}x</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 justify-center">
                <button onClick={() => { soundManager.playActivate(); handleRetry(); }} className="px-8 py-4 font-orbitron font-bold border-2 border-orange-500 text-orange-500 hover:bg-orange-500 hover:text-black">RETRY</button>
                <button onClick={() => { soundManager.playClick(); handleBackToSelect(); }} className="px-8 py-4 font-orbitron font-bold border-2 border-purple-500 text-purple-500 hover:bg-purple-500 hover:text-black">BACK</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
