/**
 * tools/images/number-diagrams.mjs
 *
 * Diagrams for the 2025 questions whose answer is a number or a length of time (picture class
 * NUMBER). Each one shows only the fact in that question's official answer
 * (data/civics-answers/2025.json): shapes that can be counted, and one short English label. The only
 * numbers in a label are numbers of that answer (a test checks it). No AI, no network: plain SVG,
 * rendered by tools/images/draw-diagrams.mjs.
 *
 * Pure: returns SVG text. The same palette as the maps: navy, red, the page background, the border grey.
 */
const NAVY = "#0d2052";
const RED = "#b22234";
const BG = "#f7f8fc";
const BORDER = "#dde2ef";
const FONT = `font-family="Plus Jakarta Sans" font-weight="800"`;

/** id, questions, title, alt, caption, and the label drawn in the picture. */
export const NUMBER_DIAGRAMS = [
  {
    id: "constitution-27-amendments",
    questions: ["2025-007"],
    title: "The amendments to the U.S. Constitution",
    alt: "Rows of small red pages, one for each amendment, with the words 27 amendments.",
    caption: "27 amendments",
    label: "27 amendments",
  },
  {
    id: "senate-100-seats",
    questions: ["2025-021"],
    title: "The seats of the U.S. Senate",
    alt: "A grid of boxes, one for each state, each holding two red seats, with the words 100 senators.",
    caption: "100 senators",
    label: "100 senators",
  },
  {
    id: "senate-term-6-years",
    questions: ["2025-022"],
    title: "The term of a U.S. senator",
    alt: "A red bar made of six equal blocks, one for each year, under a bracket with the words 6 years, and the words One Senate term.",
    caption: "A Senate term: 6 years",
    label: "6 years",
    sublabel: "One Senate term",
  },
  {
    id: "house-435-seats",
    questions: ["2025-024"],
    title: "The voting seats of the House of Representatives",
    alt: "A half circle of many small red dots, like the seats of a large hall, with the words 435 voting members.",
    caption: "435 voting members",
    label: "435 voting members",
  },
  {
    id: "house-term-2-years",
    questions: ["2025-025"],
    title: "The term of a member of the House of Representatives",
    alt: "A short red bar made of two equal blocks, one for each year, under a bracket with the words 2 years, and the words One House term.",
    caption: "A House term: 2 years",
    label: "2 years",
    sublabel: "One House term",
  },
  {
    id: "senators-per-state",
    questions: ["2025-027"],
    title: "The senators of each state",
    alt: "A grid of grey boxes, one for each state, each holding two seats. One box is red, with its two seats in white, and the words 2 senators for each state.",
    caption: "2 senators for each state",
    label: "2 senators for each state",
  },
  {
    id: "president-term-4-years",
    questions: ["2025-036"],
    title: "The term of the President",
    alt: "A red bar made of four equal blocks, one for each year, under a bracket with the words 4 years, and the words One presidential term.",
    caption: "A presidential term: 4 years",
    label: "4 years",
    sublabel: "One presidential term",
  },
  {
    id: "supreme-court-9-seats",
    questions: ["2025-053"],
    title: "The seats of the Supreme Court",
    alt: "A long dark bench with a row of red chairs behind it, one for each seat, with the words 9 seats.",
    caption: "9 seats",
    label: "9 seats",
  },
  {
    id: "supreme-court-5-justices",
    questions: ["2025-054"],
    title: "The justices usually needed to decide a case",
    alt: "A long dark bench with a row of chairs behind it. Five chairs are red and the others are grey, with the words 5 justices.",
    caption: "5 justices",
    label: "5 justices",
  },
  {
    id: "justices-for-life",
    questions: ["2025-055"],
    title: "How long Supreme Court justices serve",
    alt: "A red line that starts at a dot marked Appointed and runs on past the right edge of the picture, with the words For life.",
    caption: "Justices serve for life",
    label: "For life",
  },
];

const doc = (width, height, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" fill="${BG}"/>${body}</svg>`;
const text = (x, y, size, content, anchor = "middle", fill = NAVY) =>
  `<text x="${x}" y="${y}" font-size="${size}" ${FONT} fill="${fill}" text-anchor="${anchor}">${content}</text>`;
const entry = (id) => {
  const d = NUMBER_DIAGRAMS.find((n) => n.id === id);
  if (d === undefined) throw new Error(`unknown number diagram ${id}`);
  return d;
};

/** Small pages in rows: one for each amendment. */
function pages(count, label) {
  const W = 1200;
  const cols = 9;
  const pw = 90;
  const ph = 116;
  const gap = 22;
  const rows = Math.ceil(count / cols);
  const x0 = (W - (cols * pw + (cols - 1) * gap)) / 2;
  const y0 = 56;
  const out = [];
  for (let i = 0; i < count; i++) {
    const x = x0 + (i % cols) * (pw + gap);
    const y = y0 + Math.floor(i / cols) * (ph + gap);
    out.push(`<rect x="${x}" y="${y}" width="${pw}" height="${ph}" rx="8" fill="${RED}"/>`);
    for (let l = 0; l < 3; l++) out.push(`<rect x="${x + 16}" y="${y + 30 + l * 22}" width="${pw - 32}" height="7" rx="3.5" fill="#ffffff" fill-opacity="0.75"/>`);
  }
  const bottom = y0 + rows * ph + (rows - 1) * gap;
  const H = bottom + 150;
  return { width: W, height: H, svg: doc(W, H, out.join("") + text(W / 2, bottom + 100, 64, label)) };
}

/** One box for each state, two seats in each; `highlight`: the index of the box in red. */
function seatPairs(boxes, label, highlight = null) {
  const W = 1200;
  const cols = 10;
  const bw = 96;
  const bh = 64;
  const gap = 12;
  const rows = Math.ceil(boxes / cols);
  const x0 = (W - (cols * bw + (cols - 1) * gap)) / 2;
  const y0 = 50;
  const out = [];
  for (let i = 0; i < boxes; i++) {
    const x = x0 + (i % cols) * (bw + gap);
    const y = y0 + Math.floor(i / cols) * (bh + gap);
    const on = highlight === i;
    const box = highlight === null ? "#ffffff" : on ? RED : BORDER;
    const seat = highlight === null ? RED : on ? "#ffffff" : NAVY;
    const seatOpacity = highlight === null || on ? 1 : 0.35;
    out.push(`<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="10" fill="${box}" stroke="${NAVY}" stroke-opacity="${on ? 1 : 0.3}" stroke-width="${on ? 3 : 1.5}"/>`);
    for (const dx of [-22, 22]) out.push(`<circle cx="${x + bw / 2 + dx}" cy="${y + bh / 2}" r="15" fill="${seat}" fill-opacity="${seatOpacity}"/>`);
  }
  const bottom = y0 + rows * bh + (rows - 1) * gap;
  const H = bottom + 150;
  return { width: W, height: H, svg: doc(W, H, out.join("") + text(W / 2, bottom + 100, 60, label)) };
}

/** A term: one block for each year (the same scale in every term diagram), a bracket and the label. */
function term(years, label, sublabel) {
  const W = 1200;
  const H = 520;
  const block = 150;
  const gap = 8;
  const x0 = 150;
  const y = 250;
  const h = 70;
  const out = [];
  for (let i = 0; i < years; i++) out.push(`<rect x="${x0 + i * block + gap / 2}" y="${y}" width="${block - gap}" height="${h}" rx="10" fill="${RED}"/>`);
  const x1 = x0 + years * block;
  // The bracket over the whole term.
  out.push(`<path d="M ${x0 + 4} 222 V 196 H ${x1 - 4} V 222" fill="none" stroke="${NAVY}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>`);
  out.push(text((x0 + x1) / 2, 160, 64, label));
  out.push(text(x0, 420, 40, sublabel, "start"));
  return { width: W, height: H, svg: doc(W, H, out.join("")) };
}

/** A half circle of seats, like a large hall: `count` dots in rows, more in the longer outer rows. */
export function hemicycleSeats(count, rows = 12, inner = 200, outer = 560) {
  const radii = Array.from({ length: rows }, (_, i) => inner + ((outer - inner) * i) / (rows - 1));
  const total = radii.reduce((a, r) => a + r, 0);
  const exact = radii.map((r) => (count * r) / total);
  const perRow = exact.map(Math.floor);
  // Largest remainder, so the rows add up to exactly `count`.
  const order = exact.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0]);
  const missing = count - perRow.reduce((a, n) => a + n, 0);
  for (let k = 0; k < missing; k++) perRow[order[k][1]]++;
  const seats = [];
  radii.forEach((r, i) => {
    const n = perRow[i];
    for (let j = 0; j < n; j++) {
      const a = Math.PI - (j * Math.PI) / (n - 1);
      seats.push({ x: r * Math.cos(a), y: -r * Math.sin(a) });
    }
  });
  return seats;
}
function hall(count, label) {
  const W = 1200;
  const H = 760;
  const cx = 600;
  const cy = 610;
  const dots = hemicycleSeats(count).map((s) => `<circle cx="${(cx + s.x).toFixed(1)}" cy="${(cy + s.y).toFixed(1)}" r="11" fill="${RED}"/>`);
  return { width: W, height: H, svg: doc(W, H, dots.join("") + text(cx, 710, 60, label)) };
}

/** A bench with a row of chairs behind it; the first `red` chairs are red, the rest grey. */
function bench(chairs, red, label) {
  const W = 1200;
  const H = 620;
  const cw = 92;
  const gap = 24;
  const x0 = (W - (chairs * cw + (chairs - 1) * gap)) / 2;
  const out = [];
  for (let i = 0; i < chairs; i++) {
    const x = x0 + i * (cw + gap);
    const on = i < red;
    const fill = on ? RED : BORDER;
    const stroke = on ? "none" : NAVY;
    // A high chair back above the bench.
    out.push(`<rect x="${x}" y="90" width="${cw}" height="190" rx="22" fill="${fill}" stroke="${stroke}" stroke-opacity="0.4" stroke-width="2"/>`);
  }
  out.push(`<rect x="${x0 - 40}" y="250" width="${chairs * cw + (chairs - 1) * gap + 80}" height="130" rx="14" fill="${NAVY}"/>`);
  out.push(text(W / 2, 520, 64, label));
  return { width: W, height: H, svg: doc(W, H, out.join("")) };
}

/** An open-ended line: it starts at a dot and runs on past the right edge. */
function openEnded(label, start) {
  const W = 1200;
  const H = 480;
  const y = 250;
  const x0 = 150;
  const out = [
    `<defs><linearGradient id="fade" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${RED}" stop-opacity="1"/><stop offset="0.75" stop-color="${RED}" stop-opacity="1"/><stop offset="1" stop-color="${RED}" stop-opacity="0.25"/></linearGradient></defs>`,
    `<rect x="${x0}" y="${y - 12}" width="${W - x0}" height="24" fill="url(#fade)"/>`,
    `<circle cx="${x0}" cy="${y}" r="30" fill="${RED}"/>`,
    text(x0 - 30, y + 110, 40, start, "start"),
    text(680, y - 70, 72, label),
  ];
  return { width: W, height: H, svg: doc(W, H, out.join("")) };
}

/** The SVG of a NUMBER diagram, with its size. */
export function numberDiagramSvg(id) {
  const d = entry(id);
  switch (id) {
    case "constitution-27-amendments":
      return pages(27, d.label);
    case "senate-100-seats":
      return seatPairs(50, d.label);
    case "senators-per-state":
      return seatPairs(50, d.label, 24);
    case "senate-term-6-years":
      return term(6, d.label, d.sublabel);
    case "house-term-2-years":
      return term(2, d.label, d.sublabel);
    case "president-term-4-years":
      return term(4, d.label, d.sublabel);
    case "house-435-seats":
      return hall(435, d.label);
    case "supreme-court-9-seats":
      return bench(9, 9, d.label);
    case "supreme-court-5-justices":
      return bench(9, 5, d.label);
    case "justices-for-life":
      return openEnded(d.label, "Appointed");
    default:
      throw new Error(`unknown number diagram ${id}`);
  }
}
