export interface HeroTheme {
  id: number;
  label: string;
  inColor: string;
  midColor: string;
  outColor: string;
  accent: string;
  ballColor: string;
}

export const HERO_THEMES: HeroTheme[] = [
  {
    id: 0,
    label: 'Squad poster',
    inColor: '#10704a',
    midColor: '#0a2a35',
    outColor: '#040a14',
    accent: '#7dfaa8',
    ballColor: '#f4f4f0',
  },
  {
    id: 1,
    label: 'Team lineup',
    inColor: '#1d4fa8',
    midColor: '#3a0f3a',
    outColor: '#090818',
    accent: '#ffc83d',
    ballColor: '#ffd36a',
  },
];

// Procedural 3D-shaded icosahedron football sprite generator preserved from hero design
const PHI = (1 + Math.sqrt(5)) / 2;
const VERTICES: [number, number, number][] = [];
for (const a of [-1, 1]) {
  for (const b of [-PHI, PHI]) {
    VERTICES.push([0, a, b], [a, b, 0], [b, 0, a]);
  }
}

const norm = (v: number[]): number[] => {
  const len = Math.hypot(...v) || 1;
  return v.map((n) => n / len);
};

const dot = (a: number[], b: number[]): number =>
  a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

const UNIT_V = VERTICES.map((v) => norm(v));
const TANGENTS = UNIT_V.map((v) =>
  UNIT_V.filter((n) => {
    const d = dot(n, v);
    return d > 0.4 && d < 0.9;
  }).map((n) => norm(n.map((x, i) => x - dot(n, v) * v[i])))
);

export function renderBallSprite(hexColor: string, ax: number, ay: number): string {
  const size = 200;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const imgData = ctx.createImageData(size, size);
  const rgb = [1, 3, 5].map((i) => parseInt(hexColor.substring(i, i + 2), 16));

  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const x = (i / size) * 2 - 1;
      const y = (j / size) * 2 - 1;
      const r = x * x + y * y;
      if (r > 1) continue;

      const z = Math.sqrt(1 - r);
      const y1 = y * Math.cos(ax) - z * Math.sin(ax);
      const z1 = y * Math.sin(ax) + z * Math.cos(ax);
      const p = [
        x * Math.cos(ay) + z1 * Math.sin(ay),
        y1,
        z1 * Math.cos(ay) - x * Math.sin(ay),
      ];

      let k = 0;
      let best = -2;
      for (let n = 0; n < UNIT_V.length; n++) {
        const q = dot(p, UNIT_V[n]);
        if (q > best) {
          best = q;
          k = n;
        }
      }

      let edgeMax = -1;
      for (const t of TANGENTS[k]) {
        const d = dot(p, t);
        if (d > edgeMax) edgeMax = d;
      }

      const light = 0.3 + 0.75 * Math.max(0, -0.45 * x - 0.55 * y + 0.7 * z);
      const offset = (j * size + i) * 4;
      for (let c = 0; c < 3; c++) {
        const base = edgeMax < 0.27 ? 28 : edgeMax < 0.3 ? 110 : rgb[c];
        imgData.data[offset + c] = Math.min(255, base * light);
      }
      imgData.data[offset + 3] = Math.min(1, (1 - r) * 60) * 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return canvas.toDataURL();
}
