// Превью прелоадера: настоящий компонент игры, но загрузка имитируется (около 5 секунд).
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Preloader from '../src/loading/Preloader.jsx';
import '../src/styles/global.css';

// Поддельная сеть: каждый файл «скачивается» кусками со случайной скоростью.
const BPS = 650 * 1024;
window.fetch = async url => {
  await new Promise(r => setTimeout(r, 40 + Math.random() * 120));
  const size = (window.__sizes && window.__sizes[url]) || 20000;
  let left = size;
  return {
    ok: true,
    body: { getReader: () => ({ read: async () => {
      if (left <= 0) return { done: true };
      const n = Math.min(left, 8192 + Math.random() * 24000);
      left -= n;
      await new Promise(r => setTimeout(r, (n / BPS) * 1000 * 2.2 * (0.6 + Math.random() * 0.8)));
      return { done: false, value: { byteLength: n } };
    } }) },
  };
};
window.Image = class { decode() { return Promise.resolve(); } };

import assets from 'virtual:asset-manifest';
window.__sizes = Object.fromEntries(assets.map(a => [a.url, a.size]));

const fakeCode = () => [{ weight: 120000, promise: new Promise(r => setTimeout(r, 2500)) }];

function Fit({ children }) {
  const [s, setS] = useState(1);
  useEffect(() => {
    const f = () => setS(Math.min(1, (window.innerWidth - 8) / 894));
    f(); addEventListener('resize', f); return () => removeEventListener('resize', f);
  }, []);
  return <div style={{ position: 'relative', width: 894 * s, height: 446 * s, overflow: 'hidden' }}>
    <div style={{ position: 'absolute', left: 0, top: 0, width: 894, height: 446, transform: `scale(${s})`, transformOrigin: '0 0' }}>{children}</div>
  </div>;
}

function App() {
  const [run, setRun] = useState(0);
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const again = () => { setReady(false); setLoading(true); setRun(r => r + 1); };
  return (
    <>
      <Fit>
        {ready && (
          <section className="dv-turn"><div style={{ padding: 11, background: '#12140f', borderRadius: 40, width: 844 }}>
            <div style={{ height: 390, borderRadius: 29, background: '#f7f3e8', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 10 }}>
              <div style={{ font: '800 40px/1 Unbounded, sans-serif', color: '#1b241d' }}>ПОЕХАЛИ!</div>
              <div style={{ font: '600 14px Onest, sans-serif', color: '#6b675c' }}>Здесь открывается заставка игры</div>
            </div>
          </div></section>
        )}
        {loading && <Preloader key={run} extra={fakeCode()} onReady={() => setReady(true)} onGone={() => setLoading(false)} />}
      </Fit>
      <div style={{ padding: '6px 14px 20px', display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
        <button onClick={again} style={{ minHeight: 44, padding: '0 22px', border: 0, borderRadius: 14, background: '#e8a33d', boxShadow: '0 4px 0 #c07f24', font: '800 15px Onest, sans-serif', color: '#22190a', cursor: 'pointer' }}>Повторить</button>
        <span style={{ font: '600 14px Onest, sans-serif', color: '#6b675c' }}>Загрузка здесь имитируется, в игре автобус едет по настоящим скачанным файлам.</span>
      </div>
    </>
  );
}
createRoot(document.getElementById('root')).render(<App />);
