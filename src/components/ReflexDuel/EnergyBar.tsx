import { motion } from 'framer-motion';

interface EnergyBarProps {
  energy: number;
  maxEnergy: number;
  color: string;
  label: string;
  side: 'left' | 'right';
}

export default function EnergyBar({ energy, maxEnergy, color, label, side }: EnergyBarProps) {
  const percentage = (energy / maxEnergy) * 100;
  const isLow = percentage < 30;

  return (
    <div className={`flex flex-col gap-2 ${side === 'right' ? 'items-end' : 'items-start'}`}>
      {/* Label */}
      <div
        className="font-orbitron font-bold text-lg tracking-wider"
        style={{
          color,
          textShadow: `0 0 10px ${color}, 0 0 20px ${color}`,
        }}
      >
        {label}
      </div>

      {/* Energy Bar Container */}
      <div className="relative w-64 h-8 glass-effect rounded-full overflow-hidden border-2"
        style={{ borderColor: color }}
      >
        {/* Background Glow */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
          }}
        />

        {/* Energy Fill */}
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            background: `linear-gradient(90deg, ${color} 0%, ${color}dd 100%)`,
            boxShadow: `inset 0 0 20px ${color}`,
            transformOrigin: side === 'left' ? 'left' : 'right',
          }}
          initial={{ scaleX: 1 }}
          animate={{
            scaleX: percentage / 100,
            opacity: isLow ? [1, 0.5, 1] : 1,
          }}
          transition={{
            scaleX: { duration: 0.3 },
            opacity: isLow ? { duration: 0.5, repeat: Infinity } : { duration: 0 },
          }}
        />

        {/* Shine Effect */}
        <motion.div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.3) 50%, transparent 100%)`,
          }}
          animate={{
            x: ['-100%', '200%'],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'linear',
          }}
        />

        {/* Energy Value */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-orbitron font-bold text-white text-sm drop-shadow-lg">
            {Math.ceil(energy)}%
          </span>
        </div>
      </div>

      {/* Warning Text */}
      {isLow && (
        <motion.div
          className="font-rajdhani text-xs text-red-400"
          animate={{ opacity: [1, 0.5, 1] }}
          transition={{ duration: 0.5, repeat: Infinity }}
        >
          ⚠ CRITICAL
        </motion.div>
      )}
    </div>
  );
}
