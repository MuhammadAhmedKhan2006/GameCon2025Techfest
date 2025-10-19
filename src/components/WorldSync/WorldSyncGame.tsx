import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { soundManager } from '../../utils/soundManager';

interface Level {
  id: number;
  name: string;
  region: string;
  duration: number;
  beatPattern: number[]; // Pattern based on UTC hour
  targetPrecision: number;
}

// Generate beat pattern based on current UTC hour
const generateGlobalPattern = () => {
  const now = new Date();
  const utcHour = now.getUTCHours();
  const seed = utcHour; // Same pattern for all players in this hour
  
  // Generate consistent pattern for this hour
  const pattern: number[] = [];
  for (let i = 0; i < 8; i++) {
    pattern.push(((seed * (i + 1) * 7) % 5) + 1); // Lanes 1-5
  }
  return pattern;
};

const levels: Level[] = [
  { id: 1, name: 'Continental Pulse', region: 'Global', duration: 60, beatPattern: generateGlobalPattern(), targetPrecision: 70 },
  { id: 2, name: 'Hemisphere Sync', region: 'Worldwide', duration: 75, beatPattern: generateGlobalPattern(), targetPrecision: 75 },
  { id: 3, name: 'Planetary Beat', region: 'Earth', duration: 90, beatPattern: generateGlobalPattern(), targetPrecision: 80 },
  { id: 4, name: 'Unity Pulse', region: 'One World', duration: 120, beatPattern: generateGlobalPattern(), targetPrecision: 85 },
];

interface Beat {
  id: number;
  lane: number; // 0-4 (5 lanes representing continents)
  y: number;
  timestamp: number;
}

interface WorldSyncGameProps {
  onBack: () => void;
}

export default function WorldSyncGame({ onBack }: WorldSyncGameProps) {
  const [gameState, setGameState] = useState<'select' | 'playing' | 'results'>('select');
  const [selectedLevel, setSelectedLevel] = useState<Level | null>(null);
  const [beats, setBeats] = useState<Beat[]>([]);
  const [score, setScore] = useState(0);
  const [perfectHits, setPerfectHits] = useState(0);
  const [goodHits, setGoodHits] = useState(0);
  const [totalHits, setTotalHits] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [currentHour, setCurrentHour] = useState(new Date().getUTCHours());
  const [isPaused, setIsPaused] = useState(false);
  const [globalPlayers, setGlobalPlayers] = useState(Math.floor(Math.random() * 5000) + 1000); // Simulated
  
  const animationFrameRef = useRef<number>();
  const startTimeRef = useRef<number>();
  const lastBeatTimeRef = useRef<number>(0);
  const beatIdCounterRef = useRef(0);
  const patternIndexRef = useRef(0);

  const handleStartLevel = (level: Level) => {
    setSelectedLevel(level);
    setGameState('playing');
    setBeats([]);
    setScore(0);
    setPerfectHits(0);
    setGoodHits(0);
    setTotalHits(0);
    setTimeRemaining(level.duration);
    setCurrentHour(new Date().getUTCHours());
    setIsPaused(false);
    startTimeRef.current = performance.now();
    lastBeatTimeRef.current = 0;
    beatIdCounterRef.current = 0;
    patternIndexRef.current = 0;
  };

  const spawnBeat = useCallback((currentTime: number, lane: number) => {
    const beat: Beat = {
      id: beatIdCounterRef.current++,
      lane,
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

      // Spawn beats following global pattern
      const beatInterval = 1500; // 1.5 seconds between beats
      if (currentTime - lastBeatTimeRef.current >= beatInterval) {
        const lane = selectedLevel.beatPattern[patternIndexRef.current % selectedLevel.beatPattern.length] - 1;
        spawnBeat(currentTime, lane);
        lastBeatTimeRef.current = currentTime;
        patternIndexRef.current++;
      }

      // Update beat positions
      setBeats(prev => {
        return prev
          .map(beat => {
            const beatElapsed = (currentTime - beat.timestamp) / 1000;
            const newY = -5 + beatElapsed * 12;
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
    
    if (inHitZone) {
      const distance = Math.abs(beat.y - 90);
      let scoreGain = 0;
      
      if (distance <= 3) {
        scoreGain = 100;
        setPerfectHits(prev => prev + 1);
        soundManager.playSuccess();
      } else if (distance <= 7) {
        scoreGain = 50;
        setGoodHits(prev => prev + 1);
        soundManager.playHit();
      }
      
      setScore(prev => prev + scoreGain);
      setTotalHits(prev => prev + 1);
    } else {
      soundManager.playMiss();
    }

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
      } else if (e.code.startsWith('Digit')) {
        const lane = parseInt(e.code.replace('Digit', '')) - 1;
        if (lane >= 0 && lane < 5) {
          const laneBeats = beats.filter(b => b.lane === lane && b.y >= 80 && b.y <= 100);
          if (laneBeats.length > 0) {
            handleHit(laneBeats[0].id);
          }
        }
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

  const precision = totalHits > 0 ? Math.round(((perfectHits + goodHits) / totalHits) * 100) : 0;
  const continents = ['Americas', 'Europe', 'Asia', 'Africa', 'Oceania'];

  return (
    <div className="relative w-full h-full">
      <AnimatePresence mode="wait">
        {gameState === 'select' && (
          <motion.div key="select" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full h-full flex flex-col items-center justify-center px-4 py-8">
            <motion.button onClick={() => { soundManager.playClick(); onBack(); }} className="absolute top-8 left-8 px-6 py-3 font-orbitron font-bold text-sm border-2 border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-black transition-all z-20" whileHover={{ scale: 1.05 }}>
              ← BACK
            </motion.button>

            <motion.div className="text-center mb-16">
              <div className="text-6xl mb-4">🌍</div>
              <h1 className="font-orbitron font-black text-5xl md:text-6xl mb-3" style={{ background: 'linear-gradient(90deg, #3b82f6 0%, #10b981 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                WORLD SYNC
              </h1>
              <p className="font-rajdhani text-xl text-gray-400">One World. One Rhythm.</p>
              <p className="font-rajdhani text-sm text-blue-400 mt-2">UTC Hour: {currentHour}:00 • {globalPlayers.toLocaleString()} players online</p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl w-full px-4">
              {levels.map((level, index) => (
                <motion.button key={level.id} onClick={() => { soundManager.playActivate(); handleStartLevel(level); }}
                  className="group relative p-6" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.15 }} whileHover={{ scale: 1.05, y: -10 }}>
                  <div className="absolute inset-0 glass-effect" style={{ borderColor: '#3b82f6', boxShadow: '0 0 30px rgba(59, 130, 246, 0.6)' }} />
                  <div className="relative z-10 text-center">
                    <h3 className="font-orbitron font-bold text-2xl mb-3 text-blue-400">{level.name}</h3>
                    <p className="text-gray-400 text-sm">{level.duration}s • {level.targetPrecision}% precision</p>
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {gameState === 'playing' && selectedLevel && (
          <motion.div key="playing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full h-full">
            <div className="relative w-full h-full overflow-hidden">
              {/* Earth Globe Background */}
              <motion.div className="absolute inset-0" style={{ background: 'radial-gradient(circle at 50% 50%, rgba(59, 130, 246, 0.2) 0%, rgba(0, 20, 40, 1) 100%)' }} />
              
              {/* Rotating Globe Effect */}
              <motion.div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full border-4 border-blue-500 opacity-10"
                animate={{ rotate: 360 }}
                transition={{ duration: 60, repeat: Infinity, ease: 'linear' }} />
              
              {/* Connection Lines Between Continents */}
              {[...Array(10)].map((_, i) => (
                <motion.div key={`line-${i}`} className="absolute h-0.5 bg-gradient-to-r from-transparent via-blue-400 to-transparent opacity-20"
                  style={{ 
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                    width: `${Math.random() * 30 + 10}%`,
                    transform: `rotate(${Math.random() * 360}deg)`
                  }}
                  animate={{ opacity: [0.1, 0.4, 0.1] }}
                  transition={{ duration: 2 + Math.random(), repeat: Infinity }} />
              ))}
              
              {/* Pulse Waves */}
              {[...Array(3)].map((_, i) => (
                <motion.div key={`pulse-${i}`} className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-blue-400"
                  style={{ width: '100px', height: '100px' }}
                  animate={{ 
                    scale: [1, 4, 1],
                    opacity: [0.5, 0, 0.5]
                  }}
                  transition={{ 
                    duration: 3,
                    repeat: Infinity,
                    delay: i * 1
                  }} />
              ))}
              
              <div className="absolute top-8 left-0 right-0 z-20 px-8 flex justify-between">
                <div>
                  <h2 className="font-orbitron font-bold text-2xl text-blue-400">{selectedLevel.name}</h2>
                  <p className="text-gray-400">{Math.ceil(timeRemaining)}s</p>
                  <p className="text-blue-400 text-sm">UTC {currentHour}:00</p>
                </div>
                <div className="text-center">
                  <div className="font-orbitron font-black text-5xl text-blue-400">{score}</div>
                  <p className="text-gray-400 text-sm">Precision: {precision}%</p>
                  <p className="text-green-400 text-xs">{globalPlayers.toLocaleString()} synced</p>
                </div>
                <button onClick={handleBackToSelect} className="px-4 py-2 font-orbitron border-2 border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-black">EXIT</button>
              </div>

              {/* 5 Lanes for Continents */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative w-full h-full flex justify-center items-center gap-4 px-20">
                  {continents.map((continent, laneIndex) => (
                    <div key={laneIndex} className="relative flex-1 h-full flex flex-col items-center">
                      {/* Lane Label */}
                      <div className="absolute top-24 text-center">
                        <p className="font-orbitron text-xs text-blue-400">{continent}</p>
                        <p className="font-orbitron text-2xl font-bold text-blue-300">{laneIndex + 1}</p>
                      </div>
                      
                      {/* Lane Line */}
                      <div className="absolute top-0 bottom-0 w-0.5 bg-blue-500 opacity-20" />
                      
                      {/* Beats in this lane */}
                      {beats.filter(b => b.lane === laneIndex).map(beat => (
                        <motion.button key={beat.id} onClick={() => handleHit(beat.id)}
                          className="absolute w-12 h-12 rounded-full"
                          style={{ 
                            top: `${beat.y}%`,
                            background: 'radial-gradient(circle, #3b82f6 0%, #1e40af 100%)',
                            boxShadow: '0 0 20px #3b82f6'
                          }}
                          whileHover={{ scale: 1.2 }}>
                          <motion.div className="absolute inset-0 rounded-full border-2 border-blue-300"
                            animate={{ scale: [1, 1.5, 1], opacity: [1, 0, 1] }}
                            transition={{ duration: 1, repeat: Infinity }} />
                        </motion.button>
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              {/* Hit Zone */}
              <div className="absolute bottom-20 left-0 right-0 h-20 border-t-4 border-b-4 opacity-40" style={{ borderColor: '#3b82f6' }} />
            </div>

            {isPaused && (
              <motion.div className="absolute inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="text-center">
                  <h2 className="font-orbitron font-black text-6xl mb-8 text-blue-400">PAUSED</h2>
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
                <div className="text-8xl mb-4">🌍✨</div>
                <h1 className="font-orbitron font-black text-6xl mb-4 text-blue-400">
                  {precision >= selectedLevel.targetPrecision ? 'WORLD SYNCED!' : 'KEEP SYNCING'}
                </h1>
                <p className="font-rajdhani text-2xl text-gray-400">{selectedLevel.name}</p>
              </motion.div>

              <div className="glass-effect p-8 mb-6" style={{ borderColor: '#3b82f6' }}>
                <div className="text-center mb-6">
                  <p className="text-gray-400 mb-2">Final Score</p>
                  <div className="font-orbitron font-black text-7xl text-blue-400">{score}</div>
                  <p className="text-gray-400 mt-2">Global Precision: {precision}%</p>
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
                    <p className="text-gray-400 text-sm">Total Hits</p>
                    <p className="font-orbitron font-bold text-2xl text-yellow-400">{totalHits}</p>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-blue-900 bg-opacity-20 rounded-lg">
                  <h3 className="font-orbitron font-bold text-lg text-blue-400 mb-2">🌍 Global Status</h3>
                  <p className="font-rajdhani text-gray-300">
                    You synced with {globalPlayers.toLocaleString()} players worldwide during UTC hour {currentHour}:00
                  </p>
                </div>
              </div>

              <div className="flex gap-4 justify-center">
                <button onClick={() => { soundManager.playActivate(); handleRetry(); }} className="px-8 py-4 font-orbitron font-bold border-2 border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-black">RETRY</button>
                <button onClick={() => { soundManager.playClick(); handleBackToSelect(); }} className="px-8 py-4 font-orbitron font-bold border-2 border-green-500 text-green-500 hover:bg-green-500 hover:text-black">BACK</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
