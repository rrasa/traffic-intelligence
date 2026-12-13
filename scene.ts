import type { Junction } from "./model";
const paint = [
  "#4ca5ff",
  "#fafafa",
  "#ef5964",
  "#fbb746",
  "#92a8bf",
  "#c49bff",
  "#4fd9b3",
];
export function draw(canvas: HTMLCanvasElement, j: Junction) {
  const c = canvas.getContext("2d")!;
  const w = canvas.clientWidth,
    h = canvas.clientHeight,
    dpr = Math.min(devicePixelRatio, 2);
  if (
    canvas.width !== Math.round(w * dpr) ||
    canvas.height !== Math.round(h * dpr)
  ) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const scale = Math.min(w / 405, h / 465) * dpr;
  c.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2);
  function box(
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
    r = 0,
  ) {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  }
  function dot(x: number, y: number, r: number, color: string) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
  function glow(x: number, y: number, r: number, color: string) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "transparent");
    c.fillStyle = g;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  box(-1200, -600, 2400, 1200, "#0e1b28");
  for (let x = -1200; x <= 1200; x += 26) box(x, -600, 0.6, 1200, "#1a2b39");
  for (let y = -600; y <= 600; y += 26) box(-1200, y, 2400, 0.6, "#1a2b39");
  for (let d = 0; d < 4; d++) {
    c.save();
    c.rotate((d * Math.PI) / 2);
    box(54, 54, 950, 950, "#314558", 22);
    box(56, 56, 950, 950, "#1b2b3b", 21);
    box(67, 67, 950, 950, "#0c1b27", 18);
    for (let i = 0; i < 6; i++)
      for (let k = 0; k < 4; k++) {
        const x = 113 + i * 105,
          y = 111 + k * 89;
        box(x - 5, y - 5, 95, 80, "#091522", 6);
        box(x, y, 85, 70, "#2a4153", 4);
        box(x + 1, y + 2, 83, 68, "#162637", 4);
        box(x + 6, y + 7, 73, 55, "#1d3042", 2);
        for (let m = 0; m < 7; m++)
          box(
            x + 6 + m * 11,
            y + 66,
            6,
            2,
            (m + d + k) % 3 ? "#335569" : "#63c4db",
          );
        for (let m = 0; m < 2; m++) {
          box(x + 12 + m * 19, y + 13, 15, 17, "#101d2b", 2);
          dot(x + 19 + m * 19, y + 21, 5, "#30475a");
        }
        box(x + 50, y + 23, 22, 28, "#142436", 2);
      }
    for (let i = 0; i < 13; i++) {
      const p = 120 + i * 37;
      for (const [x, y] of [
        [p, 83],
        [83, p],
      ]) {
        dot(x + 2, y + 4, 12, "#07151d");
        dot(x, y, 11, "#113338");
        dot(x - 2, y - 2, 8, "#19504a");
        dot(x - 4, y - 5, 4, "#236459");
      }
      if (i % 3 === 0) {
        glow(p, 60, 36, "#60c6ff32");
        box(p - 4, 58, 8, 2, "#a0dfff");
      }
    }
    c.restore();
  }
  box(-1100, -54, 2200, 108, "#273343");
  box(-54, -600, 108, 1200, "#273343");
  for (let d = 0; d < 4; d++) {
    c.save();
    c.rotate((d * Math.PI) / 2);
    for (const x of [-2, 2]) box(x, -600, 1, 521, "#e9b752");
    for (const x of [-51, 50]) box(x, -600, 1, 534, "#748699");
    for (let y = -106; y > -600; y -= 24)
      for (const x of [-26, 26]) box(x, y, 1.5, 11, "#9aaabd");
    for (let x = -47; x < 50; x += 8) box(x, -74, 4.5, 14, "#bbc6d2");
    box(3, -81, 47, 2, "#ecf5ff");
    for (const x of [14, 38]) {
      box(x - 1, -160, 2, 16, "#c2cddb");
      c.fillStyle = "#c2cddb";
      c.beginPath();
      c.moveTo(x - 5, -147);
      c.lineTo(x + 5, -147);
      c.lineTo(x, -139);
      c.fill();
    }
    for (const car of j.lanes[d]) {
      const y = -car.x,
        x = 14;
      if (Math.abs(y) > 540) continue;
      box(x - 7, y - 12, 15, 27, "#06121c", 4);
      glow(x, y + 14, 16, "#e5f6ff44");
      box(x - 6.5, y - 12, 13, 25, paint[car.color], 3);
      box(x - 5.5, y - 8, 11, 16, "#091b2c", 2);
      box(x - 4.7, y - 5, 9.4, 8, paint[car.color], 1);
      for (const dx of [-5, 2]) {
        box(x + dx, y + 10, 3, 2, "#f4ffff");
        box(x + dx, y - 12, 3, 2, "#ff394d");
      }
    }
    const green = d % 2 === j.axis;
    const active = green ? (j.remaining <= 3 ? 1 : 2) : 0;
    const light = ["#ff485d", "#ffbf46", "#26f3a2"][active];
    glow(75, -78, 42, light + "50");
    box(57, -88, 47, 22, "#536173", 7);
    box(58, -87, 45, 20, "#080f1a", 6);
    for (let i = 0; i < 3; i++)
      dot(67 + 13 * i, -77, 4.6, i === active ? light : "#2a3543");
    glow(67 + 13 * active, -77, 15, light + "99");
    c.restore();
  }
}
