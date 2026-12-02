// 15 Playable Levels across 5 Worlds + Procedural Arcade/Daily/Endless Generators

import { buildCircuitFromGrid } from './circuit.js';

export const WORLDS = [
  { id: 1, name: 'WORLD 1 – POWER INITIATION', levels: [1, 2, 3] },
  { id: 2, name: 'WORLD 2 – SHADOW TRENCHES', levels: [4, 5, 6] },
  { id: 3, name: 'WORLD 3 – VOLTAGE STORM', levels: [7, 8, 9] },
  { id: 4, name: 'WORLD 4 – OVERLOAD ZONE', levels: [10, 11, 12] },
  { id: 5, name: 'WORLD 5 – FINAL SUBSTATION', levels: [13, 14, 15] },
];

// Port helpers:
// Straight Horizontal/Vertical: [1, 3] or [0, 2]
// Elbow: [0, 1], [1, 2], etc.
// T-Junction: [0, 1, 2]
// Cross: [0, 1, 2, 3]

export const LEVELS = [
  {
    id: 1, world: 1, name: 'First Current',
    desc: 'Basic movement and brush contact flipping. Energize the target relay to reach 100 kW.',
    targetPower: 100, timeLimit: 90, rotorSpeed: 0.6, surgeInterval: 0, shadows: 0,
    arenaW: 960, arenaH: 600, playerStart: { x: 200, y: 300 },
    walls: [],
    circuit: () => buildCircuitFromGrid(5, 3, 210, 180, 135, [
      { id: 'g1', type: 'generator', gx: 0, gy: 1, ports: [1] },
      { id: 'c1', type: 'commutator', gx: 1, gy: 1, ports: [0, 2], orientation: 0, rotorSpeed: 0.6 },
      { id: 'c2', type: 'commutator', gx: 2, gy: 1, ports: [0, 1], orientation: 2, rotorSpeed: 0.6 },
      { id: 'c3', type: 'commutator', gx: 3, gy: 1, ports: [0, 2], orientation: 0, rotorSpeed: 0.6 },
      { id: 'r1', type: 'relay', gx: 4, gy: 1, ports: [3] },
    ]),
  },
  {
    id: 2, world: 1, name: 'Rotor Alignment',
    desc: 'Spinning commutator assemblies shift faster. Align the L-bends and straight brushes.',
    targetPower: 130, timeLimit: 95, rotorSpeed: 1.2, surgeInterval: 0, shadows: 0,
    arenaW: 980, arenaH: 620, playerStart: { x: 160, y: 180 },
    walls: [{ x: 430, y: 250, w: 120, h: 40 }],
    circuit: () => buildCircuitFromGrid(5, 3, 210, 160, 135, [
      { id: 'g1', type: 'generator', gx: 0, gy: 0, ports: [1] },
      { id: 'c1', type: 'commutator', gx: 1, gy: 0, ports: [1, 2], orientation: 1, rotorSpeed: 1.2 },
      { id: 'c2', type: 'commutator', gx: 1, gy: 1, ports: [0, 1], orientation: 2, rotorSpeed: -1.1 },
      { id: 'c3', type: 'commutator', gx: 2, gy: 1, ports: [1, 3], orientation: 1, rotorSpeed: 1.3 },
      { id: 'c4', type: 'commutator', gx: 3, gy: 1, ports: [0, 3], orientation: 0, rotorSpeed: -1.2 },
      { id: 'c5', type: 'commutator', gx: 3, gy: 0, ports: [1, 2], orientation: 2, rotorSpeed: 1.4 },
      { id: 'r1', type: 'relay', gx: 4, gy: 0, ports: [3] },
    ]),
  },
  {
    id: 3, world: 1, name: 'Live Wires',
    desc: 'Voltage surges periodically strike the trench and scramble contacts. Watch the surge warning!',
    targetPower: 150, timeLimit: 100, rotorSpeed: 1.3, surgeInterval: 11, shadows: 0,
    arenaW: 1000, arenaH: 640, playerStart: { x: 160, y: 320 },
    walls: [
      { x: 320, y: 130, w: 36, h: 140 },
      { x: 640, y: 360, w: 36, h: 140 },
    ],
    circuit: () => buildCircuitFromGrid(5, 3, 220, 170, 140, [
      { id: 'g1', type: 'generator', gx: 0, gy: 2, ports: [1] },
      { id: 'c1', type: 'commutator', gx: 1, gy: 2, ports: [0, 3], orientation: 1, rotorSpeed: 1.3 },
      { id: 'c2', type: 'commutator', gx: 1, gy: 1, ports: [0, 2], orientation: 1, rotorSpeed: -1.3 },
      { id: 'c3', type: 'commutator', gx: 1, gy: 0, ports: [1, 2], orientation: 2, rotorSpeed: 1.4 },
      { id: 'j1', type: 'junction', gx: 2, gy: 0, ports: [1, 3] },
      { id: 'c4', type: 'commutator', gx: 3, gy: 0, ports: [2, 3], orientation: 1, rotorSpeed: -1.5 },
      { id: 'c5', type: 'commutator', gx: 3, gy: 1, ports: [0, 1], orientation: 2, rotorSpeed: 1.3 },
      { id: 'r1', type: 'relay', gx: 4, gy: 1, ports: [3] },
    ]),
  },
  {
    id: 4, world: 2, name: 'Echo Chase',
    desc: 'A Shadow Hazard retraces your exact path 3 seconds behind you. Keep moving!',
    targetPower: 160, timeLimit: 105, rotorSpeed: 1.4, surgeInterval: 13, shadows: 1,
    arenaW: 1020, arenaH: 640, playerStart: { x: 160, y: 320 },
    walls: [{ x: 460, y: 270, w: 100, h: 100 }],
    circuit: () => buildCircuitFromGrid(5, 3, 220, 170, 140, [
      { id: 'g1', type: 'generator', gx: 0, gy: 1, ports: [1] },
      { id: 'c1', type: 'commutator', gx: 1, gy: 1, ports: [0, 1, 3], orientation: 1, rotorSpeed: 1.4 },
      { id: 'c2', type: 'commutator', gx: 1, gy: 0, ports: [1, 2], orientation: 2, rotorSpeed: -1.4 },
      { id: 'c3', type: 'commutator', gx: 2, gy: 0, ports: [1, 3], orientation: 1, rotorSpeed: 1.5 },
      { id: 'c4', type: 'commutator', gx: 3, gy: 0, ports: [2, 3], orientation: 1, rotorSpeed: -1.5 },
      { id: 'c5', type: 'commutator', gx: 3, gy: 1, ports: [0, 1], orientation: 3, rotorSpeed: 1.6 },
      { id: 'r1', type: 'relay', gx: 4, gy: 1, ports: [3] },
    ]),
  },
  {
    id: 5, world: 2, name: 'Narrow Passage',
    desc: 'Tight substation corridors force precise maneuvering around your 3-second shadow.',
    targetPower: 175, timeLimit: 105, rotorSpeed: 1.5, surgeInterval: 12, shadows: 1,
    arenaW: 1040, arenaH: 660, playerStart: { x: 140, y: 150 },
    walls: [
      { x: 290, y: 80, w: 34, h: 320 },
      { x: 520, y: 240, w: 34, h: 340 },
      { x: 730, y: 80, w: 34, h: 300 },
    ],
    circuit: () => buildCircuitFromGrid(5, 3, 210, 180, 150, [
      { id: 'g1', type: 'generator', gx: 0, gy: 0, ports: [2] },
      { id: 'c1', type: 'commutator', gx: 0, gy: 1, ports: [0, 2], orientation: 1, rotorSpeed: 1.5 },
      { id: 'c2', type: 'commutator', gx: 0, gy: 2, ports: [0, 1], orientation: 2, rotorSpeed: -1.5 },
      { id: 'c3', type: 'commutator', gx: 1, gy: 2, ports: [1, 3], orientation: 1, rotorSpeed: 1.6 },
      { id: 'c4', type: 'commutator', gx: 2, gy: 2, ports: [0, 3], orientation: 1, rotorSpeed: -1.6 },
      { id: 'c5', type: 'commutator', gx: 2, gy: 1, ports: [1, 2], orientation: 2, rotorSpeed: 1.7 },
      { id: 'c6', type: 'commutator', gx: 3, gy: 1, ports: [1, 3], orientation: 1, rotorSpeed: -1.5 },
      { id: 'r1', type: 'relay', gx: 4, gy: 1, ports: [3] },
    ]),
  },
  {
    id: 6, world: 2, name: 'Broken Circuit',
    desc: 'Repair multiple fractured conduit branches under shadow pursuit.',
    targetPower: 190, timeLimit: 110, rotorSpeed: 1.6, surgeInterval: 10, shadows: 1,
    arenaW: 1060, arenaH: 660, playerStart: { x: 160, y: 330 },
    walls: [
      { x: 410, y: 150, w: 120, h: 32 },
      { x: 410, y: 470, w: 120, h: 32 },
    ],
    circuit: () => buildCircuitFromGrid(5, 3, 220, 175, 145, [
      { id: 'g1', type: 'generator', gx: 0, gy: 1, ports: [1] },
      { id: 'c1', type: 'commutator', gx: 1, gy: 1, ports: [0, 2, 3], orientation: 1, rotorSpeed: 1.6 },
      { id: 'c2', type: 'commutator', gx: 1, gy: 0, ports: [1, 2], orientation: 3, rotorSpeed: -1.6 },
      { id: 'c3', type: 'commutator', gx: 2, gy: 0, ports: [1, 3], orientation: 1, rotorSpeed: 1.7 },
      { id: 'c4', type: 'commutator', gx: 3, gy: 0, ports: [2, 3], orientation: 2, rotorSpeed: -1.7 },
      { id: 'c5', type: 'commutator', gx: 1, gy: 2, ports: [0, 1], orientation: 1, rotorSpeed: 1.5 },
      { id: 'c6', type: 'commutator', gx: 2, gy: 2, ports: [1, 3], orientation: 1, rotorSpeed: -1.6 },
      { id: 'c7', type: 'commutator', gx: 3, gy: 2, ports: [0, 3], orientation: 2, rotorSpeed: 1.8 },
      { id: 'c8', type: 'commutator', gx: 3, gy: 1, ports: [0, 1, 2], orientation: 2, rotorSpeed: -1.6 },
      { id: 'r1', type: 'relay', gx: 4, gy: 1, ports: [3] },
    ]),
  },
  {
    id: 7, world: 3, name: 'High Voltage',
    desc: 'Faster rotor cycles and intense voltage surges across the main bus.',
    targetPower: 210, timeLimit: 110, rotorSpeed: 2.1, surgeInterval: 8.5, shadows: 1,
    arenaW: 1080, arenaH: 680, playerStart: { x: 160, y: 200 },
    walls: [
      { x: 350, y: 280, w: 90, h: 90 },
      { x: 640, y: 280, w: 90, h: 90 },
    ],
    circuit: () => buildCircuitFromGrid(5, 3, 220, 180, 150, [
      { id: 'g1', type: 'generator', gx: 0, gy: 0, ports: [1] },
      { id: 'c1', type: 'commutator', gx: 1, gy: 0, ports: [1, 2, 3], orientation: 2, rotorSpeed: 2.1 },
      { id: 'c2', type: 'commutator', gx: 2, gy: 0, ports: [1, 3], orientation: 1, rotorSpeed: -2.2 },
      { id: 'c3', type: 'commutator', gx: 3, gy: 0, ports: [2, 3], orientation: 1, rotorSpeed: 2.3 },
      { id: 'c4', type: 'commutator', gx: 3, gy: 1, ports: [0, 2], orientation: 1, rotorSpeed: -2.1 },
      { id: 'c5', type: 'commutator', gx: 3, gy: 2, ports: [1, 0], orientation: 2, rotorSpeed: 2.2 },
      { id: 'r1', type: 'relay', gx: 4, gy: 2, ports: [3] },
    ]),
  },
  {
    id: 8, world: 3, name: 'Double Relay',
    desc: 'Maintain direct current to TWO target relays simultaneously.',
    targetPower: 240, timeLimit: 115, rotorSpeed: 2.0, surgeInterval: 9, shadows: 1,
    arenaW: 1100, arenaH: 680, playerStart: { x: 170, y: 340 },
    walls: [{ x: 520, y: 290, w: 60, h: 100 }],
    circuit: () => buildCircuitFromGrid(5, 3, 220, 180, 150, [
      { id: 'g1', type: 'generator', gx: 0, gy: 1, ports: [1] },
      { id: 'c1', type: 'commutator', gx: 1, gy: 1, ports: [0, 2, 3], orientation: 1, rotorSpeed: 2.0 },
      { id: 'c2', type: 'commutator', gx: 1, gy: 0, ports: [1, 2], orientation: 2, rotorSpeed: -2.0 },
      { id: 'c3', type: 'commutator', gx: 2, gy: 0, ports: [1, 3], orientation: 1, rotorSpeed: 2.1 },
      { id: 'c4', type: 'commutator', gx: 3, gy: 0, ports: [1, 3], orientation: 1, rotorSpeed: -2.1 },
      { id: 'r1', type: 'relay', gx: 4, gy: 0, ports: [3] },
      { id: 'c5', type: 'commutator', gx: 1, gy: 2, ports: [0, 1], orientation: 2, rotorSpeed: 2.2 },
      { id: 'c6', type: 'commutator', gx: 2, gy: 2, ports: [1, 3], orientation: 1, rotorSpeed: -2.2 },
      { id: 'c7', type: 'commutator', gx: 3, gy: 2, ports: [1, 3], orientation: 1, rotorSpeed: 2.0 },
      { id: 'r2', type: 'relay', gx: 4, gy: 2, ports: [3] },
    ]),
  },
  {
    id: 9, world: 3, name: 'Shadow Trap',
    desc: 'Loops and choke points make your own 3-second trail a deadly snare.',
    targetPower: 250, timeLimit: 115, rotorSpeed: 2.2, surgeInterval: 8, shadows: 1,
    arenaW: 1100, arenaH: 700, playerStart: { x: 550, y: 580 },
    walls: [
      { x: 260, y: 200, w: 180, h: 30 },
      { x: 660, y: 200, w: 180, h: 30 },
      { x: 460, y: 420, w: 180, h: 30 },
    ],
    circuit: () => buildCircuitFromGrid(5, 3, 220, 190, 150, [
      { id: 'g1', type: 'generator', gx: 2, gy: 2, ports: [0] },
      { id: 'c1', type: 'commutator', gx: 2, gy: 1, ports: [1, 2, 3], orientation: 1, rotorSpeed: 2.2 },
      { id: 'c2', type: 'commutator', gx: 1, gy: 1, ports: [0, 1], orientation: 2, rotorSpeed: -2.2 },
      { id: 'c3', type: 'commutator', gx: 1, gy: 0, ports: [2, 3], orientation: 1, rotorSpeed: 2.3 },
      { id: 'r1', type: 'relay', gx: 0, gy: 0, ports: [1] },
      { id: 'c4', type: 'commutator', gx: 3, gy: 1, ports: [0, 3], orientation: 2, rotorSpeed: -2.3 },
      { id: 'c5', type: 'commutator', gx: 3, gy: 0, ports: [1, 2], orientation: 1, rotorSpeed: 2.4 },
      { id: 'r2', type: 'relay', gx: 4, gy: 0, ports: [3] },
    ]),
  },
  {
    id: 10, world: 4, name: 'Split Circuit',
    desc: 'Multiple parallel lanes fed by dual generators. Keep both active!',
    targetPower: 270, timeLimit: 120, rotorSpeed: 2.3, surgeInterval: 8, shadows: 1,
    arenaW: 1120, arenaH: 700, playerStart: { x: 160, y: 350 },
    walls: [
      { x: 440, y: 320, w: 240, h: 40 },
    ],
    circuit: () => buildCircuitFromGrid(5, 4, 220, 145, 140, [
      { id: 'g1', type: 'generator', gx: 0, gy: 0, ports: [1] },
      { id: 'c1', type: 'commutator', gx: 1, gy: 0, ports: [1, 3], orientation: 1, rotorSpeed: 2.3 },
      { id: 'c2', type: 'commutator', gx: 2, gy: 0, ports: [1, 3], orientation: 1, rotorSpeed: -2.4 },
      { id: 'c3', type: 'commutator', gx: 3, gy: 0, ports: [1, 3], orientation: 1, rotorSpeed: 2.3 },
      { id: 'r1', type: 'relay', gx: 4, gy: 0, ports: [3] },
      { id: 'g2', type: 'generator', gx: 0, gy: 3, ports: [1] },
      { id: 'c4', type: 'commutator', gx: 1, gy: 3, ports: [1, 3], orientation: 1, rotorSpeed: -2.3 },
      { id: 'c5', type: 'commutator', gx: 2, gy: 3, ports: [1, 3], orientation: 1, rotorSpeed: 2.5 },
      { id: 'c6', type: 'commutator', gx: 3, gy: 3, ports: [1, 3], orientation: 1, rotorSpeed: -2.4 },
      { id: 'r2', type: 'relay', gx: 4, gy: 3, ports: [3] },
    ]),
  },
  {
    id: 11, world: 4, name: 'Reactor Failure',
    desc: 'Simultaneous surge failures threaten core stability. React fast!',
    targetPower: 290, timeLimit: 120, rotorSpeed: 2.5, surgeInterval: 7, shadows: 1,
    arenaW: 1140, arenaH: 720, playerStart: { x: 160, y: 360 },
    walls: [
      { x: 350, y: 180, w: 40, h: 140 },
      { x: 750, y: 400, w: 40, h: 140 },
    ],
    circuit: () => buildCircuitFromGrid(5, 3, 230, 190, 155, [
      { id: 'g1', type: 'generator', gx: 0, gy: 1, ports: [1] },
      { id: 'c1', type: 'commutator', gx: 1, gy: 1, ports: [0, 1, 2, 3], orientation: 1, rotorSpeed: 2.5 },
      { id: 'c2', type: 'commutator', gx: 2, gy: 1, ports: [1, 3], orientation: 1, rotorSpeed: -2.6 },
      { id: 'c3', type: 'commutator', gx: 3, gy: 1, ports: [0, 2, 3], orientation: 2, rotorSpeed: 2.6 },
      { id: 'c4', type: 'commutator', gx: 3, gy: 0, ports: [1, 2], orientation: 1, rotorSpeed: -2.5 },
      { id: 'r1', type: 'relay', gx: 4, gy: 0, ports: [3] },
      { id: 'c5', type: 'commutator', gx: 3, gy: 2, ports: [0, 1], orientation: 2, rotorSpeed: 2.7 },
      { id: 'r2', type: 'relay', gx: 4, gy: 2, ports: [3] },
    ]),
  },
  {
    id: 12, world: 4, name: 'Plasma Rush',
    desc: 'Tighter countdown and high-speed rotors demand rapid brush flipping.',
    targetPower: 300, timeLimit: 90, rotorSpeed: 2.7, surgeInterval: 6.5, shadows: 1,
    arenaW: 1140, arenaH: 700, playerStart: { x: 160, y: 200 },
    walls: [{ x: 520, y: 260, w: 100, h: 180 }],
    circuit: () => buildCircuitFromGrid(5, 3, 230, 185, 155, [
      { id: 'g1', type: 'generator', gx: 0, gy: 0, ports: [1] },
      { id: 'c1', type: 'commutator', gx: 1, gy: 0, ports: [1, 2, 3], orientation: 1, rotorSpeed: 2.7 },
      { id: 'c2', type: 'commutator', gx: 2, gy: 0, ports: [1, 3], orientation: 1, rotorSpeed: -2.7 },
      { id: 'c3', type: 'commutator', gx: 3, gy: 0, ports: [2, 3], orientation: 2, rotorSpeed: 2.8 },
      { id: 'c4', type: 'commutator', gx: 3, gy: 1, ports: [0, 1], orientation: 2, rotorSpeed: -2.7 },
      { id: 'r1', type: 'relay', gx: 4, gy: 1, ports: [3] },
      { id: 'c5', type: 'commutator', gx: 1, gy: 1, ports: [0, 2], orientation: 1, rotorSpeed: 2.6 },
      { id: 'c6', type: 'commutator', gx: 1, gy: 2, ports: [0, 1], orientation: 2, rotorSpeed: -2.8 },
      { id: 'c7', type: 'commutator', gx: 2, gy: 2, ports: [1, 3], orientation: 1, rotorSpeed: 2.7 },
      { id: 'c8', type: 'commutator', gx: 3, gy: 2, ports: [1, 3], orientation: 1, rotorSpeed: -2.6 },
      { id: 'r2', type: 'relay', gx: 4, gy: 2, ports: [3] },
    ]),
  },
  {
    id: 13, world: 5, name: 'Shadow Twins',
    desc: 'TWO Shadow Hazards pursue your 3-second and 5-second movement echoes!',
    targetPower: 320, timeLimit: 120, rotorSpeed: 2.6, surgeInterval: 7.5, shadows: 2,
    arenaW: 1160, arenaH: 720, playerStart: { x: 160, y: 360 },
    walls: [
      { x: 380, y: 160, w: 36, h: 140 },
      { x: 740, y: 420, w: 36, h: 140 },
    ],
    circuit: () => buildCircuitFromGrid(5, 3, 240, 190, 155, [
      { id: 'g1', type: 'generator', gx: 0, gy: 1, ports: [1] },
      { id: 'c1', type: 'commutator', gx: 1, gy: 1, ports: [0, 2, 3], orientation: 2, rotorSpeed: 2.6 },
      { id: 'c2', type: 'commutator', gx: 1, gy: 0, ports: [1, 2], orientation: 1, rotorSpeed: -2.6 },
      { id: 'c3', type: 'commutator', gx: 2, gy: 0, ports: [1, 3], orientation: 1, rotorSpeed: 2.7 },
      { id: 'c4', type: 'commutator', gx: 3, gy: 0, ports: [1, 3], orientation: 2, rotorSpeed: -2.7 },
      { id: 'r1', type: 'relay', gx: 4, gy: 0, ports: [3] },
      { id: 'c5', type: 'commutator', gx: 1, gy: 2, ports: [0, 1], orientation: 1, rotorSpeed: 2.8 },
      { id: 'c6', type: 'commutator', gx: 2, gy: 2, ports: [1, 3], orientation: 1, rotorSpeed: -2.8 },
      { id: 'c7', type: 'commutator', gx: 3, gy: 2, ports: [1, 3], orientation: 1, rotorSpeed: 2.6 },
      { id: 'r2', type: 'relay', gx: 4, gy: 2, ports: [3] },
    ]),
  },
  {
    id: 14, world: 5, name: 'Infinite Voltage',
    desc: 'Combined surges, twin shadows, and triple-relay routing at maximum voltage.',
    targetPower: 360, timeLimit: 125, rotorSpeed: 2.9, surgeInterval: 6, shadows: 2,
    arenaW: 1180, arenaH: 740, playerStart: { x: 160, y: 370 },
    walls: [
      { x: 460, y: 170, w: 120, h: 30 },
      { x: 460, y: 530, w: 120, h: 30 },
    ],
    circuit: () => buildCircuitFromGrid(5, 3, 240, 200, 160, [
      { id: 'g1', type: 'generator', gx: 0, gy: 1, ports: [1] },
      { id: 'c1', type: 'commutator', gx: 1, gy: 1, ports: [0, 1, 2, 3], orientation: 1, rotorSpeed: 2.9 },
      { id: 'c2', type: 'commutator', gx: 2, gy: 1, ports: [1, 3], orientation: 1, rotorSpeed: -2.9 },
      { id: 'c3', type: 'commutator', gx: 3, gy: 1, ports: [1, 3], orientation: 1, rotorSpeed: 3.0 },
      { id: 'r2', type: 'relay', gx: 4, gy: 1, ports: [3] },
      { id: 'c4', type: 'commutator', gx: 1, gy: 0, ports: [1, 2], orientation: 2, rotorSpeed: -2.8 },
      { id: 'c5', type: 'commutator', gx: 2, gy: 0, ports: [1, 3], orientation: 1, rotorSpeed: 2.9 },
      { id: 'c6', type: 'commutator', gx: 3, gy: 0, ports: [1, 3], orientation: 1, rotorSpeed: -3.0 },
      { id: 'r1', type: 'relay', gx: 4, gy: 0, ports: [3] },
      { id: 'c7', type: 'commutator', gx: 1, gy: 2, ports: [0, 1], orientation: 2, rotorSpeed: 2.8 },
      { id: 'c8', type: 'commutator', gx: 2, gy: 2, ports: [1, 3], orientation: 1, rotorSpeed: -2.9 },
      { id: 'c9', type: 'commutator', gx: 3, gy: 2, ports: [1, 3], orientation: 1, rotorSpeed: 3.0 },
      { id: 'r3', type: 'relay', gx: 4, gy: 2, ports: [3] },
    ]),
  },
  {
    id: 15, world: 5, name: 'Master Commutator',
    desc: 'FINAL BOSS SUBSTATION: Stabilize the Grand Core against twin shadows and rapid surges.',
    targetPower: 420, timeLimit: 135, rotorSpeed: 3.2, surgeInterval: 5.5, shadows: 2,
    arenaW: 1220, arenaH: 760, playerStart: { x: 160, y: 380 },
    walls: [
      { x: 350, y: 150, w: 36, h: 140 },
      { x: 350, y: 470, w: 36, h: 140 },
      { x: 800, y: 150, w: 36, h: 140 },
      { x: 800, y: 470, w: 36, h: 140 },
    ],
    circuit: () => buildCircuitFromGrid(5, 3, 250, 200, 165, [
      { id: 'g1', type: 'generator', gx: 0, gy: 0, ports: [1] },
      { id: 'g2', type: 'generator', gx: 0, gy: 2, ports: [1] },
      { id: 'c1', type: 'commutator', gx: 1, gy: 0, ports: [1, 2, 3], orientation: 2, rotorSpeed: 3.2 },
      { id: 'c2', type: 'commutator', gx: 1, gy: 1, ports: [0, 1, 2], orientation: 1, rotorSpeed: -3.2 },
      { id: 'c3', type: 'commutator', gx: 1, gy: 2, ports: [0, 1, 3], orientation: 2, rotorSpeed: 3.1 },
      { id: 'c4', type: 'commutator', gx: 2, gy: 0, ports: [1, 3], orientation: 1, rotorSpeed: -3.3 },
      { id: 'c5', type: 'commutator', gx: 2, gy: 1, ports: [0, 1, 2, 3], orientation: 1, rotorSpeed: 3.4 },
      { id: 'c6', type: 'commutator', gx: 2, gy: 2, ports: [1, 3], orientation: 1, rotorSpeed: -3.3 },
      { id: 'c7', type: 'commutator', gx: 3, gy: 0, ports: [1, 3], orientation: 2, rotorSpeed: 3.2 },
      { id: 'c8', type: 'commutator', gx: 3, gy: 1, ports: [1, 3], orientation: 1, rotorSpeed: -3.2 },
      { id: 'c9', type: 'commutator', gx: 3, gy: 2, ports: [1, 3], orientation: 2, rotorSpeed: 3.3 },
      { id: 'r1', type: 'relay', gx: 4, gy: 0, ports: [3] },
      { id: 'r2', type: 'relay', gx: 4, gy: 1, ports: [3] },
      { id: 'r3', type: 'relay', gx: 4, gy: 2, ports: [3] },
    ]),
  },
];

export function getLevelConfig(id, mode = 'classic') {
  const base = LEVELS.find(l => l.id === id) || LEVELS[0];
  if (mode === 'time-attack') {
    return { ...base, timeLimit: Math.max(45, Math.round(base.timeLimit * 0.65)), name: `${base.name} [TIME ATTACK]` };
  }
  if (mode === 'shadow-challenge') {
    return { ...base, shadows: Math.max(2, base.shadows + 1), name: `${base.name} [SHADOW+]` };
  }
  if (mode === 'perfect-circuit') {
    return { ...base, perfectMode: true, name: `${base.name} [PERFECT]` };
  }
  return base;
}

export function getDailyChallengeConfig() {
  const dayNum = Math.floor(Date.now() / 86400000);
  const lvlId = (dayNum % 15) + 1;
  const base = LEVELS.find(l => l.id === lvlId) || LEVELS[4];
  return {
    ...base,
    name: `DAILY: ${base.name}`,
    shadows: Math.max(1, base.shadows),
    surgeInterval: base.surgeInterval > 0 ? Math.max(5, base.surgeInterval - 1.5) : 9,
    targetPower: Math.round(base.targetPower * 1.15),
  };
}
