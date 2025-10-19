# 🧠 NeuroFocus Lab - Complete Guide

## 🎯 Game Overview

**NeuroFocus Lab** is a scientific rhythm meditation game that improves focus and calm under pressure. Players synchronize their input with a breathing orb's expansion and contraction cycles to achieve maximum "Brain Sync Score."

### Core Concept
- **Therapeutic rhythm game** - not competitive, but mindfulness-focused
- **Target audience**: Ages 15-45 (focus + mindfulness lovers)
- **Experience**: Feels therapeutic, a rhythm for the mind

---

## 🎮 How to Play

### Controls
- **SPACE** or **CLICK** on the orb to sync with breathing peaks
- **ESC** to pause/unpause the game
- **EXIT** button to return to level select

### Objective
Hit the breathing orb at its **peak moments** (maximum expansion or contraction) to score points and build combos.

### Timing Windows
Each level has different timing precision requirements:

| Timing | Score | Description |
|--------|-------|-------------|
| **Perfect** | 100 pts | Hit within the perfect window (200-300ms from peak) |
| **Good** | 50 pts | Hit within the good window (400-600ms from peak) |
| **Miss** | 0 pts | Hit outside timing windows or no hit |

### Combo System
- Each consecutive successful hit (Perfect or Good) builds your combo
- Combo multiplier: **1 + (combo × 0.1)**
- Example: 5x combo = 1.5× score multiplier
- Missing a hit resets combo to 0

---

## 🎚️ Game Levels

### 1. Calm Flow (Easy)
- **Difficulty**: Easy
- **Breath Cycles**: 5
- **Cycle Duration**: 6 seconds
- **Perfect Window**: 300ms
- **Good Window**: 600ms
- **Target Score**: 70%
- **Theme**: Blue-teal gradients, gentle pace
- **Best for**: Beginners, relaxation

### 2. Deep Focus (Medium)
- **Difficulty**: Medium
- **Breath Cycles**: 8
- **Cycle Duration**: 5 seconds
- **Perfect Window**: 250ms
- **Good Window**: 500ms
- **Target Score**: 75%
- **Theme**: Purple gradients, moderate intensity
- **Best for**: Intermediate players, concentration training

### 3. Zen Storm (Hard)
- **Difficulty**: Hard
- **Breath Cycles**: 12
- **Cycle Duration**: 4 seconds
- **Perfect Window**: 200ms
- **Good Window**: 400ms
- **Target Score**: 80%
- **Theme**: Pink-red gradients, high intensity
- **Best for**: Advanced players, peak performance

---

## 🏆 Win/Loss Conditions

### How the Game Ends
The game automatically ends after completing all breath cycles for the selected level.

### Winning (Pass)
You **WIN** if your final score percentage meets or exceeds the target score:
- **Calm Flow**: ≥70% of maximum possible score
- **Deep Focus**: ≥75% of maximum possible score
- **Zen Storm**: ≥80% of maximum possible score

**Win Indicators:**
- 🧠✨ Brain + sparkles emoji
- "COMPLETED" status
- Positive brain sync rating (FOCUSED, MASTER, or TRANSCENDENT)
- Encouraging feedback message

### Losing (Fail)
You **LOSE** if your final score percentage is below the target score.

**Loss Indicators:**
- 🧠💭 Brain + thought bubble emoji
- "TRY AGAIN" status
- Lower brain sync rating (LEARNING or DISTRACTED)
- Constructive feedback with improvement tips

### Brain Sync Ratings

| Rating | Score Range | Meaning |
|--------|-------------|---------|
| **TRANSCENDENT** | 95-100% | Perfect harmony, peak neural sync |
| **MASTER** | 85-94% | Excellent focus, nearly perfect |
| **FOCUSED** | 75-84% | Good concentration, strong mindfulness |
| **LEARNING** | 60-74% | Making progress, needs refinement |
| **DISTRACTED** | 0-59% | Needs practice, focus on basics |

---

## 📊 Scoring System

### Maximum Possible Score Calculation
```
Max Score = Breath Cycles × 100 × (1 + Breath Cycles × 0.1)
```

Example for Calm Flow (5 cycles):
```
Max Score = 5 × 100 × (1 + 5 × 0.1) = 500 × 1.5 = 750 points
```

### Your Score Percentage
```
Score % = (Your Total Score / Max Possible Score) × 100
```

### Statistics Tracked
- **Perfect Hits**: Number of perfect timing hits
- **Good Hits**: Number of good timing hits
- **Missed Hits**: Number of missed or poorly timed hits
- **Max Combo**: Highest combo achieved during the session
- **Timing Accuracy**: Percentage of successful hits (Perfect + Good)

---

## 🌈 Visual Design

### Color Scheme
- **Primary**: Blue-teal gradients (#00d4ff → #0099cc)
- **Secondary**: Purple (#b24bf3) and Pink-red (#ff2e97)
- **Accents**: Soft particle drift, breathing motion visuals

### Visual Elements
1. **Breathing Orb**
   - Expands and contracts in rhythm
   - Color shifts based on difficulty
   - Glowing aura and particle effects
   - Heartbeat pulse synchronized with breathing

2. **Particle Field**
   - 20 ambient particles drifting outward
   - Synchronized with orb expansion
   - Creates meditative atmosphere

3. **Timing Indicators**
   - Dashed ring shows perfect timing zone
   - Progress bar shows cycle position
   - Visual feedback for hits (ripple effects)

4. **Feedback System**
   - Instant visual feedback on hits
   - Color-coded timing (Green=Perfect, Blue=Good, Red=Miss)
   - Score popup animations

---

## 🧪 Testing Procedures

### 1. Basic Functionality Test
**Steps:**
1. Launch the game and select "NeuroFocus Lab" from mode selection
2. Verify all three levels appear with correct information
3. Select each level and verify it loads properly
4. Test SPACE key and mouse click inputs
5. Test ESC pause functionality
6. Test EXIT button

**Expected Results:**
- All levels accessible and display correct stats
- Both input methods work reliably
- Pause overlay appears/disappears correctly
- EXIT returns to level select

### 2. Timing Accuracy Test
**Steps:**
1. Start "Calm Flow" level
2. Hit at exact peak (maximum expansion)
3. Hit slightly before/after peak
4. Hit far from peak
5. Observe feedback and scores

**Expected Results:**
- Peak hits = "PERFECT!" + 100 points
- Near-peak hits = "GOOD!" + 50 points
- Off-timing hits = "MISS" + 0 points
- Visual and audio feedback matches timing

### 3. Combo System Test
**Steps:**
1. Start any level
2. Hit 5 consecutive perfect/good timings
3. Observe combo counter and score multiplier
4. Miss intentionally
5. Verify combo resets

**Expected Results:**
- Combo counter increases with each successful hit
- Score multiplier applies correctly (visible in higher scores)
- Combo resets to 0 on miss
- Max combo tracked correctly

### 4. Win Condition Test
**Steps:**
1. Start "Calm Flow" (target: 70%)
2. Hit most peaks with perfect/good timing
3. Complete all 5 cycles
4. Verify results screen

**Expected Results:**
- Score ≥70% shows WIN state
- "COMPLETED" status displayed
- Positive rating and feedback
- 🧠✨ emoji shown

### 5. Loss Condition Test
**Steps:**
1. Start "Calm Flow"
2. Intentionally miss most peaks or hit poorly
3. Complete all 5 cycles
4. Verify results screen

**Expected Results:**
- Score <70% shows LOSS state
- "TRY AGAIN" status displayed
- Constructive feedback with tips
- 🧠💭 emoji shown

### 6. Difficulty Progression Test
**Steps:**
1. Complete all three levels in order
2. Note differences in:
   - Cycle speed
   - Timing window strictness
   - Target score requirements

**Expected Results:**
- Calm Flow: Easiest, slowest, most forgiving
- Deep Focus: Medium difficulty, faster
- Zen Storm: Hardest, fastest, strictest timing

### 7. Adaptive Feedback Test
**Steps:**
1. Complete a level with different performance patterns:
   - All perfect hits
   - Mix of perfect/good
   - Many misses
   - Low combo
2. Read feedback messages and tips

**Expected Results:**
- Feedback adapts to performance
- Tips address specific weaknesses
- Encouraging tone maintained

### 8. Visual Effects Test
**Steps:**
1. Start any level
2. Observe:
   - Orb breathing animation
   - Particle drift
   - Glow effects
   - Hit feedback animations
   - Progress indicators

**Expected Results:**
- Smooth 60fps animations
- Particles drift naturally
- Glows pulse with breathing
- Hit effects appear instantly
- No visual glitches

### 9. Audio Test
**Steps:**
1. Enable audio
2. Test each interaction:
   - Hover over buttons
   - Click buttons
   - Perfect hit
   - Good hit
   - Miss
   - Win/loss sounds

**Expected Results:**
- Each action has distinct sound
- Volume appropriate
- No audio lag
- Sounds match visual feedback

### 10. Stress Test
**Steps:**
1. Spam click rapidly during gameplay
2. Pause/unpause repeatedly
3. Exit and re-enter levels quickly
4. Complete multiple sessions back-to-back

**Expected Results:**
- No crashes or freezes
- Spam clicks handled gracefully (200ms cooldown)
- State transitions smooth
- Memory doesn't leak

---

## 🎯 Quick Test Checklist

- [ ] All 3 levels load correctly
- [ ] SPACE and CLICK inputs work
- [ ] ESC pause/unpause works
- [ ] Perfect timing gives 100 points
- [ ] Good timing gives 50 points
- [ ] Miss gives 0 points
- [ ] Combo system builds and resets correctly
- [ ] Win condition triggers at target score
- [ ] Loss condition triggers below target score
- [ ] Brain sync ratings display correctly
- [ ] Adaptive feedback provides relevant tips
- [ ] Visual animations are smooth
- [ ] Audio feedback works for all actions
- [ ] Can retry levels
- [ ] Can return to level select
- [ ] No performance issues or crashes

---

## 💡 Tips for Players

1. **Focus on the visual cues** - Watch the orb's expansion/contraction
2. **Listen to your breath** - Sync your real breathing with the game
3. **Don't spam click** - Wait for the perfect moment
4. **Build combos** - Consistency matters more than individual scores
5. **Start with Calm Flow** - Master the basics before advancing
6. **Use pause if needed** - Take breaks to maintain focus
7. **Read the feedback** - Learn from adaptive tips after each session

---

## 🔧 Technical Details

### Performance Requirements
- **Target FPS**: 60
- **Browser**: Modern browsers with WebGL support
- **Audio**: Web Audio API (Tone.js)
- **Input Latency**: <50ms for responsive gameplay

### Technologies Used
- **React** + **TypeScript** for component architecture
- **Framer Motion** for animations
- **Tone.js** for audio synthesis
- **Tailwind CSS** for styling

### File Structure
```
src/components/NeuroFocus/
├── NeuroFocusGame.tsx      # Main game logic and state management
├── LevelSelector.tsx        # Level selection screen
├── BreathingOrb.tsx         # Animated orb with particle effects
└── BrainSyncScore.tsx       # Results screen with feedback
```

---

## 🎨 Design Philosophy

**NeuroFocus Lab** is designed to be:
- **Therapeutic, not competitive** - Focus on personal growth
- **Mindful** - Encourages present-moment awareness
- **Adaptive** - Provides personalized feedback
- **Accessible** - Easy to learn, challenging to master
- **Beautiful** - Calming visuals and smooth animations
- **Scientific** - Based on breathing meditation principles

The game creates a safe space for players to practice mindfulness through rhythm, making meditation accessible and engaging for modern audiences.

---

## 📝 Summary

**NeuroFocus Lab** successfully combines:
- ✅ Scientific rhythm meditation mechanics
- ✅ Three progressive difficulty levels
- ✅ Clear win/loss conditions based on target scores
- ✅ Comprehensive scoring and combo systems
- ✅ Adaptive feedback and personalized tips
- ✅ Beautiful blue-teal visual design
- ✅ Therapeutic, non-competitive experience
- ✅ Full testing procedures documented

**Ready to test!** Follow the testing procedures above to ensure all features work correctly.
