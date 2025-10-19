# ⚔️ Reflex Duel - Battle Against the Machine

## 🎮 Game Overview
Adaptive AI learns your rhythm and counters your beats in an intense 3D rhythm battle arena.

## ✨ Implemented Features

### 🎯 Gameplay UI
- **Dual Energy Bars**: 
  - Blue bar for Player (YOU)
  - Red bar for AI
  - Dynamic glow effects and critical warnings
  - Smooth animations with health percentage display

- **3D Circular Rhythm Arena**:
  - Orbiting targets approach from all angles
  - 5 concentric rings marking distance zones
  - Central platform with holographic effects
  - Vertical light beams for spatial reference
  - Particle field background for depth

- **Dynamic Camera Effects**:
  - Camera tilts based on combo intensity
  - Shake effects during high combos
  - Smooth zoom transitions

### 🎚️ Four Difficulty Levels

#### 1️⃣ Training Duel
- **Tempo**: 80 BPM (slow)
- **AI Speed**: 0.5x
- **Description**: Slow tempo tutorial
- **Perfect for**: Learning the mechanics

#### 2️⃣ Sync Clash
- **Tempo**: 120 BPM (normal)
- **AI Speed**: 0.8x
- **Description**: Synchronized beats
- **Challenge**: Maintaining rhythm

#### 3️⃣ Adaptive Rage
- **Tempo**: 160 BPM (fast)
- **AI Speed**: 1.2x
- **Description**: Predictive counterattacks
- **Challenge**: AI adapts to your patterns

#### 4️⃣ Echo Mode
- **Tempo**: 200 BPM (extreme)
- **AI Speed**: 1.5x
- **Description**: Mirrored rhythm battle
- **Special**: AI mirrors your exact moves with delay

### 🎨 Visual Effects

#### Combo System
- **Dynamic Combo Display**: Center screen with pulsing numbers
- **Color Progression**: Changes color based on combo level
  - Cyan (0-4 hits)
  - Bright Cyan (5-9 hits)
  - Green (10-14 hits)
  - Gold (15-19 hits)
  - Pink (20+ hits)
- **Multiplier Bonuses**: Every 5 hits increases damage multiplier
- **Pulse Rings**: Expanding rings on each hit

#### Spark Effects
- **8-directional sparks** fly out on successful hits
- **Position-based**: Appears at exact click location
- **Combo-reactive**: Intensity increases with combo

#### Victory Sequence
- **Slow-motion white flash** on final hit
- **AI disintegration**: 20 red particles scatter and fade
- **Victory screen** with:
  - Animated gradient title
  - Final score and max combo
  - Rank system (S/A/B/C)
  - Options: Next Level, Retry, Menu

#### Defeat Screen
- **Red-themed** dramatic presentation
- **Glitch effects**: Horizontal scan lines
- **Motivational message**
- **Options**: Try Again, Menu

### 🎵 Audio Integration
- **Hover sounds** on all buttons
- **Click feedback** on target hits
- **Activation sounds** on mode selection
- **Unique tones** for each level

### 🎮 Gameplay Mechanics

#### Target System
- **Blue orbs**: Player targets (click to hit)
- **Red orbs**: AI targets (avoid letting them reach center)
- **Distance-based scoring**: Closer hits = more damage
- **Miss penalty**: Lose combo and take 5 damage

#### AI Behavior
- **Adaptive Learning**: Tracks player patterns
- **Echo Mode Special**: Mirrors player moves with 500ms delay
- **Progressive Difficulty**: Spawn rate increases with level
- **Counter-attacks**: AI hits reduce player energy by 10

#### Scoring System
- **Base score**: 100 points per hit
- **Accuracy bonus**: Perfect hits (distance ≤ 0.5) = 100% damage
- **Combo multiplier**: Every 5 hits adds 1x multiplier
- **Rank thresholds**:
  - S Rank: 5000+ points
  - A Rank: 3000+ points
  - B Rank: 1500+ points
  - C Rank: Below 1500

### 🎯 Win/Lose Conditions
- **Victory**: Reduce AI energy to 0
- **Defeat**: Player energy reaches 0
- **Progression**: Unlock next level on victory

## 🎨 UI/UX Features
- **Glass morphism effects** on all panels
- **Neon glow borders** matching team colors
- **Smooth transitions** between screens
- **Responsive design** for all screen sizes
- **Animated backgrounds** with 3D effects
- **Holographic lighting** throughout

## 🚀 Navigation Flow
1. **Home Screen** → Click "START GAME"
2. **Mode Selection** → Click "Reflex Duel"
3. **Level Selection** → Choose difficulty (1-4)
4. **Game Arena** → Battle the AI
5. **Result Screen** → Victory or Defeat
6. **Options**: Next Level, Retry, or Return to Menu

## 🎮 Controls
- **Mouse Click**: Hit blue orbs
- **Timing**: Click when orbs reach the center ring (green)
- **Strategy**: Build combos for maximum damage
- **Defense**: Prevent red orbs from reaching center

## 💡 Tips
- Perfect timing (center ring) deals maximum damage
- Combos multiply your damage output
- In Echo Mode, the AI mirrors your patterns - be unpredictable!
- Watch the energy bars to gauge battle progress
- Higher levels require faster reflexes and better rhythm

---

**Status**: ✅ Fully Implemented and Integrated
**Tech Stack**: React + TypeScript + Three.js + Tone.js + Framer Motion
