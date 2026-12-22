// Погода на уровне (map.weather в карте уровня): дождь или снег. Только вид, на правила не влияет.
//   rain — косые струи капель, круги от капель на асфальте и газонах, карта чуть темнее и холоднее;
//          на ночной карте (map.night) струи светлее, а иногда вдалеке беззвучно сверкает молния;
//   snow — снежинки трёх размеров: ближние крупнее и падают быстрее, все покачиваются на ветру;
//          карта чуть светлее, как в морозный день.
// Капли и снег рисуются на одном canvas поверх автобусов и машин, нажатия проходят насквозь.
// На паузе и после конца уровня всё замирает. Если в системе включено «Уменьшить движение» —
// капли и снег нарисованы один раз и стоят.
import { useEffect, useRef } from 'react';

const W = 844, H = 390;
const R = (a, b) => a + Math.random() * (b - a);

// оттенок карты: дождь — серо-синий (умножение), снег — морозная дымка (поверх).
// Кладётся сразу над дорогами и домами (MapLayer), под табличками, машинами и людьми — они остаются яркими.
export const TINT = {
  rain: { background: 'rgba(70,90,124,.3)', mixBlendMode: 'multiply' },
  rainNight: { background: 'rgba(60,80,120,.18)', mixBlendMode: 'multiply' },
  snow: { background: 'linear-gradient(rgba(238,245,255,.36),rgba(226,236,250,.24))' },
};

function makeRain(night) {
  const drops = Array.from({ length: 230 }, () => newDrop(true));
  const rings = [];
  // ветер слегка слева направо: струя наклонена
  const WIND = 0.28;
  function newDrop(any) {
    const z = Math.random();             // 0 — дальняя (тонкая, медленная), 1 — ближняя
    return { x: R(-60, W), y: any ? R(-40, H) : R(-80, -10), z, len: 9 + z * 13, v: 520 + z * 420, land: R(20, H + 10) };
  }
  let flash = 0, nextFlash = night ? R(9, 18) : Infinity;
  return {
    step(dt) {
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        d.y += d.v * dt; d.x += d.v * WIND * dt;
        if (d.y > d.land) {
          // капля упала: на земле расходится круг
          if (rings.length < 60 && Math.random() < 0.55) rings.push({ x: d.x, y: d.y, t: 0, life: R(0.35, 0.6), r: R(3.5, 6.5) });
          drops[i] = newDrop(false);
        }
      }
      for (let i = rings.length - 1; i >= 0; i--) { rings[i].t += dt; if (rings[i].t > rings[i].life) rings.splice(i, 1); }
      nextFlash -= dt;
      if (nextFlash <= 0) { flash = 1; nextFlash = R(16, 32); }
      flash = Math.max(0, flash - dt * 2.2);
    },
    draw(c) {
      c.clearRect(0, 0, W, H);
      // круги на земле
      c.lineWidth = 1.1;
      for (const r of rings) {
        const k = r.t / r.life, a = (1 - k) * (night ? 0.65 : 0.6);
        c.strokeStyle = night ? `rgba(200,215,255,${a})` : `rgba(235,242,255,${a})`;
        // радиус не меньше нуля: при подтормаживании кадра k бывает отрицательным, и ellipse падает с ошибкой
        const rr = Math.max(0, r.r * (0.3 + k));
        c.beginPath(); c.ellipse(r.x, r.y, rr, rr * 0.55, 0, 0, Math.PI * 2); c.stroke();
      }
      // струи
      c.lineCap = 'round';
      for (const d of drops) {
        const a = 0.32 + d.z * 0.4;
        c.strokeStyle = night ? `rgba(190,210,255,${a})` : `rgba(225,236,250,${a})`;
        c.lineWidth = 0.7 + d.z * 0.9;
        c.beginPath(); c.moveTo(d.x, d.y); c.lineTo(d.x - d.len * WIND, d.y - d.len); c.stroke();
      }
      // молния: короткая двойная вспышка, мягкая
      if (flash > 0) {
        const a = (flash > 0.6 ? flash : flash * (flash > 0.3 ? 0.4 : 1)) * 0.22;
        c.fillStyle = `rgba(220,230,255,${a})`; c.fillRect(0, 0, W, H);
      }
    },
  };
}

// снежинка — мягкий белый кружок, рисуется один раз и потом только копируется
let flakeImg = null;
function FLAKE() {
  if (flakeImg) return flakeImg;
  const el = document.createElement('canvas'); el.width = el.height = 32;
  const c = el.getContext('2d'), g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,.95)'); g.addColorStop(0.7, 'rgba(150,170,200,.35)'); g.addColorStop(1, 'rgba(150,170,200,0)');
  c.fillStyle = g; c.fillRect(0, 0, 32, 32);
  return (flakeImg = el);
}

function makeSnow() {
  const flakes = Array.from({ length: 170 }, () => newFlake(true));
  function newFlake(any) {
    const z = Math.random() ** 1.6;      // больше дальних мелких, меньше ближних крупных
    return { x: R(-20, W + 20), y: any ? R(-10, H) : R(-30, -6), z, r: 1.8 + z * 4, v: 22 + z * 46, ph: R(0, 6.3), sw: R(0.6, 1.4) };
  }
  let t = 0;
  return {
    step(dt) {
      t += dt;
      // ветер то сильнее, то слабее
      const wind = 14 + Math.sin(t * 0.35) * 12;
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.v * dt; f.x += (wind * (0.5 + f.z) + Math.sin(t * f.sw + f.ph) * 16) * dt;
        if (f.y > H + 8 || f.x > W + 24) flakes[i] = newFlake(false);
        if (f.x > W + 24) flakes[i].x = R(-40, W * 0.6);
      }
    },
    draw(c) {
      c.clearRect(0, 0, W, H);
      for (const f of flakes) {
        c.globalAlpha = 0.7 + f.z * 0.3;
        c.drawImage(FLAKE(), f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
      }
      c.globalAlpha = 1;
    },
  };
}

// оттенок карты для погоды (или null)
export const tintOf = (kind, night) => kind ? TINT[kind === 'rain' && night ? 'rainNight' : kind] || null : null;

export default function Weather({ g }) {
  const kind = g?.weather, night = !!g?.nightOn, run = !!g?.weatherRun, key = g?.weatherKey;
  const canvas = useRef(null), sim = useRef(null), raf = useRef(0);

  // новый уровень или другая погода — новые капли
  useEffect(() => {
    const el = canvas.current;
    if (!kind || !el) { sim.current = null; return; }
    const k = Math.min(2, window.devicePixelRatio || 1);
    el.width = W * k; el.height = H * k;
    const c = el.getContext('2d'); if (!c) return;
    c.setTransform(k, 0, 0, k, 0, 0);
    const s = kind === 'snow' ? makeSnow() : makeRain(night);
    // сразу «середина» дождя: капли уже падают, круги уже есть
    for (let i = 0; i < 30; i++) s.step(1 / 30);
    s.draw(c);
    sim.current = { s, c };
  }, [kind, night, key]);

  // анимация: только пока идёт игра
  useEffect(() => {
    if (!kind || !run || !sim.current) return;
    const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) return;
    let last = performance.now();
    const frame = now => {
      const cur = sim.current; if (!cur) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      cur.s.step(dt); cur.s.draw(cur.c);
      raf.current = requestAnimationFrame(frame);
    };
    raf.current = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf.current);
  }, [kind, run, night, key]);

  if (!kind) return null;
  return (
    <div data-weather={kind} style={{ position: "absolute", left: "0", top: "0", width: W + "px", height: H + "px", zIndex: "6", pointerEvents: "none" }}>
      <canvas ref={canvas} style={{ position: "absolute", left: "0", top: "0", width: W + "px", height: H + "px" }}></canvas>
    </div>
  );
}
