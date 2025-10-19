# 🎮 New Modes Guide - Time Fracture & Adrenaline Overdrive

## ✅ Implementation Summary

**Two new game modes have been successfully implemented:**
1. **⏱️ Time Fracture** - When Rhythm Breaks Reality
2. **💥 Adrenaline Overdrive** - Reflex Under Pressure

---

## ⏱️ MODE 4: Time Fracture

### 🎯 Overview
A rhythm-survival mode inside a time paradox where beats stop, reverse, and glitch without warning. Players must adapt reflexively and rebuild flow after every fracture.

### 🎮 Core Mechanics

**Fracture Types:**
- **FREEZE** - Time stops, beats freeze in place
- **REVERSE** - Beats move backwards
- **GLITCH** - Beats teleport and jitter randomly
- **WARP** - Reality bends, beats warp unpredictably

**Gameplay:**
- Beats spawn from top and fall down the screen
- Click beats when they reach the hit zone (bottom 20% of screen)
- Press **SPACE** to hit the closest beat in the hit zone
- Fractures trigger randomly based on level frequency
- Survive until time runs out to win

### 🎚️ Levels

#### 1. Freeze Beats (Easy)
- **Duration**: 60 seconds
- **Base Speed**: 1.5 beats/second
- **Fracture Types**: Freeze only
- **Fracture Frequency**: Every 8 seconds
- **Target Score**: 70%
- **Theme**: Cyan/blue, time-stop effects

#### 2. Tempo Shifts (Medium)
- **Duration**: 75 seconds
- **Base Speed**: 2 beats/second
- **Fracture Types**: Freeze + Reverse
- **Fracture Frequency**: Every 6 seconds
- **Target Score**: 75%
- **Theme**: Purple/cyan, bidirectional flow

#### 3. Full Fracture (Hard)
- **Duration**: 90 seconds
- **Base Speed**: 2.5 beats/second
- **Fracture Types**: Freeze + Reverse + Glitch
- **Fracture Frequency**: Every 5 seconds
- **Target Score**: 80%
- **Theme**: Pink/purple, chaotic distortion

#### 4. Chrono Boss Fight (Boss)
- **Duration**: 120 seconds
- **Base Speed**: 3 beats/second
- **Fracture Types**: All (Freeze + Reverse + Glitch + Warp)
- **Fracture Frequency**: Every 4 seconds
- **Target Score**: 85%
- **Theme**: Gold/rainbow, reality-breaking chaos

### 🌈 Visual Design

**Effects:**
- Warping grid background that distorts during fractures
- Glitch trails on beats
- Distortion shaders and lens bending
- Color-coded fracture overlays
- Particle effects and screen shake

**Color Scheme:**
- Primary: Cyan (#00fff9)
- Fracture Colors: Blue (freeze), Purple (reverse), Pink (glitch), Gold (warp)
- Neon accents with heavy glow effects

### 🏆 Win/Loss Conditions

**Win:**
- Survive the full duration (60-120 seconds depending on level)
- Achieve target score percentage (70-85%)
- Rating: TIME LORD (95%+), CHRONO MASTER (85%+), REALITY BENDER (75%+)

**Loss:**
- Time runs out before reaching target score
- Rating: TIME SURVIVOR (60%+), FRACTURED (<60%)

### 🎯 Scoring System

**Hit Timing:**
- **Perfect** (within 5% of hit zone center): 100 points
- **Good** (within 10% of hit zone center): 50 points
- **Miss** (outside zone or no hit): 0 points

**Combo Multiplier:** `1 + (combo × 0.1)`
- Build combos with consecutive successful hits
- Combo resets on miss

**Max Possible Score:** `Duration × 100 points`

### 🎮 Controls

- **CLICK** on beats to hit them
- **SPACE** to hit closest beat in hit zone
- **ESC** to pause/unpause
- **EXIT** button to return to level select

### 🧠 Player Experience

- **Age Group**: 13-35 (hardcore rhythm fans)
- **Why Loved**: Cinematic chaos - survival through rhythm instincts
- **Difficulty**: Progressive from manageable to overwhelming
- **Replayability**: High - each fracture pattern is unique

---

## 💥 MODE 5: Adrenaline Overdrive

### 🎯 Overview
Pure reflex test where speed doubles every 10 seconds until you fail. No rest, constant acceleration with screen shakes, heartbeat pulses, and glowing trails.

### 🎮 Core Mechanics

**Acceleration System:**
- Speed starts at base level (1-2.5x)
- Increases by acceleration rate every 10 seconds
- Caps at maximum speed (5-15x depending on level)
- Speed bonus applied to score multiplier

**Lane System:**
- 5 vertical lanes for beat placement
- Player controls active lane position
- Beats spawn randomly in lanes
- Must be in correct lane to hit beats

**Health System:**
- Start with 100 health
- Lose 10 health for each missed beat (passes hit zone)
- Lose 5 health for mistimed hits
- Game ends when health reaches 0

**Gameplay:**
- Beats fall from top in 5 lanes
- Move left/right to position in correct lane
- Hit beats when they reach the hit zone
- Survive until target time to win
- Speed constantly increases

### 🎚️ Levels

#### 1. Warm-Up (Easy)
- **Start Speed**: 1 beat/second
- **Acceleration**: +0.5 every 10s
- **Max Speed**: 5x
- **Target Survival**: 60 seconds
- **Theme**: Green/yellow, building intensity

#### 2. Rush Zone (Medium)
- **Start Speed**: 1.5 beats/second
- **Acceleration**: +0.75 every 10s
- **Max Speed**: 7x
- **Target Survival**: 75 seconds
- **Theme**: Orange, high energy

#### 3. Hyper Rush (Hard)
- **Start Speed**: 2 beats/second
- **Acceleration**: +1 every 10s
- **Max Speed**: 10x
- **Target Survival**: 90 seconds
- **Theme**: Red/orange, extreme pressure

#### 4. Final Frenzy (Extreme)
- **Start Speed**: 2.5 beats/second
- **Acceleration**: +1.5 every 10s
- **Max Speed**: 15x
- **Target Survival**: 120 seconds
- **Theme**: Red explosions, maximum chaos

### 🌈 Visual Design

**Effects:**
- Red-orange explosion particles
- Camera spin and blur bursts
- Screen shake intensifies with speed
- Beat-matched heartbeat sound
- Glowing trails on beats
- Pulsing background synchronized with speed

**Color Scheme:**
- Primary: Orange (#ff6b35) to Red (#ff0000)
- Accents: Green (#39ff14) for player, Yellow for combos
- Intensity increases with speed

### 🏆 Win/Loss Conditions

**Win:**
- Survive target duration (60-120 seconds)
- Health above 0 when time expires
- Rating: OVERDRIVE LEGEND (passed + 12x speed), ADRENALINE MASTER (passed + 10x speed), SURVIVOR (passed)

**Loss:**
- Health reaches 0 before target time
- Rating: ALMOST THERE (75%+ survival), OVERWHELMED (<75%)

### 🎯 Scoring System

**Hit Timing:**
- **Perfect** (within 5% of hit zone center): 100 points
- **Good** (within 10% of hit zone center): 50 points
- **Miss**: 0 points + health penalty

**Multipliers:**
- **Combo Multiplier**: `1 + (combo × 0.1)`
- **Speed Bonus**: `Current Speed / Start Speed`
- **Final Score**: `Base Score × Combo × Speed Bonus`

**Example:**
- Perfect hit (100) at 5x combo and 10x speed
- Score = 100 × 1.5 × 10 = 1,500 points

### 🎮 Controls

- **← LEFT ARROW** - Move to left lane
- **→ RIGHT ARROW** - Move to right lane
- **SPACE** - Hit beat in active lane
- **CLICK** on lane to move there
- **CLICK** on beat to hit it
- **ESC** to pause/unpause

### 🧠 Player Experience

- **Age Group**: 12-30 (thrill seekers)
- **Why Loved**: Feels like your body merges with music - raw energy rush
- **Difficulty**: Starts accessible, becomes impossible
- **Adrenaline**: Maximum - constant pressure and acceleration
- **Replayability**: High - chase higher speeds and scores

---

## 🧪 Testing Procedures

### Time Fracture Testing

#### Test 1: Fracture Mechanics
1. Start "Freeze Beats" level
2. Wait for freeze fracture - verify beats stop moving
3. Try hitting frozen beats - should still register
4. Wait for fracture to end - beats resume

**Expected**: Freeze works, beats remain hittable, smooth transition

#### Test 2: Reverse Fracture
1. Start "Tempo Shifts" level
2. Wait for reverse fracture
3. Observe beats moving backwards
4. Hit reversed beats

**Expected**: Beats reverse direction, still hittable, visual indicators show reversal

#### Test 3: Glitch Fracture
1. Start "Full Fracture" level
2. Wait for glitch fracture
3. Observe beats jittering and teleporting
4. Attempt to hit glitched beats

**Expected**: Beats glitch visually, harder to hit but possible

#### Test 4: Boss Fight
1. Start "Chrono Boss Fight"
2. Experience all fracture types
3. Survive 120 seconds
4. Check win condition

**Expected**: All fractures trigger, intense difficulty, win screen shows if survived

#### Test 5: Scoring
1. Complete any level
2. Hit mix of perfect/good/miss
3. Build combos
4. Check final score calculation

**Expected**: Scores calculated correctly, combos apply, percentage accurate

### Adrenaline Overdrive Testing

#### Test 1: Acceleration
1. Start "Warm-Up" level
2. Observe speed at 0s, 10s, 20s, 30s
3. Verify speed increases correctly
4. Check speed display updates

**Expected**: Speed increases every 10s, display shows current speed, caps at max

#### Test 2: Lane System
1. Start any level
2. Press LEFT/RIGHT arrows
3. Verify player position changes
4. Hit beats in different lanes

**Expected**: Lane switching responsive, only hits register in active lane

#### Test 3: Health System
1. Start any level
2. Intentionally miss beats
3. Watch health decrease
4. Let health reach 0

**Expected**: Health decreases on miss, game ends at 0 health, loss screen appears

#### Test 4: Speed Survival
1. Start "Warm-Up"
2. Survive to maximum speed
3. Continue playing at max speed
4. Reach target time

**Expected**: Speed caps at 5x, remains playable, win screen if survived

#### Test 5: Scoring with Speed Bonus
1. Complete level reaching high speed
2. Hit perfect at low speed vs high speed
3. Compare scores

**Expected**: Higher speed = higher scores, speed bonus applies correctly

---

## 📊 Quick Test Checklist

### Time Fracture
- [ ] All 4 levels load correctly
- [ ] Freeze fracture stops beats
- [ ] Reverse fracture reverses beats
- [ ] Glitch fracture distorts beats
- [ ] Warp fracture (boss only) works
- [ ] Beats remain hittable during fractures
- [ ] Fracture warnings display
- [ ] Grid background warps
- [ ] Win condition triggers at time end
- [ ] Loss condition triggers if score too low
- [ ] Ratings display correctly
- [ ] Retry and back buttons work

### Adrenaline Overdrive
- [ ] All 4 levels load correctly
- [ ] Speed increases every 10 seconds
- [ ] Speed display updates in real-time
- [ ] Lane switching works (arrows + click)
- [ ] Beats spawn in correct lanes
- [ ] Health decreases on miss
- [ ] Health bar updates visually
- [ ] Game ends at 0 health
- [ ] Win condition triggers at target time
- [ ] Speed bonus applies to score
- [ ] Screen shake increases with speed
- [ ] Visual intensity scales with speed
- [ ] Retry and back buttons work

---

## 💡 Tips for Players

### Time Fracture Tips
1. **Stay calm during fractures** - Don't panic, adapt your timing
2. **Watch for fracture warnings** - Prepare for the change
3. **Freeze = Easy hits** - Take advantage of stopped beats
4. **Reverse = Timing shift** - Adjust your mental rhythm
5. **Glitch = Predict patterns** - Look for teleport destinations
6. **Use SPACE for safety** - Auto-targets closest beat
7. **Build combos between fractures** - Maximize score during normal time

### Adrenaline Overdrive Tips
1. **Start slow, build rhythm** - Don't rush early levels
2. **Pre-position for beats** - Move to lane before beat arrives
3. **Maintain combos** - Consistency > speed
4. **Watch health carefully** - Don't let it drop too low
5. **Use arrows for precision** - Click for quick lane jumps
6. **Focus on survival** - Score is secondary to staying alive
7. **Breathe with the rhythm** - Stay calm as speed increases
8. **Practice at lower levels** - Master mechanics before extreme speeds

---

## 🔧 Technical Details

### File Structure

**Time Fracture:**
```
src/components/TimeFracture/
├── TimeFractureGame.tsx    # Main game logic
├── LevelSelector.tsx        # Level selection screen
├── FractureArena.tsx        # Game arena with fractures
└── FractureResults.tsx      # Results screen
```

**Adrenaline Overdrive:**
```
src/components/AdrenalineOverdrive/
├── AdrenalineGame.tsx       # Main game logic
├── LevelSelector.tsx        # Level selection screen
├── OverdriveArena.tsx       # 5-lane arena
└── OverdriveResults.tsx     # Results screen
```

### Performance Requirements
- **Target FPS**: 60 (critical for timing accuracy)
- **Input Latency**: <50ms
- **Animation Smoothness**: RequestAnimationFrame for all movement
- **Memory**: Efficient beat cleanup (remove off-screen beats)

### Technologies Used
- **React** + **TypeScript** for type-safe components
- **Framer Motion** for smooth animations and transitions
- **Tone.js** for audio feedback
- **Tailwind CSS** for styling
- **RequestAnimationFrame** for game loops

---

## 🎨 Design Philosophy

### Time Fracture
**Goal**: Create a sense of temporal chaos while maintaining playability
- Fractures are disruptive but predictable
- Visual feedback clearly indicates fracture type
- Difficulty scales through fracture variety, not just speed
- Cinematic feel with reality-bending effects

### Adrenaline Overdrive
**Goal**: Pure adrenaline rush through relentless acceleration
- Constant pressure with no downtime
- Physical sensation of speed through visuals and sound
- Health system adds stakes and tension
- Satisfying progression from manageable to impossible

---

## 📝 Summary

### ✅ Time Fracture Features
- ✅ 4 progressive levels (Freeze → Tempo → Fracture → Boss)
- ✅ 4 fracture types (Freeze, Reverse, Glitch, Warp)
- ✅ Warping grid background
- ✅ Distortion effects and glitch trails
- ✅ Time-based survival gameplay
- ✅ Combo system with multipliers
- ✅ Win/loss based on score percentage
- ✅ Cinematic chaos aesthetic

### ✅ Adrenaline Overdrive Features
- ✅ 4 progressive levels (Warm-Up → Rush → Hyper → Frenzy)
- ✅ Acceleration system (speed doubles every 10s)
- ✅ 5-lane beat system
- ✅ Health system with penalties
- ✅ Speed bonus multiplier
- ✅ Screen shake and visual intensity
- ✅ Win/loss based on survival time
- ✅ Raw energy rush aesthetic

### 🐛 Fixed Issues
- ✅ NeuroFocus Lab report generation fixed
- ✅ Animation frame cleanup on game end
- ✅ Proper state transitions

### 🎮 Integration
- ✅ Both modes integrated into App.tsx routing
- ✅ Mode selection screen updated
- ✅ All components properly connected
- ✅ Sound effects integrated

---

## 🚀 Ready to Play!

Both modes are fully implemented and ready for testing. Launch the game with:

```bash
npm run dev
```

Select **Time Fracture** (⏱️) or **Adrenaline Overdrive** (💥) from the mode selection screen and experience the chaos!
