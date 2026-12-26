import { useEffect, useRef } from 'react';

const BEAT_WIDTH = 250;
const SPEED = 190;
const GAP = 70;
const CHUNKS = 28;
const COLORS = { normal: '29,155,240', alert: '255,107,0' };

const bump = (x, center, width, height) => height * Math.exp(-(((x - center) / width) ** 2));

/** Satu siklus jantung (gelombang P, kompleks QRS, gelombang T), fase 0 sampai 1. */
const heartbeat = (phase) =>
  bump(phase, 0.24, 0.035, 0.11) -
  bump(phase, 0.375, 0.011, 0.14) +
  bump(phase, 0.41, 0.014, 1) -
  bump(phase, 0.447, 0.013, 0.3) +
  bump(phase, 0.64, 0.05, 0.2);

/** Garis EKG yang menyapu layar seperti monitor pasien. Nada "alert" mempercepat dan mengubah warnanya. */
export default function EcgMonitor({ tone = 'normal', className = '' }) {
  const canvasRef = useRef(null);
  const toneRef = useRef(tone);

  useEffect(() => {
    toneRef.current = tone;
  }, [tone]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let samples = [];
    let width = 0;
    let height = 0;
    let head = 0;
    let phase = 0;
    let last = 0;
    let frame = 0;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.lineJoin = 'round';
      const rgb = COLORS[toneRef.current];
      const span = width - (reduced ? 0 : GAP);
      const baseline = height * 0.72;
      const amplitude = height * 0.62;

      for (let c = 0; c < CHUNKS; c += 1) {
        const from = Math.floor((c / CHUNKS) * span);
        const to = Math.floor(((c + 1) / CHUNKS) * span);
        const alpha = reduced ? 0.8 : 0.12 + 0.88 * (c / CHUNKS) ** 1.6;
        ctx.beginPath();
        let previousX = -1;
        for (let i = from; i <= to; i += 1) {
          const x = (Math.floor(head) + (reduced ? 0 : GAP) + i) % width;
          const y = baseline - samples[x] * amplitude;
          if (previousX < 0 || x < previousX) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          previousX = x;
        }
        ctx.strokeStyle = `rgba(${rgb},${alpha * 0.16})`;
        ctx.lineWidth = 11;
        ctx.stroke();
        ctx.strokeStyle = `rgba(${rgb},${alpha})`;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }

      if (!reduced) {
        const x = Math.floor(head) % width;
        ctx.fillStyle = '#F8FAFC';
        ctx.beginPath();
        ctx.arc(x, baseline - samples[x] * amplitude, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(canvas.clientWidth));
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      samples = Array.from({ length: width }, (_, x) => heartbeat((x / BEAT_WIDTH) % 1));
      head = width * 0.62;
      phase = (head / BEAT_WIDTH) % 1;
      draw();
    };

    const tick = (time) => {
      const dt = Math.min(0.05, (time - (last || time)) / 1000);
      last = time;
      const fast = toneRef.current === 'alert';
      const next = head + dt * SPEED;
      for (let x = Math.floor(head) + 1; x <= Math.floor(next); x += 1) {
        phase = (phase + (fast ? 1.7 : 1) / BEAT_WIDTH) % 1;
        samples[x % width] = heartbeat(phase);
      }
      head = next % width;
      draw();
      frame = requestAnimationFrame(tick);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    if (!reduced) frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}
