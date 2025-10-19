import { motion } from 'framer-motion';
import { soundManager } from '../../utils/soundManager';
import { useEffect, useState } from 'react';

interface Level {
  id: number;
  name: string;
  difficulty: 'easy' | 'medium' | 'hard';
  breathCycles: number;
  breathDuration: number;
  perfectWindow: number;
  goodWindow: number;
  targetScore: number;
}

interface Hit {
  timing: 'perfect' | 'good' | 'miss';
  score: number;
  timestamp: number;
}

interface BrainSyncScoreProps {
  level: Level;
  hits: Hit[];
  totalScore: number;
  maxCombo: number;
  onRetry: () => void;
  onBack: () => void;
}

export default function BrainSyncScore({
  level,
  hits,
  totalScore,
  maxCombo,
  onRetry,
  onBack,
}: BrainSyncScoreProps) {
  const [animatedScore, setAnimatedScore] = useState(0);

  // Calculate statistics
  const perfectHits = hits.filter(h => h.timing === 'perfect').length;
  const goodHits = hits.filter(h => h.timing === 'good').length;
  const missHits = hits.filter(h => h.timing === 'miss').length;
  const totalHits = hits.length;
  const accuracy = totalHits > 0 ? Math.round((perfectHits + goodHits) / totalHits * 100) : 0;
  const maxPossibleScore = level.breathCycles * 100 * (1 + level.breathCycles * 0.1); // Assuming perfect combo
  const scorePercentage = Math.min(Math.round((totalScore / maxPossibleScore) * 100), 100);
  
  // Determine pass/fail
  const passed = scorePercentage >= level.targetScore;

  // Brain sync rating based on performance
  const getBrainSyncRating = () => {
    if (scorePercentage >= 95) return { text: 'TRANSCENDENT', color: '#ffd700', glow: 'rgba(255, 215, 0, 0.8)' };
    if (scorePercentage >= 85) return { text: 'MASTER', color: '#00ff88', glow: 'rgba(0, 255, 136, 0.8)' };
    if (scorePercentage >= 75) return { text: 'FOCUSED', color: '#00d4ff', glow: 'rgba(0, 212, 255, 0.8)' };
    if (scorePercentage >= 60) return { text: 'LEARNING', color: '#b24bf3', glow: 'rgba(178, 75, 243, 0.8)' };
    return { text: 'DISTRACTED', color: '#ff4444', glow: 'rgba(255, 68, 68, 0.8)' };
  };

  const rating = getBrainSyncRating();

  // Personalized feedback
  const getFeedback = () => {
    if (scorePercentage >= 95) {
      return "Your mind is in perfect harmony. You've achieved peak neural synchronization!";
    } else if (scorePercentage >= 85) {
      return "Excellent focus! Your breathing rhythm is nearly perfect. Keep practicing!";
    } else if (scorePercentage >= 75) {
      return "Good concentration! You're developing strong mindfulness skills.";
    } else if (scorePercentage >= 60) {
      return "You're making progress. Focus on hitting the peaks more precisely.";
    } else {
      return "Take your time. Breathe deeply and sync with the rhythm. You'll improve!";
    }
  };

  // Adaptive tips based on performance
  const getAdaptiveTips = () => {
    const tips = [];
    
    if (perfectHits < level.breathCycles * 0.5) {
      tips.push("Focus on the visual cues - hit at the peak of expansion");
    }
    
    if (maxCombo < 3) {
      tips.push("Build combos for higher scores - consistency is key");
    }
    
    if (missHits > level.breathCycles * 0.3) {
      tips.push("Don't rush - wait for the perfect moment at the peak");
    }
    
    if (totalHits < level.breathCycles) {
      tips.push("Try to hit every breathing cycle for maximum score");
    }

    if (tips.length === 0) {
      tips.push("You're doing great! Try a harder difficulty for more challenge");
    }
    
    return tips;
  };

  const tips = getAdaptiveTips();

  // Animate score counting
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
              rotate: [0, 10, -10, 0],
              scale: [1, 1.2, 1],
            }}
            transition={{
              duration: 0.8,
              repeat: 3,
            }}
          >
            {passed ? '🧠✨' : '🧠💭'}
          </motion.div>
          
          <motion.h1
            className="font-orbitron font-black text-6xl mb-4"
            style={{
              color: rating.color,
              textShadow: `0 0 40px ${rating.glow}, 0 0 80px ${rating.glow}`,
            }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            {rating.text}
          </motion.h1>

          <motion.p
            className="font-rajdhani text-2xl text-gray-400 mb-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            {level.name} - {passed ? 'COMPLETED' : 'TRY AGAIN'}
          </motion.p>
        </motion.div>

        {/* Brain Sync Score */}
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
            <p className="font-rajdhani text-lg text-gray-400 mb-2">Brain Sync Score</p>
            <motion.div
              className="font-orbitron font-black text-7xl mb-4"
              style={{
                background: `linear-gradient(90deg, ${rating.color} 0%, #ffffff 100%)`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              {animatedScore}
            </motion.div>
            
            {/* Score Percentage Bar */}
            <div className="relative w-full h-4 bg-gray-800 rounded-full overflow-hidden mb-2">
              <motion.div
                className="absolute inset-y-0 left-0 rounded-full"
                style={{
                  background: `linear-gradient(90deg, ${rating.color} 0%, #ffffff 100%)`,
                  boxShadow: `0 0 20px ${rating.glow}`,
                }}
                initial={{ width: 0 }}
                animate={{ width: `${scorePercentage}%` }}
                transition={{ delay: 1, duration: 1.5, ease: 'easeOut' }}
              />
            </div>
            <p className="font-rajdhani text-sm text-gray-500">
              {scorePercentage}% of maximum potential
            </p>
          </div>

          {/* Statistics Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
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

          {/* Accuracy */}
          <div className="text-center p-4 bg-black bg-opacity-50 rounded-lg">
            <p className="font-rajdhani text-sm text-gray-400 mb-2">Timing Accuracy</p>
            <p className="font-orbitron font-bold text-4xl" style={{ color: rating.color }}>
              {accuracy}%
            </p>
          </div>
        </motion.div>

        {/* Feedback */}
        <motion.div
          className="glass-effect p-6 mb-6"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
        >
          <h3 className="font-orbitron font-bold text-xl mb-3 text-neon-cyan">
            Neural Feedback
          </h3>
          <p className="font-rajdhani text-lg text-gray-300 mb-4">
            {getFeedback()}
          </p>
          
          <h4 className="font-orbitron font-bold text-sm mb-2 text-gray-400">
            Adaptive Training Tips:
          </h4>
          <ul className="space-y-2">
            {tips.map((tip, index) => (
              <motion.li
                key={index}
                className="font-rajdhani text-sm text-gray-400 flex items-start"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.2 + index * 0.1 }}
              >
                <span className="text-neon-cyan mr-2">•</span>
                {tip}
              </motion.li>
            ))}
          </ul>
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
            TRY AGAIN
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

        {/* Breathing Reminder */}
        <motion.div
          className="text-center mt-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
        >
          <motion.p
            className="font-rajdhani text-sm text-gray-500"
            animate={{
              opacity: [0.5, 1, 0.5],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            Remember: Focus on your breath, not the score ✨
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
}
