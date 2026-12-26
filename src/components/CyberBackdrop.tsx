import { useEffect, useRef } from 'react';

interface QuantumParticle {
  x: number;
  y: number;
  radius: number;
  isAccent: boolean;
}

const LEFT_CODE_LINES = [
  'const core = initQuantumMesh({',
  '  nodes: 256,',
  '  latency: "0.4ms",',
  '  cipher: "AES-GCM",',
  '});',
  '',
  'export async function deploy(site) {',
  '  await build.optimize(site.assets);',
  '  return edge.publish(site.id);',
  '}',
  '',
  '0x7FA2 // sync:active',
  '<RenderPipeline mode="gpu" />',
  'while (live) route.verify();',
];

const RIGHT_CODE_LINES = [
  'interface MatrixConfig {',
  '  theme: "quantum-blue";',
  '  glassBlur: 12;',
  '  adaptive: true;',
  '}',
  '',
  'function computeVector(n) {',
  '  return Math.hypot(n.dx, n.dy);',
  '}',
  '',
  'stream.bind("wss://edge");',
  'const hash = sha256(payload);',
  'emit({ ready: true });',
  '0x9C4E // cluster:ok',
];

/**
 * Fixed full-screen quantum/cybernetic blue backdrop combining an electric blue
 * gradient, high-DPR quantum particle mesh, orbital rings, circuit traces,
 * perspective floor grid, and faint monospace code textures visible through frosted cards.
 */
export function CyberBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const createParticles = (): QuantumParticle[] => {
      const count = width < 640 ? 28 : 56;
      const list: QuantumParticle[] = [];
      for (let i = 0; i < count; i++) {
        list.push({
          x: (((i * 137.5) % 100) / 100) * width,
          y: (((i * 91.3 + 17) % 100) / 100) * height,
          radius: i % 9 === 0 ? 2.9 : 1.5 + (i % 3) * 0.45,
          isAccent: i % 10 === 0,
        });
      }
      return list;
    };

    const drawFrame = (particles: QuantumParticle[]) => {
      ctx.clearRect(0, 0, width, height);

      const linkDist = width < 640 ? 120 : 165;

      // Connect nearby quantum nodes with crisp neon filaments
      ctx.lineWidth = 1;
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < linkDist) {
            const alpha = (1 - dist / linkDist) * 0.36;
            ctx.strokeStyle =
              a.isAccent || b.isAccent
                ? `rgba(245, 197, 66, ${(alpha * 0.78).toFixed(3)})`
                : `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Draw luminous node cores + outer quantum halos
      for (const p of particles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 2.8, 0, Math.PI * 2);
        ctx.fillStyle = p.isAccent
          ? 'rgba(245, 197, 66, 0.16)'
          : 'rgba(56, 189, 248, 0.16)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.isAccent ? '#fde047' : '#bae6fd';
        ctx.fill();
      }
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFrame(createParticles());
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    return () => {
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
      aria-hidden="true"
      style={{
        backgroundImage:
          'linear-gradient(180deg, #1060b8 0%, #09326e 34%, #051636 68%, #020612 100%)',
      }}
    >
      {/* Neon cyan, royal blue, and faint violet atmospheric energy blooms */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: [
            'radial-gradient(ellipse 68% 40% at 50% 6%, rgba(56, 189, 248, 0.42) 0%, transparent 72%)',
            'radial-gradient(ellipse 46% 36% at 8% 44%, rgba(6, 182, 212, 0.28) 0%, transparent 70%)',
            'radial-gradient(ellipse 52% 40% at 92% 54%, rgba(59, 130, 246, 0.34) 0%, transparent 72%)',
            'radial-gradient(ellipse 58% 30% at 50% 94%, rgba(14, 165, 233, 0.22) 0%, transparent 70%)',
          ].join(', '),
        }}
      />

      {/* Fine precision tech coordinate grid */}
      <div
        className="absolute inset-0 opacity-75"
        style={{
          backgroundImage: [
            'linear-gradient(rgba(56, 189, 248, 0.13) 1px, transparent 1px)',
            'linear-gradient(90deg, rgba(56, 189, 248, 0.13) 1px, transparent 1px)',
          ].join(', '),
          backgroundSize: '42px 42px',
          maskImage:
            'radial-gradient(ellipse 92% 88% at 50% 42%, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.5) 68%, rgba(0,0,0,0.18) 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 92% 88% at 50% 42%, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.5) 68%, rgba(0,0,0,0.18) 100%)',
        }}
      />

      {/* Quantum orbital rings, atomic arcs, HUD crosshairs & circuit traces */}
      <svg
        className="absolute inset-0 w-full h-full opacity-70"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="cyberLine" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#7dd3fc" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.1" />
          </linearGradient>
          <linearGradient id="horizonGrid" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.34" />
          </linearGradient>
        </defs>

        {/* Central quantum orbital geometry subtly framing the menu column */}
        <g transform="translate(720 430)">
          <circle r="290" stroke="#7dd3fc" strokeOpacity="0.18" strokeWidth="1" strokeDasharray="6 10" />
          <circle r="395" stroke="#38bdf8" strokeOpacity="0.14" strokeWidth="1.2" />
          <circle r="485" stroke="#38bdf8" strokeOpacity="0.12" strokeWidth="1" strokeDasharray="24 14 4 14" />
          <ellipse rx="460" ry="155" transform="rotate(-18)" stroke="#7dd3fc" strokeOpacity="0.22" strokeWidth="1.15" />
          <ellipse rx="460" ry="155" transform="rotate(18)" stroke="#38bdf8" strokeOpacity="0.18" strokeWidth="1.15" />
          <ellipse rx="320" ry="108" transform="rotate(52)" stroke="#fde047" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="10 12" />
        </g>

        {/* Perspective horizon vanishing-point grid along bottom */}
        <g stroke="url(#horizonGrid)" strokeWidth="1">
          <path d="M0 900 L520 650" />
          <path d="M180 900 L570 650" />
          <path d="M360 900 L620 650" />
          <path d="M540 900 L670 650" />
          <path d="M720 900 L720 650" />
          <path d="M900 900 L770 650" />
          <path d="M1080 900 L820 650" />
          <path d="M1260 900 L870 650" />
          <path d="M1440 900 L920 650" />
          <path d="M140 760 H1300" strokeOpacity="0.22" />
          <path d="M70 812 H1370" strokeOpacity="0.26" />
          <path d="M0 866 H1440" strokeOpacity="0.32" />
        </g>

        {/* Architectural circuit paths & geometric bus lines */}
        <g stroke="#7dd3fc" strokeWidth="1.3" strokeOpacity="0.42">
          <path d="M0 128 H162 L212 178 H344 L388 222" />
          <path d="M0 186 H118 L156 224 H256" strokeOpacity="0.28" />
          <path d="M36 420 H188 L236 372 H346" />
          <path d="M0 546 H142 L202 606 H332" strokeOpacity="0.3" />
          <path d="M18 708 H220 L264 664 H402" strokeOpacity="0.26" />

          <path d="M1440 138 H1270 L1218 190 H1096 L1054 232" />
          <path d="M1440 242 H1308 L1266 284 H1156" strokeOpacity="0.28" />
          <path d="M1408 456 H1246 L1192 402 H1082" />
          <path d="M1440 600 H1286 L1228 658 H1086" strokeOpacity="0.32" />
          <path d="M1414 736 H1210 L1164 690 H1030" strokeOpacity="0.24" />

          <path d="M360 88 H520 L554 122 H886 L920 88 H1080" stroke="url(#cyberLine)" />
        </g>

        {/* Neon quantum hexagon chips & HUD crosshairs */}
        <g stroke="#7dd3fc" strokeWidth="1.2" strokeOpacity="0.42">
          <polygon points="184,292 220,271 256,292 256,334 220,355 184,334" />
          <polygon points="198,300 220,287 242,300 242,326 220,339 198,326" stroke="#fde047" strokeOpacity="0.35" />

          <polygon points="1184,312 1220,291 1256,312 1256,354 1220,375 1184,354" />
          <polygon points="1198,320 1220,307 1242,320 1242,346 1220,359 1198,346" stroke="#38bdf8" strokeOpacity="0.45" />

          {/* Corner HUD brackets */}
          <path d="M28 58 V28 H58" stroke="#7dd3fc" strokeOpacity="0.5" />
          <path d="M1412 58 V28 H1382" stroke="#7dd3fc" strokeOpacity="0.5" />
          <path d="M28 842 V872 H58" stroke="#7dd3fc" strokeOpacity="0.42" />
          <path d="M1412 842 V872 H1382" stroke="#7dd3fc" strokeOpacity="0.42" />
        </g>

        {/* Glowing node endpoints */}
        <g fill="#bae6fd">
          <circle cx="388" cy="222" r="4" fillOpacity="0.88" />
          <circle cx="346" cy="372" r="3.5" fillOpacity="0.82" />
          <circle cx="332" cy="606" r="3.5" fillOpacity="0.72" />
          <circle cx="1054" cy="232" r="4" fillOpacity="0.88" />
          <circle cx="1082" cy="402" r="3.5" fillOpacity="0.82" />
          <circle cx="1086" cy="658" r="3.5" fillOpacity="0.72" />
          <circle cx="220" cy="313" r="3" fill="#fde047" fillOpacity="0.85" />
          <circle cx="1220" cy="333" r="3" fill="#38bdf8" fillOpacity="0.9" />
        </g>
      </svg>

      {/* Subtle programming code whispers tucked along desktop side margins */}
      <pre className="hidden lg:block fixed left-5 top-[15%] font-mono text-[10.5px] leading-[1.7] tracking-[0.02em] text-sky-200/[0.22] select-none">
        {LEFT_CODE_LINES.join('\n')}
      </pre>
      <pre className="hidden lg:block fixed right-5 top-[22%] font-mono text-[10.5px] leading-[1.7] tracking-[0.02em] text-right text-sky-200/[0.22] select-none">
        {RIGHT_CODE_LINES.join('\n')}
      </pre>

      {/* Live quantum neural particle mesh canvas */}
      <canvas ref={canvasRef} className="absolute inset-0" />

      {/* Micro CRT/cyber scanline texture */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'repeating-linear-gradient(180deg, rgba(186, 230, 253, 0.032) 0px, rgba(186, 230, 253, 0.032) 1px, transparent 1px, transparent 4px)',
        }}
      />
    </div>
  );
}
