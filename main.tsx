import React, { useRef, useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity,
  SlidersHorizontal,
  Timer,
  Pause,
  Play,
  RotateCcw,
  Sun,
  Moon,
  CarFront,
  Clock3,
  ChartNoAxesCombined,
  Expand,
  Shrink,
  AudioLines,
  ArrowUp,
  ArrowRight,
  ArrowDown,
  ArrowLeft,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import "@fontsource-variable/inter";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./style.css";
import { Simulation, colors, directions } from "./model";
import { draw } from "./scene";
const arrows = [ArrowUp, ArrowRight, ArrowDown, ArrowLeft];
function clock(t: number) {
  return [t / 60, t % 60]
    .map((v) => String(Math.floor(v)).padStart(2, "0"))
    .join(":");
}
function App() {
  const [sim, setSim] = useState(() => new Simulation());
  const [speed, setSpeed] = useState(1);
  const [running, setRunning] = useState(true);
  const [smart, setSmart] = useState(true);
  const [light, setLight] = useState(false);
  const [big, setBig] = useState(false);
  const [density, setDensity] = useState(sim.density);
  const [, refresh] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const j = smart ? sim.smart : sim.fixed;
  useEffect(() => {
    let previous = performance.now(),
      last = 0,
      frame = 0,
      acc = 0;
    function loop(now: number) {
      if (running) acc += Math.min(0.15, (now - previous) / 1000) * speed;
      previous = now;
      while (acc >= 1 / 30) {
        sim.tick(1 / 30);
        acc -= 1 / 30;
      }
      if (now - last >= 32) {
        draw(canvas.current!, j);
        last = now;
      }
      frame = requestAnimationFrame(loop);
    }
    frame = requestAnimationFrame(loop);
    const timer = setInterval(() => refresh((t) => t + 1), 200);
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") setBig(false);
    }
    window.addEventListener("keydown", escape);
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(timer);
      window.removeEventListener("keydown", escape);
    };
  }, [sim, j, running, speed]);
  function reset() {
    const next = new Simulation();
    next.density = [...density];
    setSim(next);
  }
  return (
    <div className={light ? "app light" : "app"}>
      <header>
        <div className="wrap top">
          <div className="brand">
            <span className="logo">
              <AudioLines size={25} />
            </span>
            Traffic Intelligence
          </div>
          <div className="tools">
            <span className="desktop">
              <Clock3 size={15} /> {clock(j.time)}
            </span>
            <button aria-label="Ganti tema" onClick={() => setLight(!light)}>
              {light ? <Moon /> : <Sun />}
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        <div className="intro">
          <h1>Simulasi Lalu Lintas</h1>
          <p>Atur arus kendaraan dan bandingkan kinerja lampu lalu lintas.</p>
        </div>
        <div className="layout">
          <section className={"view " + (big ? "big" : "")}>
            <div className="bar">
              <h2>
                <Activity />
                Persimpangan
              </h2>
              <div className="tools">
                <small className={running ? "live" : ""}>
                  ● {running ? "LIVE" : "JEDA"}
                </small>
                <button
                  aria-label="Ubah ukuran peta"
                  onClick={() => setBig(!big)}
                >
                  {big ? <Shrink /> : <Expand />}
                </button>
              </div>
            </div>
            <div className="scene">
              <canvas
                ref={canvas}
                aria-label="Simulasi antrean mobil empat arah"
              />
              {directions.map((d, i) => (
                <span key={d} className={"dir d" + i}>
                  {d}
                </span>
              ))}
              <span
                className="count"
                style={{ color: j.remaining <= 3 ? "#ffc865" : "#46efb2" }}
              >
                {Math.ceil(j.remaining)}s
              </span>
            </div>
            <div className="controls">
              <button className="primary" onClick={() => setRunning(!running)}>
                {running ? (
                  <Pause fill="currentColor" />
                ) : (
                  <Play fill="currentColor" />
                )}
                {running ? "Jeda" : "Mulai"}
              </button>
              <button
                aria-label="Ulangi simulasi"
                title="Ulangi simulasi"
                onClick={reset}
              >
                <RotateCcw />
              </button>
              <span className="time">{clock(j.time)}</span>
              <div className="switch">
                {[1, 2, 5].map((s) => (
                  <button
                    key={s}
                    aria-pressed={s === speed}
                    onClick={() => setSpeed(s)}
                  >
                    {s}×
                  </button>
                ))}
              </div>
            </div>
          </section>
          <section className="settings">
            <div className="bar">
              <h2>
                <SlidersHorizontal />
                Kontrol Simulasi
              </h2>
            </div>
            <div className="pad">
              <h3>Mode lampu</h3>
              <div className="switch">
                {["Tetap", "Adaptif"].map((m, i) => (
                  <button
                    key={m}
                    aria-pressed={smart === !!i}
                    onClick={() => setSmart(!!i)}
                  >
                    {i ? <ChartNoAxesCombined /> : <Timer />}
                    {m}
                  </button>
                ))}
              </div>
              <p>
                {smart
                  ? "Durasi hijau mengikuti panjang antrean."
                  : "Durasi hijau selalu 15 detik per giliran."}
              </p>
              <hr />
              <h3>Kepadatan kendaraan</h3>
              {directions.map((d, i) => {
                const Icon = arrows[i];
                return (
                  <label
                    key={d}
                    style={
                      {
                        "--color": colors[i],
                        "--level": density[i] + "%",
                      } as React.CSSProperties
                    }
                  >
                    <span>
                      <Icon />
                      {d}
                      <b>{density[i]}%</b>
                    </span>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      aria-label={d}
                      value={density[i]}
                      onChange={(e) => {
                        const next = [...density];
                        next[i] = +e.target.value;
                        sim.density = next;
                        setDensity(next);
                      }}
                    />
                  </label>
                );
              })}
            </div>
          </section>
          <section className="chart">
            <div className="bar">
              <h2>
                <ChartNoAxesCombined />
                Panjang Antrean
              </h2>
              <span>60 detik terakhir</span>
            </div>
            <div className="legend">
              {directions.map((d, i) => (
                <span key={d}>
                  <i style={{ background: colors[i] }} />
                  {d} · {j.queues[i]}
                </span>
              ))}
            </div>
            <ResponsiveContainer width="100%" height={174}>
              <LineChart
                data={[...j.history]}
                margin={{ left: 0, right: 25, top: 12, bottom: 4 }}
              >
                <CartesianGrid
                  vertical={false}
                  stroke="var(--border)"
                  strokeDasharray="4 4"
                />
                <XAxis
                  type="number"
                  dataKey="0"
                  domain={[
                    Math.max(0, Math.floor(j.time) - 60),
                    Math.max(60, Math.floor(j.time)),
                  ]}
                  tickFormatter={(v) => v + "s"}
                  stroke="var(--muted)"
                  tickLine={false}
                />
                <YAxis
                  width={38}
                  allowDecimals={false}
                  domain={[0, "auto"]}
                  stroke="var(--muted)"
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--card)",
                    borderColor: "var(--border)",
                  }}
                  labelFormatter={(v) => v + " s"}
                />
                {directions.map((d, i) => (
                  <Line
                    name={d}
                    key={d}
                    dataKey={String(i + 1)}
                    stroke={colors[i]}
                    strokeWidth={2}
                    dot={false}
                    isAnimationActive={false}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </section>
          <section className="results">
            <div className="bar">
              <h2>
                <CarFront />
                Perbandingan Mode
              </h2>
            </div>
            <div className="pad">
              <table>
                <thead>
                  <tr>
                    <th>Metrik</th>
                    <th>Tetap</th>
                    <th>Adaptif</th>
                  </tr>
                </thead>
                <tbody>
                  {["Antrean", "Mobil lewat", "Total tunggu"].map((m, i) => (
                    <tr key={m}>
                      <td>{m}</td>
                      {[sim.fixed, sim.smart].map((x) => (
                        <td
                          key={String(x.adaptive)}
                          className={x === j ? "selected" : ""}
                        >
                          {
                            [
                              x.queues.reduce((a, b) => a + b),
                              x.passed,
                              Math.round(x.wait) + " s",
                            ][i]
                          }
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              <p>
                Kedua mode menerima kendaraan yang sama. Waktu tunggu
                dijumlahkan untuk semua mobil.
              </p>
            </div>
          </section>
        </div>
        <footer>
          Traffic Intelligence · Simulasi edukatif oleh{" "}
          <a href="https://github.com/rrasa/traffic-intelligence">
            Rasya Pratama ↗
          </a>
        </footer>
      </main>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
