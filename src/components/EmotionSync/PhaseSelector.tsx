import { motion } from 'framer-motion';
import { soundManager } from '../../utils/soundManager';

interface Phase {
  id: number;
  name: string;
  emotion: string;
  duration: number;
  targetHits: number;
}

interface PhaseSelectorProps {
  phases: Phase[];
  onSelectPhase: (phase: Phase) => void;
  onBack: () => void;
}

const emotionColors = {
  serenity: { primary: '#00d4ff', glow: 'rgba(0, 212, 255, 0.6)' },
  flow: { primary: '#b24bf3', glow: 'rgba(178, 75, 243, 0.6)' },
  fury: { primary: '#ff2e97', glow: 'rgba(255, 46, 151, 0.6)' },
  transcendence: { primary: '#ffd700', glow: 'rgba(255, 215, 0, 0.8)' },
};

export default function PhaseSelector({ phases, onSelectPhase, onBack }: PhaseSelectorProps) {
  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center px-4 py-8">
      <motion.button
        onClick={() => {
          soundManager.playClick();
          onBack();
        }}
        className="absolute top-8 left-8 px-6 py-3 font-orbitron font-bold text-sm border-2 border-neon-cyan text-neon-cyan hover:bg-neon-cyan hover:text-black transition-all z-20"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        ← BACK
      </motion.button>

      <motion.div className="text-center mb-16">
        <motion.div className="text-6xl mb-4" animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 2, repeat: Infinity }}>
          💫
        </motion.div>
        <h1 className="font-orbitron font-black text-5xl md:text-6xl mb-3" style={{
          background: 'linear-gradient(90deg, #00d4ff 0%, #b24bf3 50%, #ffd700 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>
          EMOTION SYNC
        </h1>
        <p className="font-rajdhani text-xl text-gray-400">Feel Your Rhythm</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl w-full px-4">
        {phases.map((phase, index) => {
          const colors = emotionColors[phase.emotion as keyof typeof emotionColors];
          return (
            <motion.button
              key={phase.id}
              onClick={() => {
                soundManager.playActivate();
                onSelectPhase(phase);
              }}
              className="group relative p-6"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.15 }}
              whileHover={{ scale: 1.05, y: -10 }}
            >
              <div className="absolute inset-0 glass-effect" style={{ borderColor: colors.primary, boxShadow: `0 0 30px ${colors.glow}` }} />
              <div className="relative z-10 text-center">
                <h3 className="font-orbitron font-bold text-2xl mb-3" style={{ color: colors.primary }}>
                  {phase.name}
                </h3>
                <p className="text-gray-400 text-sm">{phase.duration}s • {phase.targetHits} hits</p>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
