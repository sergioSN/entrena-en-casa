// @linked docs/specs/2026-12-05-entrena-en-casa-design.md
export class SessionClock {
  constructor(steps, now = () => performance.now()) {
    if (!steps.length || steps.some(step => !Number.isFinite(step.seconds) || step.seconds <= 0)) throw new TypeError('Lista de intervalos no válida');
    this.steps = steps;
    this.now = now;
    this.index = 0;
    this.remainingMs = steps[0].seconds * 1000;
    this.deadline = 0;
    this.status = 'ready';
  }

  start() {
    if (this.status === 'ready' || this.status === 'paused') {
      this.deadline = this.now() + this.remainingMs;
      this.status = 'running';
    }
    return this.snapshot();
  }

  pause() {
    this.tick();
    if (this.status === 'running') this.status = 'paused';
    return this.snapshot();
  }

  tick() {
    if (this.status !== 'running') return this.snapshot();
    const now = this.now();
    // A delayed frame advances against the previous deadline, not callback timing.
    while (this.status === 'running' && now >= this.deadline) this.advance(this.deadline);
    if (this.status === 'running') this.remainingMs = this.deadline - now;
    return this.snapshot();
  }

  skip() {
    if (this.status !== 'finished') this.advance(this.now());
    return this.snapshot();
  }

  advance(at) {
    this.index += 1;
    if (this.index >= this.steps.length) {
      this.remainingMs = 0;
      this.status = 'finished';
      return;
    }
    this.remainingMs = this.steps[this.index].seconds * 1000;
    if (this.status === 'running') this.deadline = at + this.remainingMs;
  }

  snapshot() {
    return {
      status: this.status,
      index: this.index,
      step: this.steps[this.index] ?? null,
      seconds: this.remainingMs / 1000,
      totalSeconds: this.remainingMs / 1000 + this.steps.slice(this.index + 1).reduce((sum, step) => sum + step.seconds, 0),
    };
  }
}
