/* TCG Bathurst — tokens for JS/TS builds (styled-components, CSS-in-JS,
   canvas/WebGL, Three.js materials, chart libraries, PDF or email renderers).
   Plain ESM, no dependencies. Keep in step with tokens.json. */

export const color = {
  sea: '#F3F7F3',
  steel: '#19254A',
  orange: '#B3530E',
  green: '#1E7A4C',
  plate: '#E7EAEE',
  steel70: 'rgb(25 37 74 / .70)',
  steel55: 'rgb(25 37 74 / .55)',
  steel35: 'rgb(25 37 74 / .35)',
  steel20: 'rgb(25 37 74 / .20)',
  steel12: 'rgb(25 37 74 / .12)',
  steel06: 'rgb(25 37 74 / .06)',
  orange35: 'rgb(179 83 14 / .35)',
  orange12: 'rgb(179 83 14 / .12)',
};

export const font = {
  head: '"Cheltenham Cond", Georgia, "Times New Roman", serif',
  body: '"Jost", Futura, "Century Gothic", "Trebuchet MS", sans-serif',
  script: '"Slowly Signature", "Brush Script MT", cursive',
};

export const type = {
  display: 'clamp(56px, 9.5vw, 116px)',
  h1: 'clamp(42px, 6.4vw, 82px)',
  h2: 'clamp(32px, 4.2vw, 56px)',
  h3: 'clamp(25px, 2.8vw, 38px)',
  h4: 'clamp(21px, 2.0vw, 27px)',
  h5: '20px',
  lede: '19px',
  body: '17px',
  small: '15px',
  caption: '13px',
  micro: '11px',
  trackHead: '-1px',
  leading: 1.6,
};

export const radius = { frame: 18, card: 16, btn: 10, art: 10, inner: 6, pill: 99 };

export const space = { s1: 8, s2: 16, s3: 24, s4: 32, s5: 48, s6: 64, s7: 104, gut: 28 };

export const line = { outer: 1.5, inner: 0.5, hairline: 1, ruleSec: 3, ruleMod: 2, grain: 0.18 };

export const layout = { shellMax: 1460, cardArtH: 260, stageH: 300, topbarH: 62 };

export const motion = {
  ctaDraw: 450,
  tumble: 380,
  ease: 'cubic-bezier(.65, 0, .35, 1)',
  easeOut: 'cubic-bezier(.22, 1, .36, 1)',
};

export default { color, font, type, radius, space, line, layout, motion };
