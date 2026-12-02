# ⚡ PLASMA RUN: SHADOW CIRCUIT
**AN ARVIND ORIGINAL**

A futuristic, AAA-inspired indie arcade game built with **HTML5, CSS3, JavaScript (ES6 Modules), and HTML5 Canvas**. Navigate high-voltage substation relay trenches, flip brush contacts around spinning plasma-conduit commutator assemblies, maintain direct current to target relays, survive voltage surges, and outmaneuver Shadow Hazards that replay your exact movement path with a 3-second delay.

---

## ✨ Key Features

- **Cinematic Intro & Loading Screen**: Letter-by-letter *AN ARVIND ORIGINAL* reveal, particle convergence, camera zoom into the power station, animated gears, electrical progress bar, and rotating tips.
- **Graph-Based Circuit Connectivity**: Real BFS/DFS traversal from Generators through flippable Commutator Brush Contacts to Target Relays with animated plasma flow pulses.
- **3-Second Timestamped Shadow Replay**: Continuously records player positions with timestamps and replays your exact movement path 3 seconds later with smooth interpolation and proximity warnings.
- **15 Playable Levels across 5 Worlds**:
  - **World 1 – Power Initiation**: First Current, Rotor Alignment, Live Wires
  - **World 2 – Shadow Trenches**: Echo Chase, Narrow Passage, Broken Circuit
  - **World 3 – Voltage Storm**: High Voltage, Double Relay, Shadow Trap
  - **World 4 – Overload Zone**: Split Circuit, Reactor Failure, Plasma Rush
  - **World 5 – Final Substation**: Shadow Twins, Infinite Voltage, Master Commutator
- **6 Functional Game Modes**: Classic Campaign, Endless Survival, Time Attack, Shadow Challenge, Daily Challenge, and Perfect Circuit Mode.
- **6 Power-Ups**: Electric Shield, Time Freeze, Voltage Boost, Shadow Disruptor, Energy Recharge, Rotor Slowdown.
- **Full Progression & Customization**: XP, Coins, 3-Star Ranking, Garage Skins, Rig Upgrades, Achievements, Daily Rewards, and `localStorage` persistence.
- **Procedural Web Audio API Synthesizer**: Intro swell, ambient synth soundtrack, switch snaps, surge warnings, shadow approach audio, and independent Music/SFX volume controls.

---

## 🎮 Controls

| Input | Action |
| :--- | :--- |
| **W A S D / Arrow Keys** | Move Runner Rig |
| **E / Space / Left-Click** | Flip Nearest Commutator Brush Contact |
| **Q** | Pulse Dash (Speed burst + brief invulnerability) |
| **R** | Instant Restart |
| **P / Esc** | Pause / Resume |
| **F** | Toggle Fullscreen |

---

## 🚀 Installation & Local Run

Because the project uses native ES6 modules (`type="module"`), serve it over a local HTTP server:

```bash
# Option 1: Using Python 3
python -m http.server 8080

# Option 2: Using Node.js (npx)
npx serve .
```

Then open `http://localhost:8080` in any modern browser.

---

## 🌐 Deployment (GitHub Pages)

1. Push this repository to GitHub (`main` branch).
2. Go to **Repository Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, and click **Save**.
4. Your live game will be available at `https://<username>.github.io/Conduit-Commutator-Demo/`.
