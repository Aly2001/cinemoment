import type { ReactNode } from 'react'

// Illustrations originales, une par genre. Chaque film décale un peu la teinte,
// déplace l'astre et retourne parfois l'image : deux films du même genre diffèrent.

type Palette = { ciel: string; loin: string; milieu: string; pres: string; lueur: string }
type Scene = (p: Palette, x: number) => ReactNode

const Personne = ({ x, y, t = 1, c }: { x: number; y: number; t?: number; c: string }) => (
  <g transform={`translate(${x} ${y}) scale(${t})`} fill={c}>
    <circle cy="-31" r="5" />
    <path d="M-7-24q7-4 14 0l2 22H4L3 8h-6l-1-10h-5z" />
  </g>
)

const rayons = (cx: number, cy: number, n: number, long: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n
    const b = a + Math.PI / n
    const point = (angle: number) => `${(cx + long * Math.cos(angle)).toFixed(1)} ${(cy + long * Math.sin(angle)).toFixed(1)}`
    return `M${cx} ${cy}L${point(a)}L${point(b)}z`
  }).join('')

const SCENES: Record<string, Scene> = {
  Action: (p, x) => <>
    <path d={rayons(100, 120, 12, 300)} fill={p.loin} />
    <circle cx={100} cy={120} r={44 + x * 10} fill={p.lueur} />
    <g fill={p.pres}>
      <ellipse cx="92" cy="122" rx="32" ry="17" />
      <path d="M115 113l58-9 5-14h7l-2 28-66 11zM89 92h5v16h-5zM30 90h124v4H30zM68 146h54v4H68zM78 134h4v14h-4zM104 134h4v14h-4z" />
    </g>
    <path d="M65 116q7-9 18-9v12H63z" fill={p.ciel} />
    <path d="M0 230h22v-34h26v20h22v-44h24v30h26v-18h22v36h20v-46h22v30h16v100H0z" fill={p.milieu} />
  </>,
  Adventure: (p, x) => <>
    <circle cx={60 + x * 80} cy="76" r="30" fill={p.lueur} />
    <path d="M-10 200L52 92l34 52 38-72 86 128v90H-10z" fill={p.loin} />
    <path d="M124 72l-19 36 13 8 9-8 13 10 5-14zM52 92l-15 26 12 5 8-6 8 4 4-4z" fill={p.lueur} opacity=".75" />
    <path d="M-10 214q50-40 108-20t112-14v110H-10z" fill={p.milieu} />
    <path d="M96 290q-34-30 4-50t0-46l8 0q34 26-2 48t26 48z" fill={p.lueur} opacity=".55" />
    <Personne x={104} y={186} t={0.7} c={p.pres} />
  </>,
  Animation: (p, x) => <>
    <g fill={p.loin}><ellipse cx={38 + x * 20} cy="170" rx="46" ry="15" /><ellipse cx="172" cy="92" rx="44" ry="14" /></g>
    <path d="M100 40c-36 0-54 26-54 54 0 30 30 50 40 70h28c10-20 40-40 40-70 0-28-18-54-54-54z" fill={p.lueur} />
    <path d="M100 40c-16 10-24 30-24 54 0 30 12 50 16 70h16c4-20 16-40 16-70 0-24-8-44-24-54z" fill={p.milieu} />
    <path d="M100 40c-5 14-7 34-7 54 0 30 4 50 5 70h4c1-20 5-40 5-70 0-20-2-40-7-54z" fill={p.lueur} />
    <path d="M88 164l3 18M112 164l-3 18" stroke={p.pres} strokeWidth="2" />
    <path d="M88 182h24l-3 17H91z" fill={p.pres} />
    <path d="M0 244q50-28 100-8t100-10v64H0z" fill={p.milieu} />
  </>,
  "Children's": (p, x) => <>
    <circle cx={44 + x * 20} cy="80" r="22" fill={p.loin} />
    <path d="M124 44l36 40-30 54-34-46z" fill={p.lueur} />
    <path d="M124 44l6 94-34-46z" fill={p.milieu} />
    <path d="M130 138q-26 20-10 40t-30 34" fill="none" stroke={p.lueur} strokeWidth="2.5" />
    <path d="M124 156l-10-6v12zM124 156l10-6v12zM122 184l-10-4 2 12zM122 184l10 0-4 11z" fill={p.lueur} />
    <path d="M0 216q60-34 110-6t90-14v94H0z" fill={p.milieu} />
    <Personne x={88} y={218} t={0.75} c={p.pres} />
  </>,
  Comedy: (p, x) => <>
    <path d={rayons(100, 112, 9 + Math.round(x * 5), 300)} fill={p.loin} />
    <path d="M48 62q52 18 104 0 8 104-52 122Q40 166 48 62z" fill={p.lueur} />
    <path d="M62 98q12-16 26 0-13 7-26 0zM112 98q14-16 26 0-13 7-26 0z" fill={p.pres} />
    <path d="M66 126q34 16 68 0-6 38-34 38t-34-38z" fill={p.pres} />
    <path d="M60 86q12-14 28-6M112 80q16-8 28 6" fill="none" stroke={p.pres} strokeWidth="4" strokeLinecap="round" />
  </>,
  Crime: (p, x) => <>
    <g fill="none" stroke={p.lueur} strokeWidth="6" strokeLinecap="round" transform={`rotate(${x * 24 - 12} 100 116)`}>
      <path d="M100 116v26M86 160q2-14 1-42a13 13 0 0 1 26 0q0 26-4 48M70 150q3-16 2-34a28 28 0 0 1 56 0q1 26-6 52M56 136q1-10 1-20a43 43 0 0 1 86 0q1 22-4 40M44 112a57 57 0 0 1 24-48M84 56a57 57 0 0 1 72 60" />
    </g>
  </>,
  Documentary: (p, x) => <>
    <g transform={`rotate(${x * 30 - 15} 100 114)`}>
      <circle cx="100" cy="114" r="62" fill={p.milieu} />
      <g fill="none" stroke={p.lueur} strokeWidth="3">
        <circle cx="100" cy="114" r="62" /><ellipse cx="100" cy="114" rx="28" ry="62" />
        <path d="M100 52v124M38 114h124M47 82h106M47 146h106" />
      </g>
    </g>
    <path d="M0 208h200v34H0z" fill={p.pres} />
    <path d="M8 214h14v22H8zM34 214h14v22H34zM60 214h14v22H60zM86 214h14v22H86zM112 214h14v22h-14zM138 214h14v22h-14zM164 214h14v22h-14zM190 214h14v22h-14z" fill={p.loin} />
  </>,
  Drama: (p, x) => <>
    <circle cx={76 + x * 40} cy="104" r="50" fill={p.lueur} />
    <path d="M0 206q70-46 200-8v92H0z" fill={p.milieu} />
    <path d="M140 200q4-30-2-52-16-6-26-20 14 8 25 8-3-20-16-32 18 6 21 26 4-22 20-32-8 18-14 40 14-4 24-16-6 22-25 30-3 26 3 48z" fill={p.pres} />
    <g fill={p.pres}><circle cx="122" cy="100" r="13" /><circle cx="142" cy="88" r="17" /><circle cx="163" cy="100" r="14" /><circle cx="110" cy="124" r="10" /><circle cx="173" cy="118" r="10" /></g>
    <Personne x={70} y={190} t={0.8} c={p.pres} />
  </>,
  Fantasy: (p, x) => <>
    <circle cx={64 + x * 70} cy="82" r="42" fill={p.lueur} />
    <path d="M-10 230l50-60 40 20 40-40 90 80v60H-10z" fill={p.loin} />
    <path d="M60 200V122l10-24 10 24v14h14V88l12-32 12 32v44h14v-20l10-24 10 24v90z" fill={p.pres} />
    <path d="M104 98h5v11h-5zM68 134h4v9h-4zM140 124h4v9h-4zM99 180q7-14 14 0v20H99z" fill={p.lueur} />
    <path d="M20 240q30-44 90-44t90 40v54H20z" fill={p.milieu} />
    <path d="M30 96q10-10 16 0 6-10 16 0-10-3-16 6-6-9-16-6z" fill={p.pres} />
  </>,
  'Film-Noir': (p, x) => <>
    <path d="M0 220V96h34v30h26V66h38v60h20V84h36v34h46v102z" fill={p.loin} />
    <path d="M10 108h6v8h-6zM70 80h6v8h-6zM84 96h6v8h-6zM126 98h6v8h-6zM140 112h6v8h-6zM174 130h6v8h-6zM70 112h6v8h-6z" fill={p.lueur} opacity={0.5 + x * 0.4} />
    <path d="M62 74l-46 156h100z" fill={p.lueur} opacity=".35" />
    <path d="M58 66h4v166h-4zM50 66h24l-6-12H56z" fill={p.pres} />
    <path d="M0 224h200v66H0z" fill={p.milieu} />
    <g fill={p.pres}>
      <path d="M94 142q14-5 40 0l-6-4-2-14q-10-5-20 0l-2 14zM104 142h20v12q-10 10-20 0z" />
      <path d="M92 166q22-16 44 0l6 66H86z" />
    </g>
  </>,
  Horror: (p, x) => <>
    <circle cx={70 + x * 60} cy="88" r="50" fill={p.lueur} />
    <path d="M52 206v-66l-8 2 28-34 14 16V92l-6 1 22-34 22 34-6-1v36l16-14 26 32-8-2v62z" fill={p.pres} />
    <path d="M94 100h14v16H94zM66 148h12v15H66zM126 146h12v15h-12zM94 176q8-14 16 0v30H94z" fill={p.lueur} />
    <path d="M20 66q9-11 15 0 6-11 15 0-9-2-15 7-6-9-15-7zM150 44q9-11 15 0 6-11 15 0-9-2-15 7-6-9-15-7zM160 96q7-8 11 0 5-8 11 0-7-1-11 5-4-6-11-5z" fill={p.pres} />
    <path d="M0 214q100-26 200 0v76H0z" fill={p.milieu} />
    <path d="M22 226v-22q8-10 16 0v22zM166 230v-24q9-10 18 0v24z" fill={p.pres} />
  </>,
  Musical: (p, x) => <>
    <circle cx="92" cy="122" r="70" fill={p.pres} />
    <g fill="none" stroke={p.milieu} strokeWidth="2"><circle cx="92" cy="122" r="60" /><circle cx="92" cy="122" r="50" /><circle cx="92" cy="122" r="40" /></g>
    <circle cx="92" cy="122" r="25" fill={p.lueur} /><circle cx="92" cy="122" r="5" fill={p.pres} />
    <g fill={p.lueur} transform={`translate(${x * 14} ${x * -10})`}>
      <path d="M140 62l34-9v52h-5V68l-24 6v40h-5z" /><ellipse cx="134" cy="115" rx="11" ry="8" /><ellipse cx="163" cy="106" rx="11" ry="8" />
    </g>
  </>,
  Mystery: (p, x) => <>
    <path d={`M100 108L${-20 + x * 50} 290H${150 + x * 50}z`} fill={p.lueur} opacity=".25" />
    <path d="M56 34h88q14 0 14 14v134q0 14-14 14H56q-14 0-14-14V48q0-14 14-14z" fill={p.milieu} />
    <circle cx="100" cy="98" r="25" fill={p.lueur} />
    <path d="M89 108h22l13 60H76z" fill={p.lueur} />
    <Personne x={100} y={158} t={1.05} c={p.pres} />
    <g fill={p.loin}><circle cx="56" cy="48" r="4" /><circle cx="144" cy="48" r="4" /><circle cx="56" cy="182" r="4" /><circle cx="144" cy="182" r="4" /></g>
  </>,
  Romance: (p, x) => <>
    <path d="M100 168C40 128 34 84 62 68q24-12 38 16 14-28 38-16c28 16 22 60-38 100z" fill={p.lueur} transform={`translate(${x * 24 - 12} 0)`} />
    <path d="M0 158q100-12 200 0v132H0z" fill={p.milieu} />
    <g fill={p.lueur} opacity=".55"><path d="M66 172h68v4H66zM78 186h44v4H78zM88 200h26v4H88z" /></g>
    <path d="M58 160h84l-14 14H70z" fill={p.pres} />
    <Personne x={90} y={160} t={0.75} c={p.pres} /><Personne x={105} y={160} t={0.68} c={p.pres} />
  </>,
  'Sci-Fi': (p, x) => <>
    <g fill={p.lueur}>{[[24, 60], [170, 74], [40, 130], [152, 40], [182, 150], [84, 44], [18, 190], [120, 186]].map(([a, b]) => <circle key={a} cx={a} cy={b} r="1.8" />)}</g>
    <circle cx={150 - x * 16} cy="168" r="36" fill={p.milieu} />
    <ellipse cx={150 - x * 16} cy="168" rx="60" ry="12" fill="none" stroke={p.lueur} strokeWidth="4" transform={`rotate(-18 ${150 - x * 16} 168)`} />
    <g transform="rotate(24 80 110)">
      <path d="M80 42q26 28 22 78H58q-4-50 22-78z" fill={p.lueur} />
      <circle cx="80" cy="88" r="9" fill={p.pres} />
      <path d="M58 98l-17 32 19-8zM102 98l17 32-19-8zM66 120h28l-4 9H70z" fill={p.pres} />
      <path d="M70 129h20q-1 22-10 38-9-16-10-38z" fill={p.lueur} opacity=".6" />
    </g>
  </>,
  Thriller: (p, x) => <>
    <path d="M0 0l72 74v96L0 290zM200 0l-72 74v96l72 120z" fill={p.milieu} />
    <path d="M0 0h200l-72 74H72z" fill={p.pres} />
    <path d="M72 170h56l72 120H0z" fill={p.loin} />
    <path d="M78 86h44v84H78z" fill={p.lueur} />
    <path d={`M78 170h44L${150 + x * 20} 290H${40 + x * 20}z`} fill={p.lueur} opacity=".35" />
    <Personne x={100} y={164} t={1.35} c={p.pres} />
  </>,
  War: (p, x) => <>
    <circle cx={60 + x * 80} cy="112" r="42" fill={p.lueur} />
    <path d="M0 186q90-34 200-6v110H0z" fill={p.loin} />
    <g fill="none" stroke={p.pres} strokeWidth="3"><path d="M0 128q50 12 100 0t100 0M0 156q50-12 100 0t100 0" /></g>
    <path d="M30 96h7v120h-7zM98 96h7v116h-7zM166 96h7v120h-7z" fill={p.pres} />
    <path d="M58 126l12 14M70 126l-12 14M132 120l12 14M144 120l-12 14M62 146l12 12M74 146l-12 12M132 150l12 12M144 150l-12 12" stroke={p.pres} strokeWidth="2.5" />
    <path d="M0 208q100-18 200 4v78H0z" fill={p.milieu} />
    <g fill={p.lueur}>{[[22, 210], [54, 200], [82, 214], [120, 202], [150, 214], [182, 204]].map(([a, b]) => <circle key={a} cx={a} cy={b} r="6" />)}</g>
    <g fill={p.pres}>{[[22, 210], [54, 200], [82, 214], [120, 202], [150, 214], [182, 204]].map(([a, b]) => <circle key={a} cx={a} cy={b} r="2" />)}</g>
  </>,
  Western: (p, x) => <>
    <circle cx={66 + x * 70} cy="110" r="42" fill={p.lueur} />
    <path d="M-10 190l12-52h40l8 26h12l10 26zM120 190l10-70h50l6 30h24v40z" fill={p.loin} />
    <path d="M0 188q100-14 200 0v102H0z" fill={p.milieu} />
    <path d="M78 214V96q0-10 9-10t9 10v44h10q5 0 5-6v-18q0-7 7-7t7 7v24q0 15-15 15H96v59zM78 160H66q-14 0-14-14v-18q0-6 6-6t6 6v12q0 5 5 5h9z" fill={p.pres} />
  </>,
}

// Teinte, saturation, puis teinte de la lumière.
const TEINTES: Record<string, [number, number, number]> = {
  Action: [8, 62, 40], Adventure: [168, 42, 42], Animation: [268, 45, 38], "Children's": [200, 58, 48],
  Comedy: [334, 52, 46], Crime: [218, 24, 28], Documentary: [128, 28, 62], Drama: [216, 48, 30],
  Fantasy: [288, 42, 52], 'Film-Noir': [226, 14, 48], Horror: [352, 52, 24], Musical: [318, 50, 44],
  Mystery: [244, 40, 46], Romance: [342, 50, 14], 'Sci-Fi': [190, 60, 34], Thriller: [208, 32, 38],
  War: [40, 26, 12], Western: [18, 60, 44],
}

// Du genre le plus rare au plus courant dans MovieLens : on illustre le plus précis.
const PRIORITE = ['Film-Noir', 'Fantasy', 'Western', 'Animation', 'Mystery', 'Musical', 'Documentary', 'War', 'Crime',
  "Children's", 'Sci-Fi', 'Adventure', 'Horror', 'Romance', 'Thriller', 'Action', 'Comedy', 'Drama']

export function Affiche({ id, genres }: { id: number; genres: string[] }) {
  const cle = PRIORITE.find((g) => genres.includes(g)) ?? 'Drama'
  // Nombres stables entre 0 et 1, propres à chaque film.
  const hasard = (n: number) => Math.abs(Math.sin(id * 12.9898 + n * 78.233) * 43758.5453) % 1
  const [t, s, lumiere] = TEINTES[cle]
  const teinte = t + hasard(1) * 36 - 18
  const ton = (clarte: number) => `hsl(${teinte.toFixed(0)} ${s}% ${clarte}%)`
  const palette = {
    ciel: ton(36 + hasard(2) * 6), loin: ton(28), milieu: ton(19), pres: ton(9),
    lueur: `hsl(${(lumiere + hasard(3) * 16 - 8).toFixed(0)} 82% 74%)`,
  }
  return (
    <svg className="affiche" viewBox="0 0 200 290" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
      <rect width="200" height="290" fill={palette.ciel} />
      <g transform={hasard(4) > 0.5 ? 'translate(200 0) scale(-1 1)' : undefined}>
        {SCENES[cle](palette, hasard(5))}
      </g>
    </svg>
  )
}
