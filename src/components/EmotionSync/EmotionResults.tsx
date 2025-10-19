import { motion } from 'framer-motion';
import { soundManager } from '../../utils/soundManager';
import { useEffect } from 'react';

interface Phase { id: number; name: string; targetHits: number; }
interface Hit { timing: string; score: number; }

interface EmotionResultsProps {
  phase: Phase;
  hits: Hit[];
  totalScore: number;
  maxCombo: number;
  emotionalFootprint: string[];
  onRetry: () => void;
  onBack: () => void;
}

export default function EmotionResults({ phase, hits, totalScore, maxCombo, emotionalFootprint, onRetry, onBack }: EmotionResultsProps) {
  const perfectHits = hits.filter(h => h.timing === 'perfect').length;
  const passed = hits.length >= phase.targetHits;

  useEffect(() => {
    if (passed) soundManager.playSuccess();
    else soundManager.playMiss();
  }, [passed]);

  const dominantEmotion = emotionalFootprint.length > 0 
    ? emotionalFootprint.reduce((a, b, i, arr) => (arr.filter(v => v === a).length >= arr.filter(v => v === b).length ? a : b))
    : 'neutral';

  return (
    <div className="relative w-full h-full flex items-center justify-center px-4 py-8">
      <div className="max-w-4xl w-full">
        <motion.div className="text-center mb-8" initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }}>
          <div className="text-8xl mb-4">💫✨</div>
          <h1 className="font-orbitron font-black text-6xl mb-4 text-purple-400">
            {passed ? 'SYNCED' : 'DISCONNECTED'}
          </h1>
          <p className="font-rajdhani text-2xl text-gray-400">{phase.name}</p>
        </motion.div>

        <motion.div className="glass-effect p-8 mb-6" style={{ borderColor: '#b24bf3' }}>
          <div className="text-center mb-6">
            <p className="text-gray-400 mb-2">Final Score</p>
            <div className="font-orbitron font-black text-7xl text-purple-400">{totalScore}</div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-4 bg-black bg-opacity-50 rounded-lg">
              <p className="text-gray-400 text-sm">Perfect</p>
              <p className="font-orbitron font-bold text-2xl text-green-400">{perfectHits}</p>
            </div>
            <div className="text-center p-4 bg-black bg-opacity-50 rounded-lg">
              <p className="text-gray-400 text-sm">Max Combo</p>
              <p className="font-orbitron font-bold text-2xl text-yellow-400">{maxCombo}x</p>
            </div>
            <div className="text-center p-4 bg-black bg-opacity-50 rounded-lg">
              <p className="text-gray-400 text-sm">Emotion</p>
              <p className="font-orbitron font-bold text-xl text-purple-400">{dominantEmotion}</p>
            </div>
          </div>
        </motion.div>

        <div className="flex gap-4 justify-center">
          <button onClick={() => { soundManager.playActivate(); onRetry(); }}
            className="px-8 py-4 font-orbitron font-bold border-2 border-purple-500 text-purple-500 hover:bg-purple-500 hover:text-black">
            RETRY
          </button>
          <button onClick={() => { soundManager.playClick(); onBack(); }}
            className="px-8 py-4 font-orbitron font-bold border-2 border-cyan-500 text-cyan-500 hover:bg-cyan-500 hover:text-black">
            BACK
          </button>
        </div>
      </div>
    </div>
  );
}
