import { motion, AnimatePresence } from 'framer-motion';

interface Level {
  id: number;
  name: string;
}

interface Beat {
  id: number;
  lane: number;
  y: number;
}

interface Hit {
  timing: 'perfect' | 'good' | 'miss';
  score: number;
}

interface OverdriveArenaProps {
  level: Level;
  beats: Beat[];
  survivalTime: number;
  targetTime: number;
  totalScore: number;
  combo: number;
  health: number;
  currentSpeed: number;
  activeLane: number;
  onHit: () => void;
  onChangeLane: (lane: number) => void;
  onExit: () => void;
  isPaused: boolean;
  recentHit?: Hit;
}

export default function OverdriveArena({
  level,
  beats,
  survivalTime,
  targetTime,
  totalScore,
  combo,
  health,
  currentSpeed,
  activeLane,
  onHit,
  onChangeLane,
  onExit,
  recentHit,
}: OverdriveArenaProps) {
  const lanes = [0, 1, 2, 3, 4];
  const intensity = Math.min(currentSpeed / 5, 1);

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* Intense Background */}
      <motion.div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle, rgba(255, 107, 53, ${intensity * 0.3}) 0%, rgba(0, 0, 0, 1) 100%)`,
        }}
        animate={{
          scale: [1, 1.05, 1],
        }}
        transition={{
          duration: 0.5 / currentSpeed,
          repeat: Infinity,
        }}
      />

      {/* Screen Shake Effect */}
      <motion.div
        className="absolute inset-0"
        animate={
          currentSpeed > 5
            ? {
                x: [-2, 2, -2],
                y: [-2, 2, -2],
              }
            : {}
        }
        transition={{
          duration: 0.1,
          repeat: Infinity,
        }}
      >
        {/* HUD */}
        <div className="absolute top-8 left-0 right-0 z-20 px-8">
          <div className="flex justify-between items-start">
            {/* Left: Level & Time */}
            <div>
              <h2
                className="font-orbitron font-bold text-2xl mb-2"
                style={{
                  color: '#ff6b35',
                  textShadow: '0 0 20px rgba(255, 107, 53, 0.8)',
                }}
              >
                {level.name}
              </h2>
              <div className="font-rajdhani text-lg text-gray-400">
                {Math.ceil(survivalTime)}s / {targetTime}s
              </div>
              <motion.div
                className="font-orbitron font-bold text-3xl mt-2"
                style={{
                  color: currentSpeed > 8 ? '#ff0000' : '#ff6b35',
                  textShadow: `0 0 20px ${currentSpeed > 8 ? 'rgba(255, 0, 0, 0.8)' : 'rgba(255, 107, 53, 0.8)'}`,
                }}
                animate={{
                  scale: [1, 1.1, 1],
                }}
                transition={{
                  duration: 0.3,
                  repeat: Infinity,
                }}
              >
                {currentSpeed.toFixed(1)}x
              </motion.div>
            </div>

            {/* Center: Score */}
            <div className="text-center">
              <motion.div
                className="font-orbitron font-black text-5xl mb-2"
                style={{
                  background: 'linear-gradient(90deg, #ff6b35 0%, #ff2e97 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
                key={totalScore}
              >
                {totalScore}
              </motion.div>
              {combo > 0 && (
                <motion.div
                  className="font-rajdhani text-xl"
                  style={{
                    color: '#39ff14',
                    textShadow: '0 0 10px rgba(57, 255, 20, 0.8)',
                  }}
                  initial={{ scale: 1.5 }}
                  animate={{ scale: 1 }}
                  key={combo}
                >
                  {combo}x COMBO
                </motion.div>
              )}
            </div>

            {/* Right: Health & Exit */}
            <div className="text-right">
              <div className="mb-4">
                <p className="font-rajdhani text-sm text-gray-400 mb-1">HEALTH</p>
                <div className="w-32 h-4 bg-gray-800 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{
                      background: health > 50 ? 'linear-gradient(90deg, #39ff14 0%, #00ff88 100%)' : 'linear-gradient(90deg, #ff6b35 0%, #ff0000 100%)',
                      width: `${health}%`,
                    }}
                    animate={{
                      opacity: health < 30 ? [1, 0.5, 1] : 1,
                    }}
                    transition={{
                      duration: 0.5,
                      repeat: health < 30 ? Infinity : 0,
                    }}
                  />
                </div>
              </div>
              <motion.button
                onClick={onExit}
                className="px-4 py-2 font-orbitron font-bold text-sm border-2 border-neon-cyan text-neon-cyan hover:bg-neon-cyan hover:text-black transition-all"
                style={{
                  boxShadow: '0 0 20px rgba(0, 212, 255, 0.5)',
                }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                EXIT
              </motion.button>
            </div>
          </div>
        </div>

        {/* Game Arena - 5 Lanes */}
        <div className="absolute inset-0 flex items-center justify-center pt-32">
          <div className="relative w-full max-w-4xl h-full flex">
            {lanes.map((lane) => (
              <div
                key={lane}
                className="relative flex-1 border-x border-gray-700"
                style={{
                  background: lane === activeLane ? 'rgba(255, 107, 53, 0.1)' : 'transparent',
                }}
              >
                {/* Lane Beats */}
                {beats
                  .filter(b => b.lane === lane)
                  .map(beat => (
                    <motion.div
                      key={beat.id}
                      className="absolute left-1/2 transform -translate-x-1/2 w-16 h-16 rounded-full cursor-pointer"
                      style={{
                        top: `${beat.y}%`,
                        background: 'radial-gradient(circle, #ff6b35 0%, #ff2e97 100%)',
                        boxShadow: '0 0 30px #ff6b35',
                      }}
                      onClick={onHit}
                      whileHover={{ scale: 1.2 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <motion.div
                        className="absolute inset-0 rounded-full border-2 border-orange-500"
                        animate={{
                          scale: [1, 1.5, 1],
                          opacity: [1, 0, 1],
                        }}
                        transition={{
                          duration: 0.8,
                          repeat: Infinity,
                        }}
                      />
                    </motion.div>
                  ))}

                {/* Lane Click Area */}
                <button
                  onClick={() => onChangeLane(lane)}
                  className="absolute inset-0 opacity-0 hover:opacity-10 bg-white transition-opacity"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Hit Zone */}
        <div
          className="absolute bottom-20 left-0 right-0 h-20 border-t-4 border-b-4 opacity-40 pointer-events-none"
          style={{
            borderColor: '#ff6b35',
            background: 'linear-gradient(to top, rgba(255, 107, 53, 0.3), transparent)',
          }}
        />

        {/* Player Position Indicator */}
        <div className="absolute bottom-10 left-0 right-0 flex justify-center pointer-events-none">
          <div className="relative w-full max-w-4xl flex">
            {lanes.map((lane) => (
              <div key={lane} className="flex-1 flex justify-center">
                {lane === activeLane && (
                  <motion.div
                    className="w-20 h-20 rounded-full"
                    style={{
                      background: 'radial-gradient(circle, #39ff14 0%, #00ff88 100%)',
                      boxShadow: '0 0 40px #39ff14',
                    }}
                    animate={{
                      scale: [1, 1.2, 1],
                    }}
                    transition={{
                      duration: 0.5,
                      repeat: Infinity,
                    }}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Hit Feedback */}
        <AnimatePresence>
          {recentHit && (
            <motion.div
              className="absolute top-1/3 left-1/2 transform -translate-x-1/2 pointer-events-none z-30"
              initial={{ opacity: 0, scale: 0.5, y: 0 }}
              animate={{ opacity: 1, scale: 1, y: -50 }}
              exit={{ opacity: 0, scale: 0.5, y: -100 }}
              transition={{ duration: 0.6 }}
            >
              <div
                className="font-orbitron font-black text-5xl"
                style={{
                  color:
                    recentHit.timing === 'perfect'
                      ? '#00ff88'
                      : recentHit.timing === 'good'
                      ? '#00d4ff'
                      : '#ff4444',
                  textShadow: `0 0 20px ${
                    recentHit.timing === 'perfect'
                      ? 'rgba(0, 255, 136, 0.8)'
                      : recentHit.timing === 'good'
                      ? 'rgba(0, 212, 255, 0.8)'
                      : 'rgba(255, 68, 68, 0.8)'
                  }`,
                }}
              >
                {recentHit.timing === 'perfect'
                  ? 'PERFECT!'
                  : recentHit.timing === 'good'
                  ? 'GOOD!'
                  : 'MISS'}
              </div>
              <div className="font-orbitron font-bold text-3xl text-white text-center mt-2">
                +{recentHit.score}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Instructions */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-center">
          <p className="font-rajdhani text-sm text-gray-500">
            ← → to move • SPACE to hit • ESC to pause
          </p>
        </div>
      </motion.div>
    </div>
  );
}
