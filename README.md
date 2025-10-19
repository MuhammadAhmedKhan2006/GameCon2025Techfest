# ⚡ NeuroPulse: Symphony of Reflex

A sci-fi rhythm reflex combat game where every beat is a battle between mind, rhythm, and light.

## 🎮 Fully Playable Game Modes

### ⚡ MODE 1: Reflex Duel - Battle Against the Machine
- **4 Difficulty Levels**: Training Duel → Echo Mode
- **Adaptive AI**: Learns your patterns and counters
- **Dual Energy Bars**: Blue (You) vs Red (AI)
- **3D Circular Arena**: Orbiting targets with dynamic camera
- **Combo System**: Build streaks for massive damage multipliers
- **Victory Effects**: Slow-motion white flash + AI disintegration

### 🌍 MODE 2: Global Sync Arena - World Rhythm Championship
- **4 Race Levels**: Casual Race → Global Elite
- **5 AI Opponents**: Race against ghost racers
- **Circular Neon Track**: 3D rotating race track with spectators
- **Real-Time Leaderboard**: Live rankings with progress bars
- **Speed = Accuracy**: Perfect timing boosts your speed
- **Victory Celebration**: Confetti + golden track effects

### 🚧 Coming Soon:
  3. 🧠 NeuroFocus Lab
  4. ⏱️ Time Fracture
  5. 💥 Adrenaline Overdrive
  6. 💫 Emotion Sync (NeuroLink++)
  7. 🏆 Leaderboard
  8. ⚙️ Settings

## ✨ Core Features

- **Stunning 3D Graphics**: Three.js powered visuals with particle effects
- **Interactive Sound Design**: Tone.js audio feedback for every interaction
- **Neon Glass UI**: Holographic lighting and pulse-based interactions
- **Smooth Animations**: Framer Motion powered transitions
- **Optimized Performance**: 60 FPS gameplay with throttled updates
- **Responsive Design**: Works on all screen sizes

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to `http://localhost:3000`

### Build for Production

```bash
npm run build
```

## 🎨 Tech Stack

- **React 18** - UI Framework
- **TypeScript** - Type Safety
- **Vite** - Build Tool
- **Three.js** - 3D Graphics
- **@react-three/fiber** - React renderer for Three.js
- **Tone.js** - Audio Synthesis
- **Framer Motion** - Animations
- **Tailwind CSS** - Styling

## 🎵 Audio Features

- **Hover sounds** on all button interactions
- **Unique tones** for each game mode
- **Click feedback** on target hits
- **Activation sounds** on mode selection
- **Automatic initialization** on user interaction

## 🎯 UI Theme

- **Neon glass morphism** effects on all panels
- **Holographic lighting** throughout
- **3D parallax motion** in backgrounds
- **Gradient text animations** on titles
- **Pulse-based glow effects** on active elements
- **Dynamic camera** tilts and shakes (Reflex Duel)
- **Track color changes** based on performance (Global Sync)

## 🎮 Gameplay Highlights

### Reflex Duel
- Click blue orbs as they orbit toward center
- Build combos for damage multipliers
- Defeat AI before your energy depletes
- 4 levels with increasing tempo and AI intelligence

### Global Sync Arena
- Click cyan orbs as they approach the track
- Race to 100% before 5 AI opponents
- Accuracy determines your speed
- 4 difficulty levels with multiple laps

## 🏆 Victory Conditions

### Reflex Duel
- Reduce AI energy to 0
- Unlock next level on victory
- Rank: S (5000+), A (3000+), B (1500+), C (<1500)

### Global Sync Arena
- Reach 100% progress first
- Top 3 finish unlocks next race
- Medal system: 🥇🥈🥉 for podium finishes

## 📝 License

MIT License - feel free to use this project for learning and development!

## 🐛 Bug Fixes Applied

- ✅ **Back button repositioned** to bottom-left for better accessibility
- ✅ **Screen overflow fixed** - proper padding on top HUD
- ✅ **Performance optimized** - throttled game loops prevent hanging
- ✅ **Particle count reduced** - smoother 60 FPS gameplay
- ✅ **Memory management** - automatic cleanup of old targets

## 📊 Performance Optimizations

- **Frame throttling**: Updates every 2-3 frames for non-critical elements
- **Reduced AI frequency**: Smarter spawn rates
- **Particle optimization**: 100 particles instead of 200
- **Efficient rendering**: Only active elements rendered
- **Memory cleanup**: Automatic removal of expired targets

## 🎯 Controls

### Reflex Duel
- **Mouse Click**: Hit blue orbs
- **Timing**: Click when orbs reach center ring
- **Strategy**: Build combos for maximum damage

### Global Sync Arena
- **Mouse Click**: Hit cyan orbs
- **Timing**: Click at 90% progress for perfect boost
- **Strategy**: Maintain accuracy for consistent speed

## 🌟 Credits

Created with ❤️ using modern web technologies

**Version**: 2.0.0 - Two fully playable game modes!
**Status**: Active Development
**Next Update**: NeuroFocus Lab (Mode 3)
