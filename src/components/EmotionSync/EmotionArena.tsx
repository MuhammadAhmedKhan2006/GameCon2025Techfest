import { motion, AnimatePresence } from 'framer-motion';

interface Phase { id: number; name: string; emotion: string; }
interface Beat { id: number; x: number; y: number; emotionColor: string; }
interface Hit { timing: string; score: number; }

interface EmotionArenaProps {
  phase: Phase;
  beats: Beat[];
  timeRemaining: number;
  totalScore: number;
  combo: number;
  currentEmotion: string;
  onHit: (beatId: number) => void;
  onExit: () => void;
  isPaused: boolean;
  recentHit?: Hit;
}

export default function EmotionArena({ phase, beats, timeRemaining, totalScore, combo, currentEmotion, onHit, onExit, recentHit }: EmotionArenaProps) {
  const emotionColor = currentEmotion === 'calm' ? '#00d4ff' : currentEmotion === 'intense' ? '#ff2e97' : '#b24bf3';

  return (
    <div className="relative w-full h-full overflow-hidden">
      <motion.div className="absolute inset-0" style={{ background: `radial-gradient(circle, ${emotionColor}20 0%, rgba(0, 0, 0, 1) 100%)` }} />
      
      <div className="absolute top-8 left-0 right-0 z-20 px-8 flex justify-between">
        <div>
          <h2 className="font-orbitron font-bold text-2xl text-purple-400">{phase.name}</h2>
          <p className="text-gray-400">{Math.ceil(timeRemaining)}s</p>
        </div>
        <div className="text-center">
          <div className="font-orbitron font-black text-5xl" style={{ color: emotionColor }}>{totalScore}</div>
          {combo > 0 && <div className="text-green-400">{combo}x COMBO</div>}
        </div>
        <button onClick={onExit} className="px-4 py-2 font-orbitron border-2 border-cyan-500 text-cyan-500 hover:bg-cyan-500 hover:text-black">EXIT</button>
      </div>

      <div className="absolute inset-0 flex items-center justify-center">
        {beats.map(beat => (
          <motion.button
            key={beat.id}
            onClick={() => onHit(beat.id)}
            className="absolute w-16 h-16 rounded-full"
            style={{ left: `${beat.x}%`, top: `${beat.y}%`, background: `radial-gradient(circle, ${beat.emotionColor} 0%, ${beat.emotionColor}80 100%)`, boxShadow: `0 0 30px ${beat.emotionColor}` }}
            whileHover={{ scale: 1.2 }}
          />
        ))}
      </div>

      <div className="absolute bottom-20 left-0 right-0 h-20 border-t-4 border-b-4 opacity-40" style={{ borderColor: emotionColor }} />

      <AnimatePresence>
        {recentHit && (
          <motion.div className="absolute top-1/3 left-1/2 transform -translate-x-1/2 z-30 font-orbitron font-black text-5xl" style={{ color: recentHit.timing === 'perfect' ? '#00ff88' : '#00d4ff' }}
            initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1, y: -50 }} exit={{ opacity: 0 }}>
            {recentHit.timing.toUpperCase()}!
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
