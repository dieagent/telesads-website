"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Boot loader — variant B "plane draws the path" (user-picked, smoothed).
 * A Telegram paper plane flies along an S-curve that draws itself in brand
 * orange; progress % = distance flown; the wordmark blur-rises as the plane
 * exits; the overlay fades into the site. Flight is driven by rAF along the
 * real SVG path (tangent banking, eased speed).
 *
 * Server-renders the overlay so first paint is the loader (no content flash),
 * an inline pre-paint script hides it instantly for: reduced motion, repeat
 * views (sessionStorage), and deep links/anchors. Self-removes after ~4s.
 */
const D_PATH = "M-30 452 C 190 462, 270 322, 410 306 S 660 176, 880 74";
const M_PATH = "M-30 890 C 130 850, 130 640, 235 545 S 400 260, 510 130";

export default function Boot() {
  const [gone, setGone] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (document.documentElement.classList.contains("boot-skip")) { setGone(true); return; }
    try { sessionStorage.setItem("boot-seen", "1"); } catch {}

    const desktop = window.matchMedia("(min-width: 768px)").matches;
    const path = root.querySelector<SVGPathElement>(desktop ? ".bootB-path.d" : ".bootB-path.m");
    const glow = root.querySelector<SVGPathElement>(desktop ? ".bootB-glow.d" : ".bootB-glow.m");
    const jets = Array.from(root.querySelectorAll<SVGGElement>(".bootB-jet"));
    const pct = root.querySelector<HTMLElement>("[data-boot-pct]");
    if (!path || !glow || !jets.length) { setGone(true); return; }

    const L = path.getTotalLength();
    path.style.strokeDasharray = `${L} ${L}`;
    path.style.strokeDashoffset = String(L);
    glow.style.strokeDasharray = `${L} ${L}`;
    glow.style.strokeDashoffset = String(L);

    const dur = desktop ? 2400 : 2050;
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    let t0: number | null = null;
    let raf = 0;

    const frame = (ts: number) => {
      if (t0 === null) t0 = ts;
      const raw = Math.min(1, Math.max(0, (ts - t0) / dur));
      const e = ease(raw);
      path.style.strokeDashoffset = String(L * (1 - e));
      glow.style.strokeDashoffset = String(L * (1 - Math.min(1, e + 0.012)));
      const p = path.getPointAtLength(e * L);
      const p2 = path.getPointAtLength(Math.min(L, e * L + 3));
      const ang = (Math.atan2(p2.y - p.y, p2.x - p.x) * 180) / Math.PI;
      const tf = `translate(${p.x.toFixed(1)},${p.y.toFixed(1)}) rotate(${ang.toFixed(2)}) scale(${(1 + 0.22 * e).toFixed(3)})`;
      for (const j of jets) j.setAttribute("transform", tf);
      for (const j of jets) j.style.opacity = raw > 0.004 ? "1" : "0";
      if (pct) pct.textContent = `${Math.round(e * 100)}%`;
      if (raw < 1) { raf = requestAnimationFrame(frame); return; }
      root.classList.add("bootB--landed");
      window.setTimeout(() => root.classList.add("bootB--fade"), 950);
      window.setTimeout(() => setGone(true), 1500);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  if (gone) return null;

  return (
    <>
      <noscript><style>{`.bootB{display:none!important}`}</style></noscript>
      <div ref={rootRef} className="bootB" aria-hidden="true" data-boot>
        <svg className="bootB-scene d" viewBox="0 0 840 525" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="bootGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ff5c00" stopOpacity=".35" />
              <stop offset="100%" stopColor="#ff5c00" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path className="bootB-glow d" d={D_PATH} strokeDasharray="1400" strokeDashoffset="1400" />
          <path className="bootB-path d" d={D_PATH} strokeDasharray="1400" strokeDashoffset="1400" />
          <g className="bootB-jet">
            <circle r="20" fill="url(#bootGlow)" />
            <circle r="3.2" fill="#ff5c00" opacity=".8" />
            <g transform="scale(1.15)">
              <path className="body" d="M19 0 L-17 -9 L-9 0 L-17 9 Z" />
              <path className="tail" d="M19 0 L-9 0 L-17 9 Z" />
            </g>
          </g>
        </svg>
        <svg className="bootB-scene m" viewBox="0 0 460 996" preserveAspectRatio="xMidYMid slice">
          <path className="bootB-glow m" d={M_PATH} strokeDasharray="1400" strokeDashoffset="1400" />
          <path className="bootB-path m" d={M_PATH} strokeDasharray="1400" strokeDashoffset="1400" />
          <g className="bootB-jet">
            <circle r="20" fill="url(#bootGlow)" />
            <circle r="3.2" fill="#ff5c00" opacity=".8" />
            <g transform="scale(1.15)">
              <path className="body" d="M19 0 L-17 -9 L-9 0 L-17 9 Z" />
              <path className="tail" d="M19 0 L-9 0 L-17 9 Z" />
            </g>
          </g>
        </svg>
        <div className="bootB-word">
          <span>
            TELES ADS <span className="serifw">— built to be seen.</span>
          </span>
        </div>
        <div className="bootB-meta">
          <span>LOADING CHANNEL INTELLIGENCE</span>
          <span className="bootB-pct" data-boot-pct>0%</span>
        </div>
      </div>
    </>
  );
}
