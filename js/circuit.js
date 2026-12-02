// Graph-Based Plasma-Conduit Commutator Circuit Engine

// Directions: 0 = Up, 1 = Right, 2 = Down, 3 = Left
export const DIRS = [
  { dx: 0, dy: -1, opp: 2 },
  { dx: 1, dy: 0, opp: 3 },
  { dx: 0, dy: 1, opp: 0 },
  { dx: -1, dy: 0, opp: 1 },
];

/**
 * Node types:
 * - 'generator': Always outputs current on its configured ports
 * - 'commutator': Spinning rotor + flippable brush contact (player flips orientation)
 * - 'junction': Fixed relay hub
 * - 'relay': Target Relay that must be energized to generate Power Output
 */
export class CircuitGraph {
  constructor(nodes, edges) {
    // nodes: [{ id, type, x, y, ports: [0,1,2,3], orientation: 0, rotorSpeed: 0, locked: false, label }]
    // edges: [{ a, b, dirA, dirB }] (dirA is port index from a->b, dirB is port index from b->a)
    this.nodes = nodes.map(n => ({
      ...n,
      orientation: n.orientation ?? 0,
      rotorAngle: Math.random() * Math.PI * 2,
      rotorSpeed: n.rotorSpeed ?? 0,
      energized: false,
      flipAnim: 0,
      shortedTimer: 0,
    }));
    this.nodeMap = new Map(this.nodes.map(n => [n.id, n]));
    this.edges = edges.map((e, i) => ({
      ...e,
      id: `e_${i}`,
      energized: false,
      flowPhase: Math.random(),
    }));
    this.activeRelays = 0;
    this.totalRelays = this.nodes.filter(n => n.type === 'relay').length;
    this.voltage = 0;
    this.evaluate();
  }

  getActivePorts(node) {
    if (node.shortedTimer > 0) return [];
    const base = node.basePorts || node.ports || [0, 1, 2, 3];
    if (node.type === 'generator' || node.type === 'relay' || node.type === 'junction') {
      return base;
    }
    // Commutator rotates its basePorts by orientation (0..3)
    return base.map(p => (p + node.orientation) % 4);
  }

  flipCommutator(nodeId) {
    const node = this.nodeMap.get(nodeId);
    if (!node || node.type !== 'commutator') return false;
    node.orientation = (node.orientation + 1) % 4;
    node.flipAnim = 1.0;
    this.evaluate();
    return node.energized;
  }

  scrambleRandomCommutator() {
    const comms = this.nodes.filter(n => n.type === 'commutator' && !n.locked);
    if (comms.length === 0) return null;
    const pick = comms[Math.floor(Math.random() * comms.length)];
    pick.orientation = (pick.orientation + 1 + Math.floor(Math.random() * 2)) % 4;
    pick.flipAnim = 1.0;
    this.evaluate();
    return pick;
  }

  update(dt, rotorMultiplier = 1.0) {
    for (const node of this.nodes) {
      if (node.flipAnim > 0) node.flipAnim = Math.max(0, node.flipAnim - dt * 5);
      if (node.shortedTimer > 0) {
        node.shortedTimer = Math.max(0, node.shortedTimer - dt);
        if (node.shortedTimer === 0) this.evaluate();
      }
      if (node.type === 'commutator' && node.rotorSpeed !== 0) {
        node.rotorAngle += node.rotorSpeed * rotorMultiplier * dt;
      }
    }
    for (const edge of this.edges) {
      if (edge.energized) {
        edge.flowPhase = (edge.flowPhase + dt * 1.8) % 1;
      }
    }
  }

  evaluate() {
    for (const n of this.nodes) n.energized = false;
    for (const e of this.edges) e.energized = false;

    const queue = [];
    for (const n of this.nodes) {
      if (n.type === 'generator') {
        n.energized = true;
        queue.push(n);
      }
    }

    while (queue.length > 0) {
      const curr = queue.shift();
      const currPorts = this.getActivePorts(curr);

      for (const edge of this.edges) {
        let neighbor = null;
        let myDir = -1;
        let theirDir = -1;

        if (edge.a === curr.id) {
          neighbor = this.nodeMap.get(edge.b);
          myDir = edge.dirA;
          theirDir = edge.dirB;
        } else if (edge.b === curr.id) {
          neighbor = this.nodeMap.get(edge.a);
          myDir = edge.dirB;
          theirDir = edge.dirA;
        }

        if (!neighbor) continue;
        const theirPorts = this.getActivePorts(neighbor);

        if (currPorts.includes(myDir) && theirPorts.includes(theirDir)) {
          edge.energized = true;
          if (!neighbor.energized) {
            neighbor.energized = true;
            queue.push(neighbor);
          }
        }
      }
    }

    this.activeRelays = this.nodes.filter(n => n.type === 'relay' && n.energized).length;
    const energizedNodes = this.nodes.filter(n => n.energized).length;
    this.voltage = this.activeRelays > 0
      ? Math.round(120 + (this.activeRelays / Math.max(1, this.totalRelays)) * 240 + energizedNodes * 15)
      : Math.round(energizedNodes * 20);
  }
}

/**
 * Helper to build a clean grid-aligned circuit layout into world coordinates
 */
export function buildCircuitFromGrid(gridW, gridH, originX, originY, cellSize, specs) {
  const nodes = specs.map(s => ({
    ...s,
    x: originX + s.gx * cellSize,
    y: originY + s.gy * cellSize,
    basePorts: s.ports ? [...s.ports] : [0, 1, 2, 3],
  }));

  const byGrid = new Map(nodes.map(n => [`${n.gx},${n.gy}`, n]));
  const edges = [];

  for (const n of nodes) {
    // Only connect Right (1) and Down (2) to avoid duplicate edges
    const right = byGrid.get(`${n.gx + 1},${n.gy}`);
    if (right) {
      edges.push({ a: n.id, b: right.id, dirA: 1, dirB: 3 });
    }
    const down = byGrid.get(`${n.gx},${n.gy + 1}`);
    if (down) {
      edges.push({ a: n.id, b: down.id, dirA: 2, dirB: 0 });
    }
  }

  return new CircuitGraph(nodes, edges);
}
