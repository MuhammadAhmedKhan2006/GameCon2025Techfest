import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { soundManager } from '../../utils/soundManager';
import RhythmArena from './RhythmArena';
import EnergyBar from './EnergyBar';
import ComboDisplay from './ComboDisplay';
import LevelSelector from './LevelSelector';
import VictoryScreen from './VictoryScreen';
import DefeatScreen from './DefeatScreen';

export interface Target {
  id: string;
  angle: number;
  distance: number;
  color: string;
  isAI: boolean;
  timestamp: number;
}

export interface GameState {
  playerEnergy: number;
  aiEnergy: number;
  combo: number;
  maxCombo: number;
  score: number;
  level: number;
  isPlaying: boolean;
  isPaused: boolean;
  gameOver: boolean;
  victory: boolean;
}

const LEVELS = [
  { id: 1, name: 'Training Duel', tempo: 80, aiSpeed: 0.5, description: 'Slow tempo tutorial' },
  { id: 2, name: 'Sync Clash', tempo: 120, aiSpeed: 0.8, description: 'Synchronized beats' },
  { id: 3, name: 'Adaptive Rage', tempo: 160, aiSpeed: 1.2, description: 'Predictive counterattacks' },
  { id: 4, name: 'Echo Mode', tempo: 200, aiSpeed: 1.5, description: 'Mirrored rhythm battle' },
];

interface ReflexDuelGameProps {
  onBack: () => void;
}

export default function ReflexDuelGame({ onBack }: ReflexDuelGameProps) {
  const [gameState, setGameState] = useState<GameState>({
    playerEnergy: 100,
    aiEnergy: 100,
    combo: 0,
    maxCombo: 0,
    score: 0,
    level: 0,
    isPlaying: false,
    isPaused: false,
    gameOver: false,
    victory: false,
  });

  const [targets, setTargets] = useState<Target[]>([]);
  const [showSparks, setShowSparks] = useState(false);
  const [sparkPosition, setSparkPosition] = useState({ x: 0, y: 0 });
  const [cameraIntensity, setCameraIntensity] = useState(0);
  const [slowMotion, setSlowMotion] = useState(false);
  
  const gameLoopRef = useRef<number>();
  const lastSpawnRef = useRef<number>(0);
  const aiPatternRef = useRef<number[]>([]);

  const currentLevel = LEVELS[gameState.level - 1];

  // Start game with selected level
  const startGame = (levelId: number) => {
    setGameState({
      playerEnergy: 100,
      aiEnergy: 100,
      combo: 0,
      maxCombo: 0,
      score: 0,
      level: levelId,
      isPlaying: true,
      isPaused: false,
      gameOver: false,
      victory: false,
    });
    setTargets([]);
    aiPatternRef.current = [];
  };

  // Spawn targets based on level tempo
  const spawnTarget = useCallback((isAI: boolean = false) => {
    const angle = Math.random() * Math.PI * 2;
    const newTarget: Target = {
      id: `${Date.now()}-${Math.random()}`,
      angle,
      distance: 5,
      color: isAI ? '#ff4444' : '#00d4ff',
      isAI,
      timestamp: Date.now(),
    };
    
    setTargets(prev => [...prev, newTarget]);
    
    if (!isAI) {
      aiPatternRef.current.push(angle);
    }
  }, []);

  // AI adaptive behavior
  const aiAction = useCallback(() => {
    if (!currentLevel || !gameState.isPlaying) return;
    
    const aiTargets = targets.filter(t => t.isAI && t.distance <= 1.5);
    
    if (aiTargets.length > 0) {
      const target = aiTargets[0];
      // AI hits its target
      setTargets(prev => prev.filter(t => t.id !== target.id));
      
      setGameState(prev => ({
        ...prev,
        playerEnergy: Math.max(0, prev.playerEnergy - 10),
      }));
      
      soundManager.playClick();
    }
    
    // AI learns from player patterns (Echo Mode)
    if (currentLevel.id === 4 && aiPatternRef.current.length > 0) {
      const mirroredAngle = aiPatternRef.current.shift();
      if (mirroredAngle !== undefined) {
        setTimeout(() => {
          const newTarget: Target = {
            id: `ai-${Date.now()}`,
            angle: mirroredAngle,
            distance: 5,
            color: '#ff4444',
            isAI: true,
            timestamp: Date.now(),
          };
          setTargets(prev => [...prev, newTarget]);
        }, 500);
      }
    }
  }, [targets, currentLevel, gameState.isPlaying]);

  // Handle player hit
  const handleHit = useCallback((targetId: string, position: { x: number; y: number }) => {
    const target = targets.find(t => t.id === targetId);
    if (!target || target.isAI) return;
    
    // Remove target
    setTargets(prev => prev.filter(t => t.id !== targetId));
    
    // Calculate hit accuracy
    const accuracy = target.distance <= 0.5 ? 1 : 0.7;
    const damage = 15 * accuracy;
    
    setGameState(prev => {
      const newCombo = prev.combo + 1;
      const comboMultiplier = Math.floor(newCombo / 5) + 1;
      
      return {
        ...prev,
        aiEnergy: Math.max(0, prev.aiEnergy - damage * comboMultiplier),
        combo: newCombo,
        maxCombo: Math.max(prev.maxCombo, newCombo),
        score: prev.score + Math.floor(100 * accuracy * comboMultiplier),
      };
    });
    
    // Visual effects
    setSparkPosition(position);
    setShowSparks(true);
    setTimeout(() => setShowSparks(false), 300);
    
    // Camera shake based on combo
    setCameraIntensity(Math.min(gameState.combo * 0.02, 0.3));
    
    soundManager.playActivate();
  }, [targets, gameState.combo]);

  // Handle miss
  const handleMiss = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      combo: 0,
    }));
    setCameraIntensity(0);
  }, []);

  // Game loop - Optimized for better performance
  useEffect(() => {
    if (!gameState.isPlaying || gameState.isPaused || !currentLevel) return;
    
    let frameCount = 0;
    
    const loop = () => {
      frameCount++;
      const now = Date.now();
      const spawnInterval = (60 / currentLevel.tempo) * 1000;
      
      // Spawn player targets
      if (now - lastSpawnRef.current > spawnInterval) {
        spawnTarget(false);
        lastSpawnRef.current = now;
        
        // Spawn AI targets based on level difficulty (reduced frequency)
        if (Math.random() < currentLevel.aiSpeed * 0.2) {
          setTimeout(() => spawnTarget(true), 200);
        }
      }
      
      // Update target positions (throttled to every 2 frames for performance)
      if (frameCount % 2 === 0) {
        setTargets(prev => {
          return prev
            .map(t => ({
              ...t,
              distance: t.distance - 0.04 * (currentLevel.aiSpeed || 1), // Doubled to compensate for throttling
            }))
            .filter(t => {
              if (t.distance <= 0) {
                if (!t.isAI) {
                  // Player missed
                  setGameState(gs => ({
                    ...gs,
                    combo: 0,
                    playerEnergy: Math.max(0, gs.playerEnergy - 5),
                  }));
                }
                return false;
              }
              return true;
            });
        });
      }
      
      // AI action (reduced frequency)
      if (frameCount % 30 === 0 && Math.random() < 0.3) {
        aiAction();
      }
      
      gameLoopRef.current = requestAnimationFrame(loop);
    };
    
    gameLoopRef.current = requestAnimationFrame(loop);
    
    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
    };
  }, [gameState.isPlaying, gameState.isPaused, currentLevel, spawnTarget, aiAction]);

  // Check game over conditions
  useEffect(() => {
    if (!gameState.isPlaying) return;
    
    if (gameState.aiEnergy <= 0) {
      // Player wins - slow motion effect
      setSlowMotion(true);
      setTimeout(() => {
        setGameState(prev => ({
          ...prev,
          isPlaying: false,
          gameOver: true,
          victory: true,
        }));
        setSlowMotion(false);
      }, 2000);
    } else if (gameState.playerEnergy <= 0) {
      // AI wins
      setGameState(prev => ({
        ...prev,
        isPlaying: false,
        gameOver: true,
        victory: false,
      }));
    }
  }, [gameState.aiEnergy, gameState.playerEnergy, gameState.isPlaying]);

  const handleRestart = () => {
    if (currentLevel) {
      startGame(currentLevel.id);
    }
  };

  const handleNextLevel = () => {
    const nextLevelId = Math.min(gameState.level + 1, LEVELS.length);
    startGame(nextLevelId);
  };

  if (!gameState.isPlaying && !gameState.gameOver) {
    return <LevelSelector levels={LEVELS} onSelectLevel={startGame} onBack={onBack} />;
  }

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* Background with camera tilt effect */}
      <motion.div
        className="absolute inset-0"
        animate={{
          rotateZ: cameraIntensity * 5 * (Math.random() > 0.5 ? 1 : -1),
          scale: 1 + cameraIntensity * 0.1,
        }}
        transition={{ duration: 0.1 }}
      >
        <RhythmArena
          targets={targets}
          onHit={handleHit}
          onMiss={handleMiss}
          slowMotion={slowMotion}
        />
      </motion.div>

      {/* UI Overlay */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Top HUD */}
        <div className="absolute top-4 left-0 right-0 px-6 py-4 flex justify-between items-start">
          {/* Player Energy */}
          <div className="w-1/3">
            <EnergyBar
              energy={gameState.playerEnergy}
              maxEnergy={100}
              color="#00d4ff"
              label="YOU"
              side="left"
            />
          </div>

          {/* Center Info */}
          <div className="flex flex-col items-center gap-2">
            <motion.div
              className="font-orbitron text-2xl font-bold text-white text-glow"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 0.5, repeat: Infinity }}
            >
              {currentLevel?.name}
            </motion.div>
            <div className="font-rajdhani text-lg text-gray-400">
              Score: {gameState.score}
            </div>
          </div>

          {/* AI Energy */}
          <div className="w-1/3">
            <EnergyBar
              energy={gameState.aiEnergy}
              maxEnergy={100}
              color="#ff4444"
              label="AI"
              side="right"
            />
          </div>
        </div>

        {/* Combo Display */}
        <ComboDisplay combo={gameState.combo} maxCombo={gameState.maxCombo} />

        {/* Sparks Effect */}
        <AnimatePresence>
          {showSparks && (
            <motion.div
              className="absolute pointer-events-none"
              style={{
                left: sparkPosition.x,
                top: sparkPosition.y,
              }}
              initial={{ scale: 0, opacity: 1 }}
              animate={{ scale: 2, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {[...Array(8)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-2 h-2 bg-yellow-400 rounded-full"
                  initial={{ x: 0, y: 0 }}
                  animate={{
                    x: Math.cos((i * Math.PI * 2) / 8) * 50,
                    y: Math.sin((i * Math.PI * 2) / 8) * 50,
                  }}
                  transition={{ duration: 0.3 }}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Back Button - Bottom Left */}
        <motion.button
          onClick={onBack}
          onMouseEnter={() => soundManager.playHover()}
          className="absolute bottom-6 left-6 px-6 py-3 font-orbitron font-bold text-sm border-2 border-neon-cyan text-neon-cyan hover:bg-neon-cyan hover:text-black transition-all pointer-events-auto z-50"
          style={{ boxShadow: '0 0 20px rgba(0, 212, 255, 0.5)' }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          ← BACK
        </motion.button>
      </div>

      {/* Slow Motion White Flash */}
      <AnimatePresence>
        {slowMotion && (
          <motion.div
            className="absolute inset-0 bg-white pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.8, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2 }}
          />
        )}
      </AnimatePresence>

      {/* Game Over Screens */}
      <AnimatePresence>
        {gameState.gameOver && gameState.victory && (
          <VictoryScreen
            score={gameState.score}
            maxCombo={gameState.maxCombo}
            level={currentLevel?.name || ''}
            onRestart={handleRestart}
            onNextLevel={gameState.level < LEVELS.length ? handleNextLevel : undefined}
            onBack={onBack}
          />
        )}
        {gameState.gameOver && !gameState.victory && (
          <DefeatScreen
            score={gameState.score}
            maxCombo={gameState.maxCombo}
            onRestart={handleRestart}
            onBack={onBack}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
