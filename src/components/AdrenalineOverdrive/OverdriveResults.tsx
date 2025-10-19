import { motion } from 'framer-motion';
import { soundManager } from '../../utils/soundManager';
import { useEffect, useState } from 'react';

interface Level {
  id: number;
  name: string;
  targetSurvivalTime: number;
}

interface Hit {
  timing: 'perfect' | 'good' | 'miss';
  score: number;
}

interface OverdriveResultsProps {
  level: Level;
  hits: Hit[];
  totalScore: number;
  maxCombo: number;
  survivalTime: number;
  maxSpeed: number;
  onRetry: () => void;
  onBack: () => void;
}

export default function OverdriveResults({
  level,
  hits,
  totalScore,
  maxCombo,
  survivalTime,
  maxSpeed,
  onRetry,
  onBack,
}: OverdriveResultsProps) {
  const [animatedScore, setAnimatedScore] = useState(0);

  const perfectHits = hits.filter(h => h.timing === 'perfect').length;
  const goodHits = hits.filter(h => h.timing === 'good').length;
  const missHits = hits.filter(h => h.timing === 'miss').length;
  const passed = survivalTime >= level.targetSurvivalTime;

  const getRating = () => {
    if (passed && maxSpeed >= 12) return { text: 'OVERDRIVE LEGEND', color: '#ffd700', glow: 'rgba(255, 215, 0, 0.8)' };
    if (passed && maxSpeed >= 10) return { text: 'ADRENALINE MASTER', color: '#ff2e97', glow: 'rgba(255, 46, 151, 0.8)' };
    if (passed) return { text: 'SURVIVOR', color: '#ff6b35', glow: 'rgba(255, 107, 53, 0.8)' };
    if (survivalTime >= level.targetSurvivalTime * 0.75) return { text: 'ALMOST THERE', color: '#39ff14', glow: 'rgba(57, 255, 20, 0.8)' };
    return { text: 'OVERWHELMED', color: '#ff4444', glow: 'rgba(255, 68, 68, 0.8)' };
  };

  const rating = getRating();

  useEffect(() => {
    if (passed) {
      soundManager.playSuccess();
    } else {
      soundManager.playMiss();
    }

    let current = 0;
    const increment = totalScore / 50;
    const timer = setInterval(() => {
      current += increment;
      if (current >= totalScore) {
        setAnimatedScore(totalScore);
        clearInterval(timer);
      } else {
        setAnimatedScore(Math.floor(current));
      }
    }, 20);

    return () => clearInterval(timer);
  }, [totalScore, passed]);

  return (
    <div className="relative w-full h-full flex items-center justify-center px-4 py-8 overflow-y-auto">
      <div className="max-w-4xl w-full">
        {/* Result Badge */}
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, type: 'spring' }}
        >
          <motion.div
            className="text-8xl mb-4"
            animate={{
              rotate: [0, 360],
              scale: [1, 1.3, 1],
            }}
            transition={{
              duration: 1,
              repeat: 3,
            }}
          >
            {passed ? '💥✨' : '💥💔'}
          </motion.div>
          
          <motion.h1
            className="font-orbitron font-black text-6xl mb-4"
            style={{
              color: rating.color,
              textShadow: `0 0 40px ${rating.glow}`,
            }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            {rating.text}
          </motion.h1>

          <motion.p
            className="font-rajdhani text-2xl text-gray-400"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            {level.name} - {passed ? 'COMPLETED' : 'FAILED'}
          </motion.p>
        </motion.div>

        {/* Score Display */}
        <motion.div
          className="glass-effect p-8 mb-6"
          style={{
            borderColor: rating.color,
            boxShadow: `0 0 40px ${rating.glow}`,
          }}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <div className="text-center mb-6">
            <p className="font-rajdhani text-lg text-gray-400 mb-2">Final Score</p>
            <motion.div
              className="font-orbitron font-black text-7xl mb-4"
              style={{
                background: `linear-gradient(90deg, ${rating.color} 0%, #ffffff 100%)`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              {animatedScore}
            </motion.div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center p-4 bg-black bg-opacity-50 rounded-lg">
              <p className="font-rajdhani text-sm text-gray-400 mb-1">Survived</p>
              <p className="font-orbitron font-bold text-2xl text-cyan-400">
                {Math.floor(survivalTime)}s
              </p>
            </div>
            <div className="text-center p-4 bg-black bg-opacity-50 rounded-lg">
              <p className="font-rajdhani text-sm text-gray-400 mb-1">Max Speed</p>
              <p className="font-orbitron font-bold text-2xl text-orange-400">
                {maxSpeed.toFixed(1)}x
              </p>
            </div>
            <div className="text-center p-4 bg-black bg-opacity-50 rounded-lg">
              <p className="font-rajdhani text-sm text-gray-400 mb-1">Perfect</p>
              <p className="font-orbitron font-bold text-2xl text-green-400">{perfectHits}</p>
            </div>
            <div className="text-center p-4 bg-black bg-opacity-50 rounded-lg">
              <p className="font-rajdhani text-sm text-gray-400 mb-1">Max Combo</p>
              <p className="font-orbitron font-bold text-2xl text-yellow-400">{maxCombo}x</p>
            </div>
          </div>

          {/* Additional Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 bg-black bg-opacity-50 rounded-lg">
              <p className="font-rajdhani text-sm text-gray-400 mb-1">Good Hits</p>
              <p className="font-orbitron font-bold text-xl text-blue-400">{goodHits}</p>
            </div>
            <div className="text-center p-4 bg-black bg-opacity-50 rounded-lg">
              <p className="font-rajdhani text-sm text-gray-400 mb-1">Missed</p>
              <p className="font-orbitron font-bold text-xl text-red-400">{missHits}</p>
            </div>
          </div>
        </motion.div>

        {/* Feedback */}
        <motion.div
          className="glass-effect p-6 mb-6"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
        >
          <h3 className="font-orbitron font-bold text-xl mb-3 text-orange-400">
            Performance Analysis
          </h3>
          <p className="font-rajdhani text-lg text-gray-300">
            {passed
              ? maxSpeed >= 12
                ? "Incredible! You've mastered the ultimate adrenaline rush. Your reflexes are superhuman!"
                : maxSpeed >= 10
                ? "Outstanding performance! You survived the chaos with exceptional skill."
                : "Well done! You conquered the pressure and survived to the end."
              : survivalTime >= level.targetSurvivalTime * 0.75
              ? "So close! You almost made it. One more try and you'll conquer this level."
              : "The speed overwhelmed you. Focus on timing and lane positioning. You'll get there!"}
          </p>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          className="flex flex-col md:flex-row gap-4 justify-center"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.4 }}
        >
          <motion.button
            onClick={() => {
              soundManager.playActivate();
              onRetry();
            }}
            onMouseEnter={() => soundManager.playHover()}
            className="px-8 py-4 font-orbitron font-bold text-lg border-2 border-orange-500 text-orange-500 hover:bg-orange-500 hover:text-black transition-all"
            style={{
              boxShadow: '0 0 20px rgba(255, 107, 53, 0.5)',
            }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            RETRY
          </motion.button>

          <motion.button
            onClick={() => {
              soundManager.playClick();
              onBack();
            }}
            onMouseEnter={() => soundManager.playHover()}
            className="px-8 py-4 font-orbitron font-bold text-lg border-2 border-purple-500 text-purple-500 hover:bg-purple-500 hover:text-black transition-all"
            style={{
              boxShadow: '0 0 20px rgba(178, 75, 243, 0.5)',
            }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            LEVEL SELECT
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
