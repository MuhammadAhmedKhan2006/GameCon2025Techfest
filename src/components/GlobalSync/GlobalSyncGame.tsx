import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { soundManager } from '../../utils/soundManager';
import RaceTrack from './RaceTrack';
import Leaderboard from './Leaderboard';
import RaceLevelSelector from './RaceLevelSelector';
import RaceVictoryScreen from './RaceVictoryScreen';

export interface Racer {
  id: string;
  name: string;
  position: number; // 0-100 (percentage of track)
  speed: number;
  color: string;
  isPlayer: boolean;
  accuracy: number;
}

export interface RaceState {
  racers: Racer[];
  playerPosition: number;
  score: number;
  accuracy: number;
  level: number;
  isRacing: boolean;
  raceComplete: boolean;
  playerRank: number;
}

const RACE_LEVELS = [
  { id: 1, name: 'Casual Race', difficulty: 0.6, description: 'Warm-up lap', laps: 1 },
  { id: 2, name: 'Regional Challenge', difficulty: 0.8, description: 'Local competition', laps: 2 },
  { id: 3, name: 'National Tournament', difficulty: 1.0, description: 'Country-wide battle', laps: 3 },
  { id: 4, name: 'Global Elite', difficulty: 1.3, description: 'World championship', laps: 5 },
];

const AI_NAMES = ['NeonRider', 'PulseKing', 'RhythmAce', 'BeatMaster', 'SyncLord'];

interface GlobalSyncGameProps {
  onBack: () => void;
}

export default function GlobalSyncGame({ onBack }: GlobalSyncGameProps) {
  const [raceState, setRaceState] = useState<RaceState>({
    racers: [],
    playerPosition: 0,
    score: 0,
    accuracy: 100,
    level: 0,
    isRacing: false,
    raceComplete: false,
    playerRank: 1,
  });

  const [targets, setTargets] = useState<{ id: string; lane: number; timestamp: number }[]>([]);
  const [showConfetti, setShowConfetti] = useState(false);
  const [isLeading, setIsLeading] = useState(false);
  
  const gameLoopRef = useRef<number>();
  const lastSpawnRef = useRef<number>(0);
  const hitStreakRef = useRef<number>(0);

  const currentLevel = RACE_LEVELS[raceState.level - 1];

  // Initialize race with AI opponents
  const startRace = (levelId: number) => {
    const aiRacers: Racer[] = AI_NAMES.map((name, i) => ({
      id: `ai-${i}`,
      name,
      position: 0,
      speed: 0.8 + Math.random() * 0.4,
      color: ['#ff2e97', '#b24bf3', '#00fff9', '#39ff14', '#ffd700'][i],
      isPlayer: false,
      accuracy: 85 + Math.random() * 10,
    }));

    const player: Racer = {
      id: 'player',
      name: 'YOU',
      position: 0,
      speed: 1.0,
      color: '#00d4ff',
      isPlayer: true,
      accuracy: 100,
    };

    setRaceState({
      racers: [player, ...aiRacers],
      playerPosition: 0,
      score: 0,
      accuracy: 100,
      level: levelId,
      isRacing: true,
      raceComplete: false,
      playerRank: 1,
    });
    setTargets([]);
    hitStreakRef.current = 0;
  };

  // Spawn rhythm targets
  const spawnTarget = useCallback(() => {
    const lane = Math.floor(Math.random() * 5); // 5 lanes
    const newTarget = {
      id: `target-${Date.now()}-${Math.random()}`,
      lane,
      timestamp: Date.now(),
    };
    setTargets(prev => [...prev, newTarget]);
  }, []);

  // Handle player hit
  const handleHit = useCallback((targetId: string, timing: number) => {
    setTargets(prev => prev.filter(t => t.id !== targetId));
    
    // Calculate accuracy based on timing (0-1, where 1 is perfect)
    const hitAccuracy = Math.max(0, 1 - Math.abs(timing));
    hitStreakRef.current++;
    
    // Update player position based on accuracy
    setRaceState(prev => {
      const speedBoost = hitAccuracy * 0.5 * (currentLevel?.difficulty || 1);
      const newPosition = Math.min(100, prev.playerPosition + speedBoost);
      
      // Update player in racers array
      const updatedRacers = prev.racers.map(r => 
        r.isPlayer ? { ...r, position: newPosition, accuracy: hitAccuracy * 100 } : r
      );
      
      // Calculate rank
      const sortedRacers = [...updatedRacers].sort((a, b) => b.position - a.position);
      const playerRank = sortedRacers.findIndex(r => r.isPlayer) + 1;
      
      return {
        ...prev,
        playerPosition: newPosition,
        racers: updatedRacers,
        score: prev.score + Math.floor(hitAccuracy * 100 * hitStreakRef.current),
        accuracy: (prev.accuracy * 0.9 + hitAccuracy * 100 * 0.1),
        playerRank,
      };
    });
    
    soundManager.playActivate();
  }, [currentLevel]);

  // Handle miss
  const handleMiss = useCallback(() => {
    hitStreakRef.current = 0;
    setRaceState(prev => ({
      ...prev,
      accuracy: Math.max(0, prev.accuracy - 5),
    }));
  }, []);

  // Game loop
  useEffect(() => {
    if (!raceState.isRacing || !currentLevel) return;
    
    let frameCount = 0;
    
    const loop = () => {
      frameCount++;
      const now = Date.now();
      
      // Spawn targets at rhythm intervals
      const spawnInterval = 800 / currentLevel.difficulty;
      if (now - lastSpawnRef.current > spawnInterval) {
        spawnTarget();
        lastSpawnRef.current = now;
      }
      
      // Update AI racers (every 3 frames for performance)
      if (frameCount % 3 === 0) {
        setRaceState(prev => {
          const updatedRacers = prev.racers.map(racer => {
            if (racer.isPlayer) return racer;
            
            // AI progress based on their speed and accuracy
            const aiProgress = racer.speed * 0.3 * currentLevel.difficulty;
            return {
              ...racer,
              position: Math.min(100, racer.position + aiProgress),
            };
          });
          
          return { ...prev, racers: updatedRacers };
        });
      }
      
      // Remove old targets
      setTargets(prev => prev.filter(t => Date.now() - t.timestamp < 3000));
      
      gameLoopRef.current = requestAnimationFrame(loop);
    };
    
    gameLoopRef.current = requestAnimationFrame(loop);
    
    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
    };
  }, [raceState.isRacing, currentLevel, spawnTarget]);

  // Check race completion
  useEffect(() => {
    if (!raceState.isRacing) return;
    
    const playerRacer = raceState.racers.find(r => r.isPlayer);
    if (playerRacer && playerRacer.position >= 100) {
      setRaceState(prev => ({
        ...prev,
        isRacing: false,
        raceComplete: true,
      }));
      
      if (raceState.playerRank === 1) {
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 3000);
      }
    }
  }, [raceState.racers, raceState.isRacing, raceState.playerRank]);

  // Check if player is leading
  useEffect(() => {
    setIsLeading(raceState.playerRank === 1 && raceState.playerPosition > 10);
  }, [raceState.playerRank, raceState.playerPosition]);

  const handleRestart = () => {
    if (currentLevel) {
      startRace(currentLevel.id);
    }
  };

  const handleNextLevel = () => {
    const nextLevelId = Math.min(raceState.level + 1, RACE_LEVELS.length);
    startRace(nextLevelId);
  };

  if (!raceState.isRacing && !raceState.raceComplete) {
    return <RaceLevelSelector levels={RACE_LEVELS} onSelectLevel={startRace} onBack={onBack} />;
  }

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* Race Track */}
      <RaceTrack
        racers={raceState.racers}
        targets={targets}
        onHit={handleHit}
        onMiss={handleMiss}
        isLeading={isLeading}
      />

      {/* UI Overlay */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Leaderboard */}
        <Leaderboard
          racers={raceState.racers}
          playerRank={raceState.playerRank}
        />

        {/* Player Stats */}
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex gap-8">
          <div className="text-center">
            <div className="font-orbitron text-sm text-gray-400">ACCURACY</div>
            <div className="font-orbitron text-3xl font-bold text-neon-cyan">
              {Math.floor(raceState.accuracy)}%
            </div>
          </div>
          <div className="text-center">
            <div className="font-orbitron text-sm text-gray-400">SCORE</div>
            <div className="font-orbitron text-3xl font-bold text-neon-purple">
              {raceState.score.toLocaleString()}
            </div>
          </div>
          <div className="text-center">
            <div className="font-orbitron text-sm text-gray-400">STREAK</div>
            <div className="font-orbitron text-3xl font-bold text-neon-green">
              {hitStreakRef.current}x
            </div>
          </div>
        </div>

        {/* Leading Indicator */}
        <AnimatePresence>
          {isLeading && (
            <motion.div
              className="absolute top-1/3 left-1/2 -translate-x-1/2"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
            >
              <motion.div
                className="font-orbitron font-black text-6xl text-yellow-400"
                style={{ textShadow: '0 0 40px rgba(255, 215, 0, 0.8)' }}
                animate={{
                  scale: [1, 1.1, 1],
                  textShadow: [
                    '0 0 40px rgba(255, 215, 0, 0.8)',
                    '0 0 60px rgba(255, 215, 0, 1)',
                    '0 0 40px rgba(255, 215, 0, 0.8)',
                  ],
                }}
                transition={{ duration: 1, repeat: Infinity }}
              >
                🏆 LEADING!
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Back Button */}
        <motion.button
          onClick={onBack}
          onMouseEnter={() => soundManager.playHover()}
          className="absolute bottom-6 left-6 px-6 py-3 font-orbitron font-bold text-sm border-2 border-neon-purple text-neon-purple hover:bg-neon-purple hover:text-black transition-all pointer-events-auto z-50"
          style={{ boxShadow: '0 0 20px rgba(178, 75, 243, 0.5)' }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          ← BACK
        </motion.button>
      </div>

      {/* Confetti Effect */}
      <AnimatePresence>
        {showConfetti && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {[...Array(50)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-3 h-3 rounded-full"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: '-10%',
                  background: ['#ff2e97', '#00d4ff', '#39ff14', '#ffd700', '#b24bf3'][i % 5],
                }}
                initial={{ y: 0, rotate: 0, opacity: 1 }}
                animate={{
                  y: window.innerHeight + 100,
                  rotate: Math.random() * 720,
                  opacity: 0,
                }}
                transition={{
                  duration: 2 + Math.random(),
                  delay: Math.random() * 0.5,
                  ease: 'linear',
                }}
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Victory Screen */}
      <AnimatePresence>
        {raceState.raceComplete && (
          <RaceVictoryScreen
            rank={raceState.playerRank}
            score={raceState.score}
            accuracy={raceState.accuracy}
            level={currentLevel?.name || ''}
            onRestart={handleRestart}
            onNextLevel={raceState.level < RACE_LEVELS.length ? handleNextLevel : undefined}
            onBack={onBack}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
