// Verlet-integrated string grid, pinned at top edge, mouse-reactive.
class CordPhysics {
  constructor({ width, height, anchorY, cordCount, pointsPerCord, restLength }) {
    this.width = width;
    this.height = height;
    this.gravity = 0.35;
    this.friction = 0.985;
    this.pullRadius = 90;
    this.pullForce = 1.6;
    this.iterations = 3;
    this.restLength = restLength;
    this.cords = [];

    const spacing = width / (cordCount - 1);
    for (let c = 0; c < cordCount; c++) {
      const anchorX = c * spacing;
      const points = [];
      for (let p = 0; p < pointsPerCord; p++) {
        const y = anchorY + p * restLength;
        points.push({ x: anchorX, y, oldX: anchorX, oldY: y, pinned: p === 0 });
      }
      this.cords.push(points);
    }
  }

  setDensity(cordCount) {
    const spacing = this.width / (cordCount - 1);
    const anchorY = this.cords[0][0].y;
    const pointsPerCord = this.cords[0].length;
    this.cords = [];
    for (let c = 0; c < cordCount; c++) {
      const anchorX = c * spacing;
      const points = [];
      for (let p = 0; p < pointsPerCord; p++) {
        const y = anchorY + p * this.restLength;
        points.push({ x: anchorX, y, oldX: anchorX, oldY: y, pinned: p === 0 });
      }
      this.cords.push(points);
    }
  }

  applyCursor(mouseX, mouseY, hasMouse) {
    if (!hasMouse) return;
    for (const cord of this.cords) {
      for (const point of cord) {
        if (point.pinned) continue;
        const dx = point.x - mouseX;
        const dy = point.y - mouseY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < this.pullRadius && dist > 0.001) {
          const force = (1 - dist / this.pullRadius) * this.pullForce;
          point.x += (dx / dist) * force;
          point.y += (dy / dist) * force;
        }
      }
    }
  }

  step() {
    for (const cord of this.cords) {
      for (const point of cord) {
        if (point.pinned) continue;
        const vx = (point.x - point.oldX) * this.friction;
        const vy = (point.y - point.oldY) * this.friction;
        point.oldX = point.x;
        point.oldY = point.y;
        point.x += vx;
        point.y += vy + this.gravity;
      }
    }
    for (let i = 0; i < this.iterations; i++) this.satisfyConstraints();
  }

  satisfyConstraints() {
    for (const cord of this.cords) {
      for (let i = 0; i < cord.length - 1; i++) {
        const a = cord[i];
        const b = cord[i + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 0.0001;
        const diff = (dist - this.restLength) / dist;
        const offX = dx * 0.5 * diff;
        const offY = dy * 0.5 * diff;
        if (!a.pinned) { a.x += offX; a.y += offY; }
        if (!b.pinned) { b.x -= offX; b.y -= offY; }
      }
    }
  }

  draw(ctx, color) {
    ctx.clearRect(0, 0, this.width, this.height);
    ctx.fillStyle = color;
    const dotsPerSegment = 4;
    const dotRadius = 1.1;
    for (const cord of this.cords) {
      for (let i = 0; i < cord.length - 1; i++) {
        const a = cord[i];
        const b = cord[i + 1];
        for (let s = 0; s < dotsPerSegment; s++) {
          const t = s / dotsPerSegment;
          const x = a.x + (b.x - a.x) * t;
          const y = a.y + (b.y - a.y) * t;
          ctx.beginPath();
          ctx.arc(x, y, dotRadius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      const last = cord[cord.length - 1];
      ctx.beginPath();
      ctx.arc(last.x, last.y, dotRadius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

window.CordPhysics = CordPhysics;