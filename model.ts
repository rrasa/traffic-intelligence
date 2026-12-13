export const directions = ["Utara", "Timur", "Selatan", "Barat"];
export const colors = ["#36dafa", "#aa8aff", "#ffb85c", "#40dfac"];
export type Car = { x: number; color: number; stopped: boolean };
export class Junction {
  lanes: Car[][] = Array.from({ length: 4 }, () => []);
  time = 0;
  axis = 0;
  remaining = 18;
  passed = 0;
  wait = 0;
  history: number[][] = [];
  constructor(public adaptive: boolean) {
    this.lanes.forEach((lane, d) => {
      for (let j = 0; j < [4, 6, 3, 5][d]; j++)
        lane.push({ x: 91 + j * 36, color: (d * 3 + j) % 7, stopped: false });
    });
    this.record();
  }
  get queues() {
    return this.lanes.map((l) => l.filter((c) => c.stopped).length);
  }
  record() {
    this.history.push([Math.round(this.time), ...this.queues]);
    if (this.history.length > 61) this.history.shift();
  }
  tick(dt: number, arrivals: number[], color: number) {
    const before = Math.floor(this.time);
    this.time += dt;
    this.remaining -= dt;
    if (this.remaining <= 0) {
      this.axis = 1 - this.axis;
      const q = this.queues;
      this.remaining = this.adaptive
        ? Math.min(
            32,
            Math.max(8, 5 + 2 * Math.max(q[this.axis], q[this.axis + 2])),
          )
        : 18;
    }
    this.lanes.forEach((lane, d) => {
      if (arrivals.includes(d))
        lane.push({
          x: Math.max(510, (lane.at(-1)?.x ?? 0) + 34),
          color,
          stopped: false,
        });
      let limit = -Infinity;
      for (const car of lane) {
        const red = d % 2 !== this.axis || this.remaining <= 3;
        const stop = red && car.x >= 91 ? 91 : -Infinity;
        const next = Math.max(stop, limit, car.x - 83 * dt);
        car.stopped = next === car.x;
        if (car.stopped) this.wait += dt;
        if (car.x >= 91 && next < 91) this.passed++;
        car.x = next;
        limit = next + 34;
      }
      while (lane.length && lane[0].x < -540) lane.shift();
    });
    if (Math.floor(this.time) !== before) this.record();
  }
}
export class Simulation {
  fixed = new Junction(false);
  smart = new Junction(true);
  density = [45, 68, 40, 55];
  seed = 101;
  random() {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }
  tick(dt: number) {
    const arrivals: number[] = [];
    this.density.forEach((n, i) => {
      if (this.random() < n * 0.009 * dt) arrivals.push(i);
    });
    const color = Math.floor(this.random() * 7);
    this.fixed.tick(dt, arrivals, color);
    this.smart.tick(dt, arrivals, color);
  }
}
