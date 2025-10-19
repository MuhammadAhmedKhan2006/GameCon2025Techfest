import { motion } from 'framer-motion';
import { soundManager } from '../../utils/soundManager';
import { useEffect, useState } from 'react';

interface Level {
  id: number;
  name: string;
  targetScore: number;
  duration: number;
}

interface Hit {
  timing: 'perfect' | 'good' | 'miss';
  score: number;
}

interface FractureResultsProps {
  level: Level;
  hits: Hit[];
  totalScore: number;
  maxCombo: number;
  onRetry: () => void;
  onBack: () => void;
}

export default function FractureResults({
  level,
  hits,
  totalScore,
  maxCombo,
  onRetry,
  onBack,
}: FractureResultsProps) {
  const [animatedScore, setAnimatedScore] = useState(0);

  const perfectHits = hits.filter(h => h.timing === 'perfect').length;
  const goodHits = hits.filter(h => h.timing === 'good').length;
  const missHits = hits.filter(h => h.timing === 'miss').length;
  const totalHits = hits.length;
  const accuracy = totalHits > 0 ? Math.round((perfectHits + goodHits) / totalHits * 100) : 0;
  
  const maxPossibleScore = level.duration * 100;
  const scorePercentage = Math.min(Math.round((totalScore / maxPossibleScore) * 100), 100);
  const passed = scorePercentage >= level.targetScore;

  const getRating = () => {
    if (scorePercentage >= 95) return { text: 'TIME LORD', color: '#ffd700', glow: 'rgba(255, 215, 0, 0.8)' };
    if (scorePercentage >= 85) return { text: 'CHRONO MASTER', color: '#00ff88', glow: 'rgba(0, 255, 136, 0.8)' };
    if (scorePercentage >= 75) return { text: 'REALITY BENDER', color: '#00fff9', glow: 'rgba(0, 255, 249, 0.8)' };
    if (scorePercentage >= 60) return { text: 'TIME SURVIVOR', color: '#b24bf3', glow: 'rgba(178, 75, 243, 0.8)' };
    return { text: 'FRACTURED', color: '#ff4444', glow: 'rgba(255, 68, 68, 0.8)' };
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
              rotateY: [0, 360],
            }}
            transition={{
              duration: 2,
              repeat: 3,
            }}
          >
            {passed ? '⏱️✨' : '⏱️💥'}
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
            {level.name} - {passed ? 'SURVIVED' : 'FRACTURED'}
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
            
            <div className="relative w-full h-4 bg-gray-800 rounded-full overflow-hidden mb-2">
              <motion.div
                className="absolute inset-y-0 left-0 rounded-full"
                style={{
                  background: `linear-gradient(90deg, ${rating.color} 0%, #ffffff 100%)`,
                  boxShadow: `0 0 20px ${rating.glow}`,
                }}
                initial={{ width: 0 }}
                animate={{ width: `${scorePercentage}%` }}
                transition={{ delay: 1, duration: 1.5 }}
              />
            </div>
            <p className="font-rajdhani text-sm text-gray-500">
              {scorePercentage}% performance
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-black bg-opacity-50 rounded-lg">
              <p className="font-rajdhani text-sm text-gray-400 mb-1">Perfect</p>
              <p className="font-orbitron font-bold text-2xl text-green-400">{perfectHits}</p>
            </div>
            <div className="text-center p-4 bg-black bg-opacity-50 rounded-lg">
              <p className="font-rajdhani text-sm text-gray-400 mb-1">Good</p>
              <p className="font-orbitron font-bold text-2xl text-blue-400">{goodHits}</p>
            </div>
            <div className="text-center p-4 bg-black bg-opacity-50 rounded-lg">
              <p className="font-rajdhani text-sm text-gray-400 mb-1">Missed</p>
              <p className="font-orbitron font-bold text-2xl text-red-400">{missHits}</p>
            </div>
            <div className="text-center p-4 bg-black bg-opacity-50 rounded-lg">
              <p className="font-rajdhani text-sm text-gray-400 mb-1">Max Combo</p>
              <p className="font-orbitron font-bold text-2xl text-yellow-400">{maxCombo}x</p>
            </div>
          </div>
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
            className="px-8 py-4 font-orbitron font-bold text-lg border-2 border-neon-cyan text-neon-cyan hover:bg-neon-cyan hover:text-black transition-all"
            style={{
              boxShadow: '0 0 20px rgba(0, 212, 255, 0.5)',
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
