/* Ilustrasi kertas berlapis (SVG) + parallax. Dipakai di semua halaman. */
(function () {
  "use strict";

  // Lingkaran bergelombang tak beraturan, seed tetap agar bentuknya konsisten.
  function blob(cx, cy, r, wobble, phase) {
    const n = 10, pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const rr = r + Math.sin(i * 2.3 + phase) * wobble;
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let d = "M" + mid(pts[n - 1], pts[0]).join(" ");
    for (let i = 0; i < n; i++) d += " Q" + pts[i].join(" ") + " " + mid(pts[i], pts[(i + 1) % n]).join(" ");
    return d + "Z";
  }

  const cloud = (x, y, s) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><g class="cloud"><path fill="#fff" d="M10 30h86a13 13 0 0 0 0-26c-3 0-6 1-8 2C84-8 72-16 58-16c-15 0-27 9-31 22-3-2-7-3-11-3C6 3-2 10-2 18s5 12 12 12z"/></g></g>`;

  const bird = (x, y, s, delay) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path class="bird" style="animation-delay:-${delay}s" fill="#3f4a63" d="M0 8c10-9 18-9 24 1 6-10 16-12 28-5-11-1-18 3-24 13l-4 4-4-5C15 8 8 6 0 8z"/></g>`;

  // y = titik tanah tempat kaki menara berdiri, bukan posisi baling-baling.
  const turbine = (x, y, s) =>
    `<g transform="translate(${x} ${y - 74 * s}) scale(${s})"><ellipse cy="75" rx="15" ry="3.5" fill="#000" opacity=".18"/><path d="M-3 0h6l4 74h-14z" fill="#fff"/><path d="M0 0h3l4 74H0z" fill="#d5e0e3"/><g><g class="blade">
      <circle r="42" fill="none"/>
      ${[0, 120, 240].map((a) => `<path transform="rotate(${a})" d="M0 0C-7-12-5-30 0-42 4-28 6-12 0 0z" fill="#fff"/>`).join("")}
    </g></g><circle r="5" fill="#dfe7ea"/></g>`;

  const house = (x, y, s) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 18 22 0l22 18v28H0z" fill="#fff"/><path d="M-5 19 22-4l27 23-4 4L22 4-1 23z" fill="#3d7d18"/>
     <path d="M8 24h9v9H8zM27 24h9v9h-9z" fill="#7fb7c4"/><path d="M18 46V34h9v12z" fill="#5b6b4e"/>
     <path d="M32 3h6v10l-6-5z" fill="#2f6212"/><path d="M12.5 24v9M8 28.5h9M31.5 24v9M27 28.5h9" stroke="#fff" stroke-width="1.2"/><path d="M22 18h22v28H22z" fill="#000" opacity=".06"/><circle cx="25" cy="40" r="1" fill="#ffd93b"/></g>`;

  const truck = (x, y, s) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><rect width="52" height="30" rx="7" fill="#1b6b36"/><path d="M54 8h16l10 12v10H54z" fill="#96d435"/><path d="M3 4h46M3 25h46" stroke="#fff" stroke-opacity=".22" stroke-width="2"/><path d="M13 4v22M27 4v22M41 4v22" stroke="#000" stroke-opacity=".14" stroke-width="1.5"/><rect x="77" y="21" width="3" height="5" rx="1" fill="#ffd93b"/><path d="M64 12v18" stroke="#1b6b36" stroke-width="1"/>
     <path d="M59 12h9l6 8H59z" fill="#dff4f7"/><path d="M14 8c12 0 20 6 22 15-12 1-21-5-22-15z" fill="#96d435"/>
     ${[14, 40, 68].map((cx) => `<circle cx="${cx}" cy="31" r="7" fill="#2f3338"/><circle cx="${cx}" cy="31" r="2.6" fill="#fff"/>`).join("")}</g>`;

  // Aset cerita sampah. Semua memakai (x, y) = titik tanah, agar tidak ada yang melayang.
  // Warna kategori sama dengan aplikasi: organik hijau, anorganik kuning, residu abu.
  const CAT = { organik: "#5fae20", anorganik: "#f2b21a", residu: "#7c8a94" };
  const at = (x, y, s, body) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
  const shadow = (rx) => `<ellipse rx="${rx}" ry="3.5" fill="#000" opacity=".16"/>`;
  const oneBin = (dx, c, mark) => `<g transform="translate(${dx} 0)"><path d="M-11-30h22l-3 30h-16z" fill="${c}"/><path d="M2-30h9l-3 30H2z" fill="#000" opacity=".14"/><rect x="-13" y="-36" width="26" height="7" rx="3" fill="#0f4a3b"/><rect x="-4" y="-40" width="8" height="5" rx="2" fill="#0f4a3b"/>${mark}</g>`;
  const MARKS = {
    organik: '<path d="M-6-12q0-12 12-12 0 12-12 12z" fill="#fff"/>',
    anorganik: '<path d="M-3-24h6v4q3 2 3 5v7h-12v-7q0-3 3-5z" fill="#fff"/>',
    residu: '<circle cy="-16" r="6" fill="#fff"/>',
  };
  const bin = (x, y, s, cat) => at(x, y, s, shadow(14) + oneBin(0, CAT[cat], MARKS[cat]));
  const bins = (x, y, s) => at(x, y, s, shadow(46) + ["organik", "anorganik", "residu"].map((c, i) => oneBin((i - 1) * 29, CAT[c], MARKS[c])).join(""));
  const sacks = (x, y, s) => at(x, y, s, shadow(30)
    + '<path d="M-28 0q-8-18 6-26l-3-7h14l-3 7q14 8 6 26z" fill="#e9dfc4"/><path d="M-1 0q-7-14 6-21l-2-6h12l-2 6q13 7 6 21z" fill="#cfc19c"/><path d="M-23-26h14M3-21h12" stroke="#8a6a45" stroke-width="2.5"/><path d="M20 0v-14l4-5v-5h5v5l4 5V0z" fill="#7fd3dc"/>');
  const person = (dx, woman) => `<g transform="translate(${dx} 0)">${woman ? '<path d="M0-61c-13 0-13 12-12 18l-3 10q15 6 30 0l-3-10c1-6 1-18-12-18z" fill="#2f9c8f"/>' : ""}<path d="M-7 0h5l2-18h-8zM3 0h5V-18H0z" fill="#2f3338"/><path d="M-10-40q10-6 20 0l-2 24H-8z" fill="#f2a51a"/><path d="M-5-39-3-17M5-39 3-17" stroke="#fff" stroke-width="2"/><circle cy="-49" r="${woman ? 6.5 : 8}" fill="#d9a06f"/>${woman ? "" : '<path d="M-10-51q1-12 10-12t10 12z" fill="#1b6b36"/>'}</g>`;
  // Petugas kebersihan dengan gerobak berisi sampah.
  const officer = (x, y, s, woman) => at(x, y, s, shadow(42) + person(-26, woman)
    + '<path d="M-17-34 2-24" stroke="#d9a06f" stroke-width="5" stroke-linecap="round"/><path d="M-2-26h12" stroke="#2f3338" stroke-width="4"/><path d="M4-30h38l-5 22H9z" fill="#1b6b36"/><path d="M7-30q4-13 13-6 7-12 15 0 6-2 6 6z" fill="#8a7560"/><circle cx="13" cy="-34" r="4" fill="#96d435"/><circle cx="29" cy="-36" r="3.5" fill="#ffd93b"/><circle cx="23" cy="-7" r="7" fill="#2f3338"/><circle cx="23" cy="-7" r="2.5" fill="#fff"/>');
  // Timbangan pintar: dek di atas load cell, tiang dengan layar dan antena.
  const smartScale = (x, y, s) => at(x, y, s, shadow(34)
    + '<path d="M-26-5h6V0h-6zM12-5h6V0h-6z" fill="#9aa6ac"/><rect x="-31" y="-11" width="55" height="7" rx="3" fill="#fff" stroke="#3d7d18" stroke-width="1.5"/><path d="M-20-11q-7-20 9-24l-3-6h14l-3 6q16 4 9 24z" fill="#e9dfc4"/><path d="M23-4h6v-48h-6z" fill="#9aa6ac"/><rect x="14" y="-68" width="26" height="18" rx="4" fill="#0f4a3b"/><rect x="18" y="-64" width="18" height="9" rx="2" fill="#b9f55a"/><path d="M36-68v-10" stroke="#0f4a3b" stroke-width="2"/><circle cx="36" cy="-79" r="3" fill="#ff8a3d"/>');
  // Saung pilah TPS3R: atap, tiga bak, petugas.
  const tps = (x, y, s) => at(x, y, s, '<path d="M-52 0v-52h5V0zM47 0v-52h5V0z" fill="#dfe9e2"/><path d="M-62-50 0-76l62 26v6H-62z" fill="#96d435"/><path d="M0-76l62 26v6H0z" fill="#5fae20"/>'
    + bins(-14, 0, 0.72) + at(30, 0, 0.72, person(0, true)));
  const scrap = '<rect x="-4" y="-4" width="8" height="8" rx="2"';
  // Gunungan TPA dari sampah berlapis.
  const heap = (x, y, s) => at(x, y, s, `<path d="M-96 0Q-62-28-48-52-30-48-16-86 4-104 18-82 34-86 46-54 70-44 96 0Z" fill="#8a7560"/><path d="M18-82Q34-86 46-54 70-44 96 0H10Q40-40 18-82Z" fill="#6f5c4a"/>${[[-46, -30, "#e4572e"], [-14, -62, "#ffd93b"], [20, -44, "#7fd3dc"], [48, -24, "#fff"], [-4, -24, "#96d435"], [-66, -12, "#fff"], [26, -70, "#e4572e"], [4, -86, "#fff"], [64, -12, "#ffd93b"]].map(([cx, cy, c], i) => `${scrap} fill="${c}" transform="translate(${cx} ${cy}) rotate(${i * 47})"/>`).join("")}`);
  const excavator = (x, y, s) => at(x, y, s, '<rect x="-30" y="-12" width="52" height="12" rx="6" fill="#2f3338"/><path d="M-22-6h36" stroke="#8b949a" stroke-width="3" stroke-dasharray="4 5"/><path d="M-26-30h34v18h-34z" fill="#f2b21a"/><path d="M-8-46h18v34H-8z" fill="#ffd93b"/><path d="M-4-42h10v12H-4z" fill="#dff4f7"/><path d="M8-30 34-58l22 24" fill="none" stroke="#f2a51a" stroke-width="7" stroke-linejoin="round"/><path d="M48-38h18l-4 16q-12 2-14-16z" fill="#2f3338"/>');
  // Jembatan timbang: pelat di atas sensor, pos operator, truk di atasnya.
  const weighbridge = (x, y, s) => at(x, y, s, '<path d="M-62-5h8V0h-8zM36-5h8V0h-8z" fill="#9aa6ac"/><rect x="-70" y="-10" width="122" height="6" rx="2" fill="#0f4a3b"/><path d="M-70 0-84 0-70-10zM52 0h14L52-10z" fill="#cfd8d3"/>'
    + truck(-52, -48, 1) + '<path d="M62 0v-44h30V0z" fill="#fff"/><path d="M58-44h38l-4-9H62z" fill="#3d7d18"/><path d="M68-36h18v14H68z" fill="#7fb7c4"/>');

  // Ikon Surabaya, gaya kertas berlapis. (x, y) = titik tanah.
  const tugu = (x, y, s) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 0h60v-7h-60zM-23-7h46v-7h-46z" fill="#cfd8d3"/>
     <path d="M-13-14-6-168 0-184 6-168 13-14z" fill="#fff"/><path d="M0-184 6-168 13-14H0z" fill="#d9e4de"/>
     <path d="M-5-20-2-165M5-20 2-165" stroke="#9fb3aa" stroke-width="1.2" fill="none"/><path d="M-10-34h20M-9-52h18" stroke="#9fb3aa" stroke-width="2"/></g>`;
  const suramadu = (x, y, s) => {
    const pylon = (px) => `<path d="M${px - 11} 0 ${px - 4}-112h8l7 112h-6l-5-96-5 96z" fill="#fff"/><path d="M${px - 7}-52h14" stroke="#fff" stroke-width="4"/>` +
      [22, 40, 58, 74].map((d) => `<path d="M${px}-108 ${px - d}-26M${px}-108 ${px + d}-26" stroke="#fff" stroke-width="1.1" stroke-opacity=".85" fill="none"/>`).join("");
    return `<g transform="translate(${x} ${y}) scale(${s})">${pylon(-62)}${pylon(62)}<path d="M-170-26h340v8h-340z" fill="#e4572e"/><path d="M-170-18h340v3h-340z" fill="#8c2f18"/>
      ${[-140, -100, -20, 20, 100, 140].map((px) => `<path d="M${px - 3}-15h6V0h-6z" fill="#cfd8d3"/>`).join("")}</g>`;
  };
  const kapal = (x, y, s) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-62 0h10v-14h-10zM46 0h10v-14H46z" fill="#cfd8d3"/>
     <path d="M-96-30q10-18 40-18H58q34 2 42 18-10 18-42 18H-56q-30 0-40-18z" fill="#4a5a62"/><path d="M-96-30q10 18 40 18H58q32 0 42-18-8 8-42 8H-56q-30 0-40-8z" fill="#8c2f18"/>
     <path d="M-18-48v-16q0-6 8-6h22q8 0 8 6v16z" fill="#5d6f78"/><path d="M0-70v-22h8" stroke="#2f3338" stroke-width="3" fill="none"/>
     ${[-54, -36, 34, 52, 70].map((cx) => `<circle cx="${cx}" cy="-34" r="3.4" fill="#ffd93b"/>`).join("")}<path d="M-96-30h-10m4-12v24" stroke="#2f3338" stroke-width="3"/></g>`;
  // Patung Sura dan Baya (ikon Surabaya): siluet berlapis dari foto asli Taman Suroboyo.
  const SURA_BAYA_PATH = "M4.7 -158.0L3.8 -155.9L3.3 -152.2L1.6 -148.9L0.8 -146.0L-0.8 -143.7L-0.9 -142.3L-0.8 -138.3L1.4 -131.8L2.8 -130.1L3.4 -125.6L2.9 -123.4L0.6 -119.5L0.6 -117.3L-0.4 -114.0L0.0 -103.1L-0.5 -102.6L-1.3 -102.6L-1.8 -103.1L-2.8 -106.1L-5.0 -108.3L-6.2 -106.3L-6.2 -101.2L-9.2 -100.0L-10.4 -100.4L-10.7 -103.1L-9.7 -107.5L-9.4 -111.9L-11.1 -118.8L-11.1 -122.5L-5.9 -125.7L-4.8 -126.9L-6.5 -127.8L-10.1 -127.2L-10.7 -127.4L-9.7 -132.7L-11.1 -135.4L-14.7 -129.6L-15.3 -127.4L-15.8 -122.0L-18.2 -117.5L-18.5 -112.4L-17.8 -101.6L-18.4 -101.1L-19.4 -101.1L-19.1 -98.4L-20.0 -97.0L-21.5 -99.0L-22.7 -98.0L-23.1 -95.6L-23.9 -94.8L-24.3 -93.1L-25.8 -91.2L-25.9 -89.7L-26.8 -88.1L-26.8 -86.5L-27.8 -86.2L-27.8 -83.0L-26.9 -81.3L-26.6 -77.8L-28.0 -77.3L-31.4 -74.3L-34.6 -72.8L-39.2 -71.5L-39.1 -71.0L-37.6 -70.4L-34.6 -70.1L-30.8 -70.9L-25.6 -73.2L-24.9 -72.8L-25.4 -70.8L-30.8 -64.7L-31.5 -62.2L-31.2 -56.2L-31.4 -52.5L-34.3 -47.4L-35.8 -46.0L-37.0 -43.1L-37.3 -41.0L-37.3 -37.7L-37.0 -36.7L-37.2 -33.8L-38.3 -33.4L-38.8 -33.9L-39.6 -33.9L-39.6 -30.9L-38.3 -30.9L-34.2 -26.9L-34.4 -26.1L-33.8 -24.9L-32.9 -24.4L-33.2 -23.9L-34.3 -24.1L-34.7 -23.5L-34.4 -22.1L-34.9 -21.4L-34.4 -20.7L-37.1 -20.5L-37.3 -19.1L-38.2 -18.7L-37.8 -17.6L-38.2 -15.0L-37.8 -14.6L-34.6 -14.6L-34.4 -13.7L-37.0 -11.4L-38.1 -11.4L-38.7 -10.8L-38.7 -9.2L-39.6 -7.9L-43.7 -7.4L-45.5 -5.9L-44.5 -4.5L-43.2 -4.0L-35.7 -2.8L-33.7 -3.0L-33.2 -2.5L-30.7 -2.0L36.3 -2.1L38.6 -5.2L38.6 -6.0L40.3 -7.8L40.5 -10.3L42.4 -11.4L43.7 -11.3L44.6 -12.1L44.7 -13.2L45.4 -13.8L45.4 -15.8L39.0 -16.1L39.0 -17.5L40.2 -17.6L41.0 -18.4L41.1 -19.6L39.8 -20.0L39.3 -20.9L40.0 -21.2L39.6 -23.3L39.8 -24.9L41.1 -27.1L41.1 -30.4L43.5 -33.8L44.9 -38.0L44.9 -40.0L42.2 -45.4L43.0 -55.3L37.5 -64.4L37.5 -66.9L38.6 -70.3L41.9 -74.2L42.1 -77.4L41.7 -77.5L36.1 -72.5L34.2 -69.4L33.6 -69.9L33.6 -72.6L34.6 -75.4L34.9 -79.9L35.6 -81.4L35.9 -92.1L34.4 -96.0L30.0 -102.1L30.0 -106.7L29.5 -107.3L29.5 -108.6L30.0 -108.8L31.8 -108.2L34.2 -108.2L35.9 -108.8L36.2 -109.5L34.1 -110.6L32.1 -112.6L31.0 -115.3L28.9 -117.4L28.9 -119.4L28.2 -120.3L28.3 -124.6L26.6 -129.7L26.9 -132.3L27.4 -133.1L27.5 -140.5L27.1 -140.6L23.5 -135.9L21.5 -130.1L20.9 -126.9L18.5 -130.6L17.1 -133.9L17.5 -135.9L19.5 -138.4L19.5 -139.1L18.9 -139.6L17.1 -139.6L13.4 -135.7L13.2 -132.7L14.1 -130.1L16.3 -127.1L17.8 -123.8L18.4 -120.2L18.4 -115.5L19.0 -114.4L14.8 -111.1L14.1 -111.1L13.3 -111.9L12.4 -114.1L10.1 -112.6L9.6 -116.4L7.9 -122.2L7.8 -128.6L7.3 -129.2L7.3 -130.6L5.9 -133.1L5.8 -135.0L4.9 -136.7L4.4 -139.3L4.3 -145.5L5.8 -148.8L6.5 -153.8L6.3 -156.1ZM-4.0 -36.2L-3.8 -35.7L-4.0 -35.4L-4.1 -32.3L-4.7 -30.7L-4.8 -28.2L-5.5 -27.8L-6.5 -28.8L-6.7 -35.4L-6.0 -36.1ZM-14.2 -37.6L-14.0 -37.3L-14.1 -32.4L-15.7 -30.2L-16.6 -29.4L-16.8 -30.2L-16.3 -31.3L-16.3 -32.9L-15.8 -33.6L-15.6 -36.1L-15.3 -36.7ZM11.6 -39.0L12.3 -38.5L12.8 -37.5L12.8 -36.1L11.8 -33.9L11.4 -34.1ZM28.4 -40.1L28.7 -39.8L28.8 -38.3L28.5 -38.1L27.8 -38.2L27.8 -37.6L28.2 -37.2L28.2 -36.7L28.8 -36.3L28.8 -35.1L28.2 -34.1L27.3 -34.3L27.8 -34.8L27.7 -35.1L27.3 -35.1L26.1 -34.1L25.9 -34.7L26.8 -35.7L27.5 -35.8L27.4 -37.2L26.9 -37.7L26.9 -38.8ZM30.4 -42.4L30.8 -42.1L30.8 -40.3L30.0 -40.1L29.7 -41.6ZM-5.9 -48.5L-5.4 -48.4L-3.3 -45.9L-3.0 -44.6L-3.4 -44.2L-4.4 -44.1L-5.3 -45.6L-5.3 -46.8L-5.9 -47.6ZM-18.2 -51.7L-17.2 -49.1L-15.7 -46.9L-14.7 -42.0L-15.7 -42.0L-16.2 -44.4L-16.6 -44.5L-17.6 -43.0L-17.8 -41.5L-20.0 -36.6L-20.0 -34.8L-21.2 -30.7L-21.2 -26.9L-20.9 -26.3L-21.2 -26.0L-21.9 -26.5L-22.0 -25.6L-22.5 -25.4L-23.0 -26.0L-23.5 -29.3L-22.6 -32.4L-19.2 -40.6L-20.2 -48.9L-18.9 -51.3ZM34.1 -62.0L39.1 -53.9L39.1 -50.0L38.2 -47.5L38.2 -44.4L35.6 -41.6L35.2 -40.5L34.7 -40.8L32.9 -46.5L29.7 -50.4L32.4 -53.2L33.4 -54.9ZM-23.5 -66.0L-21.2 -63.8L-20.4 -61.6L-20.1 -55.9L-22.2 -52.4L-23.6 -51.4L-24.4 -48.6L-28.9 -43.1L-29.8 -39.5L-29.9 -34.7L-30.3 -34.4L-31.0 -34.8L-31.3 -39.3L-30.9 -46.4L-28.4 -49.1L-27.3 -51.9L-27.7 -57.3L-27.4 -62.1L-26.9 -63.1L-24.0 -66.0ZM15.3 -66.2L15.6 -65.7L15.0 -63.2L14.6 -57.9L14.1 -57.4L11.8 -57.6L11.3 -58.3L12.2 -65.6L12.6 -66.0ZM-8.9 -68.9L-8.5 -68.4L-8.5 -66.4L-10.6 -62.6L-11.1 -62.2L-11.3 -62.5L-11.3 -67.5L-11.7 -68.2L-11.4 -68.5L-9.7 -68.5ZM-2.1 -71.8L-1.3 -70.4L-0.1 -63.8L0.8 -62.2L1.9 -57.3L1.9 -48.4L1.5 -46.5L-0.1 -47.0L-1.8 -49.9L-4.8 -53.5L-4.8 -57.7L-3.8 -68.2ZM2.9 -72.6L3.9 -72.6L4.1 -72.4L3.9 -70.0L3.6 -69.8L3.3 -69.9L2.6 -72.0ZM1.9 -75.2L2.4 -75.8L4.4 -75.7L4.1 -75.2L3.5 -75.2L3.1 -74.7ZM-1.1 -87.7L1.4 -88.0L6.0 -87.2L6.0 -83.8L2.6 -86.0L1.0 -85.8L0.8 -83.7L1.5 -83.3L1.3 -82.5L2.1 -82.2L1.9 -81.6L2.8 -81.7L3.9 -80.3L3.8 -79.4L4.3 -79.1L3.9 -78.2L5.0 -78.1L5.5 -77.2L5.2 -76.3L1.4 -77.3L0.8 -77.9L0.3 -81.7L-1.4 -86.8ZM4.0 -92.9L4.8 -92.4L5.3 -90.5L5.2 -90.0L4.8 -90.1L3.5 -92.0ZM29.3 -95.3L31.0 -93.0L31.3 -88.0L30.4 -82.2L30.7 -79.1L28.5 -76.2L27.4 -76.5L27.1 -84.8L27.4 -86.2L29.4 -88.2L29.0 -90.9L27.5 -91.2L28.0 -93.4ZM21.6 -110.1L22.4 -108.3L22.9 -105.3L23.0 -93.5L23.5 -92.5L23.5 -88.1L21.5 -86.0L19.9 -83.2L19.4 -79.2L18.7 -78.8L15.7 -80.7L14.0 -81.1L12.3 -80.8L11.1 -82.1L11.1 -88.7L10.7 -89.7L10.4 -97.0L12.4 -99.2L16.3 -99.5L19.4 -101.7L19.9 -103.1L17.1 -105.5ZM-14.1 -114.6L-13.4 -114.2L-13.2 -113.0L-12.8 -112.6L-12.8 -109.2L-13.2 -108.8L-13.6 -109.1L-13.6 -110.1L-14.3 -110.9L-14.3 -113.7Z";
  const suraBaya = (x, y, s, color = "#0e4d3a") => at(x, y, s,
    `<ellipse cy="1" rx="34" ry="4" fill="#000" opacity=".2"/>`
    + `<path d="${SURA_BAYA_PATH}" fill="#bfe8d6" opacity=".45" fill-rule="evenodd" transform="translate(-1.2 -1)"/>`
    + `<path d="${SURA_BAYA_PATH}" fill="${color}" fill-rule="evenodd"/>`);

  // Potret ilustrasi petugas (dipakai bila belum ada foto asli). Nama dikenal menentukan perempuan atau laki-laki;
  // nama lain memakai potret netral (helm, tanpa ciri rambut).
  const WOMEN = { "Siti Rahmawati": "hijab", "Dewi Lestari": "tail", "Rina Kusuma": "long", "Nur Aini": "hijab", "Fitri Handayani": "hijab", "Yuni Astuti": "tail" };
  const MEN = ["Bambang Sutrisno", "Agus Prasetyo", "Hendra Wijaya", "Slamet Riyadi", "Joko Santoso", "Wahyu Hidayat"];
  const avatar = (name) => {
    const who = String(name || "?").trim();
    const h = [...who].reduce((a, c) => a + c.charCodeAt(0), 0);
    const pick = (list, k) => list[(h >> k) % list.length];
    const skin = pick(["#f1c7a1", "#d9a06f", "#b97a50", "#e8b48c"], 0);
    const cap = pick(["#1b6b36", "#0f4a3b", "#3d7d18", "#2f9c8f"], 1);
    const style = WOMEN[who] || (MEN.includes(who) ? "man" : "neutral");
    const hair = "#2b211d";
    const back = style === "hijab" ? `<path d="M48 12C24 12 22 34 24 50Q24 66 16 80Q48 92 80 80Q72 66 72 50C74 34 72 12 48 12Z" fill="${cap}"/>`
      : style === "long" ? `<path d="M48 18C26 18 26 40 27 56L24 74Q48 82 72 74L69 56C70 40 70 18 48 18Z" fill="${hair}"/>`
      : style === "tail" ? `<path d="M64 30q22 6 14 40-12-6-14-22z" fill="${hair}"/>` : "";
    const head = style === "hijab"
      ? `<ellipse cx="48" cy="42" rx="15" ry="18" fill="${skin}"/><path d="M33 36c2-18 28-18 30 0-8-7-22-7-30 0z" fill="${cap}"/><path d="M34 54q14 14 28 0l4 12q-18 14-36 0z" fill="${cap}"/><path d="M34 30q14-7 28 0" stroke="#0b2e26" stroke-width="3" fill="none"/>`
      : `<ellipse cx="48" cy="40" rx="18" ry="20" fill="${skin}"/>${style === "long" || style === "tail" ? `<path d="M30 42c-2-12 4-18 8-12q8 4 24 0c6-4 8 4 4 12 4-22-40-24-36 0z" fill="${hair}"/>` : ""}<path d="M28 34c0-30 40-30 40 0-12-6-28-6-40 0z" fill="${cap}"/><path d="M27 34c12-7 32-7 46 1-14-2-32-2-46-1z" fill="#0b2e26"/>`;
    const lashes = WOMEN[who] ? '<path d="M37 40l3 1M59 40l-3 1" stroke="#2f3338" stroke-width="1.4"/>' : "";
    return `<svg viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="48" fill="${pick(["#dcf49a", "#c6f6ee", "#ffe9a8", "#e4f5c4"], 2)}"/>${back}
      <path d="M16 90c3-22 17-30 32-30s29 8 32 30a48 48 0 0 1-64 0z" fill="#f2a51a"/><path d="M30 66l8 28h-8zM66 66l-8 28h8z" fill="#fff" opacity=".85"/>
      ${style === "hijab" ? "" : `<path d="M41 50h14v14q-7 7-14 0z" fill="${skin}"/>`}${head}
      <circle cx="41" cy="42" r="2.2" fill="#2f3338"/><circle cx="55" cy="42" r="2.2" fill="#2f3338"/>${lashes}<path d="M42 50q6 5 12 0" stroke="#7a3b2a" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>`;
  };

  // Isi langit: awan beberapa ukuran, kawanan burung, pesawat berekor asap, balon udara, bulan.
  const puff = (x, y, s, fill, op) => cloud(x, y, s).replace('fill="#fff"', `fill="${fill || "#fff"}" opacity="${op || 1}"`);
  const flock = (x, y, s) => [[0, 0, 0.55], [24, -12, 0.4], [38, 8, 0.34], [60, -4, 0.26]].map(([dx, dy, k], i) => bird(x + dx * s, y + dy * s, k * s, i)).join("");
  const plane = (x, y, s, trail) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="plane"><path d="M-150 3H-34M-120 11H-40" stroke="${trail || "#fff"}" stroke-width="3" stroke-linecap="round" stroke-dasharray="26 8 12 8" opacity=".75"/><path d="M-30 0q0-7 12-7h36q16 1 20 8-6 6-20 6h-34q-14 0-14-7z" fill="#fff" stroke="#3f5160" stroke-width="1.5"/><path d="M-4 3-22 24h11l28-20zM-28-3l-7-17h8l15 14z" fill="#5fae20"/><path d="M2-3h4M11-3h4M20-3h4" stroke="#3f5160" stroke-width="3" stroke-linecap="round"/></g></g>`;
  const balloon = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="balloon"><path d="M0-44c22 0 30 16 30 28 0 18-18 28-24 38H-6c-6-10-24-20-24-38 0-12 8-28 30-28z" fill="#f2a51a"/><path d="M0-44c10 0 14 16 14 28S8 12 4 22h-8c-4-10-10-20-10-38s4-28 14-28z" fill="#e4572e"/><path d="M-5 22-6 34M5 22 6 34" stroke="#8a6a45" stroke-width="1.5"/><rect x="-9" y="33" width="18" height="13" rx="3" fill="#8a6a45"/></g></g>`;
  const moon = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="46" fill="#ffd93b" opacity=".14"/><circle r="28" fill="#ffe680"/><circle cx="-9" cy="-6" r="5" fill="#f4cf45"/><circle cx="8" cy="9" r="7" fill="#f4cf45"/></g>`;
  const layer = (depth, body) => `<g data-depth="${depth}">${body}</g>`;
  const frame = (w, h, body) => `<svg class="scene" viewBox="0 0 ${w} ${h}" aria-hidden="true">${body}</svg>`;

  // Langit footer (gelap). Tengah atas dikosongkan untuk judul dan tombol.
  function night(w, h) {
    if (w < 700) return frame(w, h, layer(8, puff(8, 22, 0.55, "#fff", 0.85) + puff(w - 92, h - 335, 0.7, "#fff", 0.8) + puff(24, h - 300, 0.4, "#fff", 0.6))
      + layer(14, flock(w * 0.5, h - 315, 0.8).replace(/#3f4a63/g, "#bfe8df") + moon(w - 36, h - 262, 0.55)) + layer(20, plane(150, h - 280, 0.7) ));
    return frame(w, h, layer(6, puff(w * 0.05, 90, 1.5, "#fff", 0.92) + puff(w * 0.2, 205, 0.7, "#fff", 0.7) + puff(w * 0.8, 150, 1.15, "#fff", 0.88) + puff(w * 0.66, 292, 0.55, "#fff", 0.6) + puff(w * 0.33, 308, 0.45, "#fff", 0.5) + puff(w * 0.93, 285, 0.75, "#fff", 0.75))
      + layer(12, (flock(w * 0.22, 120, 1.2) + flock(w * 0.71, 245, 0.9)).replace(/#3f4a63/g, "#bfe8df") + moon(w * 0.91, 85, 1) + balloon(w * 0.13, 280, 0.9))
      + layer(22, plane(w * 0.77, 70, 1)));
  }
  // Langit bagian terang (hero): awan kebiruan agar terlihat di atas putih. w, h = ukuran bagian.
  function day(w, h) {
    if (w < 900) return frame(w, h, layer(8, puff(6, 14, 0.5, "#dff1f6") + puff(w - 74, 130, 0.55, "#dff1f6")) + layer(16, balloon(34, 130, 0.55) + flock(w - 80, 40, 0.7)));
    return frame(w, h, layer(5, puff(w * 0.36, 40, 1.1, "#e1f2f6") + puff(w * 0.06, 70, 0.6, "#e8f5f8") + puff(w * 0.43, h * 0.6, 0.8, "#e8f5f8") + puff(w * 0.9, h * 0.2, 0.75, "#e1f2f6") + puff(w * 0.3, h - 245, 0.5, "#e8f5f8"))
      + layer(12, balloon(w * 0.43, h * 0.34, 1) + flock(w * 0.27, 90, 1))
      + layer(20, plane(w * 0.52, 62, 0.95, "#bfe0ea")));
  }

  // Gelombang bukit penyambung antarbagian landing; ikut parallax.
  const wave = (a, b, fill) =>
    `<svg class="scene wave" viewBox="0 0 1200 170" preserveAspectRatio="none" aria-hidden="true">
      <g data-depth="34"><path d="M-40 96C180 20 360 150 600 92S1000 20 1240 80v140H-40z" fill="${a}"/></g>
      <g data-depth="18"><path d="M-40 128C200 70 420 168 660 122s400-56 580-8v110H-40z" fill="${b}"/></g>
      <g data-depth="0"><path d="M-40 156C260 112 460 176 720 148s360-30 520-2v60H-40z" fill="${fill}"/></g>
    </svg>`;

  let uid = 0;

  // Adegan bundar seperti acuan utama.
  function hero() {
    const id = "sc" + ++uid;
    const ring = (r, fill, phase, depth) =>
      `<g data-depth="${depth}"><path d="${blob(300, 300, r, r * 0.035, phase)}" fill="${fill}" filter="url(#${id}s)"/></g>`;
    return `<svg class="scene" viewBox="0 0 600 600" role="img" aria-label="Ilustrasi alur sampah: dipilah di TPS3R, ditimbang, lalu diangkut ke TPA">
      <defs>
        <filter id="${id}s" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="7" stdDeviation="9" flood-color="#2c5c0c" flood-opacity=".38"/></filter>
        <clipPath id="${id}c"><path d="${blob(300, 300, 188, 7, 4)}"/></clipPath>
        <linearGradient id="${id}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fd0e6"/><stop offset="1" stop-color="#c6f6ee"/></linearGradient>
      </defs>
      ${ring(286, "#a6d93a", 0.4, 6)}
      ${ring(254, "#86c41f", 1.9, 10)}
      ${ring(222, "#68a816", 3.1, 14)}
      <g data-depth="18"><path d="${blob(300, 300, 194, 7, 4)}" fill="#4f8d10" filter="url(#${id}s)"/>
        <g clip-path="url(#${id}c)">
          <rect x="90" y="90" width="420" height="420" fill="url(#${id}sky)"/>
          <g data-depth="6"><circle cx="228" cy="196" r="38" fill="#ffd93b" filter="url(#${id}s)"/></g>
          <g data-depth="9"><path d="M110 390 232 292l30 14 52-40 46 48 30-8 130 92v60H110z" fill="#3f5160"/></g>
          <g data-depth="14"><path d="M90 380c60-34 120-16 168 4s122-34 262-6v140H90z" fill="#86c41f" filter="url(#${id}s)"/></g>
          <g data-depth="20"><path d="M90 424c80-40 160 4 232-8s120-20 198-4v110H90z" fill="#4f9a1c" filter="url(#${id}s)"/>
            ${turbine(150, 408, 0.9)}${heap(204, 408, 0.5)}${excavator(214, 372, 0.5)}
            ${tps(294, 412, 0.86)}${smartScale(366, 418, 0.8)}
          </g>
          <g data-depth="26"><path d="M90 462c90-24 150 18 240 2s130-22 190-6v70H90z" fill="#2f7415" filter="url(#${id}s)"/>${officer(232, 452, 0.78)}${weighbridge(334, 466, 0.68)}</g>
        </g>
      </g>
      <g data-depth="30">
        <path d="M398 452c6-60 4-116-6-160l-34-32 8-6 30 24c-2-28-8-46-18-62l10-4c14 18 22 40 24 66l30-36 8 7-34 46c4 54 6 102 10 157z" fill="#8a6a45"/>
        <g filter="url(#${id}s)"><path d="${blob(398, 188, 86, 11, 2)}" fill="#4f8d10"/></g>
        <path d="${blob(384, 176, 56, 8, 5)}" fill="#68a816"/><path d="${blob(440, 232, 40, 6, 1)}" fill="#5c9c13"/>
      </g>
      <g data-depth="38">${cloud(36, 226, 0.95)}${cloud(470, 340, 1.05)}${cloud(20, 330, 0.6)}</g>
      <g data-depth="48">${bird(330, 58, 0.9, 0)}${bird(448, 92, 0.65, 1.4)}${bird(254, 112, 0.45, 2.6)}${bird(236, 250, 0.3, 3)}${bird(300, 236, 0.36, 1)}</g>
    </svg>`;
  }

  // Lanskap kota memanjang: panel samping dasbor dan halaman masuk.
  function city(opts) {
    const o = Object.assign({ sky: false, variant: "kota" }, opts);
    const pine = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-52 16-24H8l14 22h-8l14 22h-56l14-22h-8l14-22h-8z" fill="#1c6a45"/>`;
    const tower = (x, h, w, fill) => `<g><rect x="${x}" y="${360 - h}" width="${w}" height="${h}" rx="5" fill="${fill}"/>${Array.from({ length: Math.floor(h / 16) }, (_, i) => `<path d="M${x + 6} ${372 - h + i * 16}h${w - 12}" stroke="#fff" stroke-opacity=".35" stroke-width="3"/>`).join("")}</g>`;
    const towers = (list) => list.map((t) => tower(...t)).join("");
    const skyline = {
      kota: towers([[70, 150, 48, "#2fb3b0"], [124, 196, 34, "#7fcb7a"], [166, 112, 44, "#43a7c9"], [240, 160, 38, "#2f9c8f"], [284, 100, 56, "#57c1a0"]]),
      tugu: towers([[74, 112, 44, "#2fb3b0"], [124, 84, 34, "#43a7c9"], [262, 96, 38, "#2f9c8f"], [306, 68, 46, "#57c1a0"]]) + tugu(208, 352, 1.1),
      suramadu: towers([[92, 76, 30, "#2fb3b0"], [282, 62, 34, "#57c1a0"]]) + suramadu(200, 354, 1),
      kapal: towers([[56, 150, 36, "#2fb3b0"], [100, 106, 40, "#7fcb7a"], [296, 140, 40, "#2f9c8f"]]) + kapal(206, 350, 0.92),
      surabaya: towers([[62, 132, 38, "#2fb3b0"], [108, 96, 36, "#7fcb7a"], [266, 118, 38, "#2f9c8f"], [310, 88, 42, "#57c1a0"]]) + suraBaya(200, 356, 1.05),
    }[o.variant] || "";
    const monument = o.variant === "surabaya" ? "" : o.variant === "kapal" ? suraBaya(128, 372, 0.60) : suraBaya(124, 366, 0.68);
    return `<svg class="scene" viewBox="0 0 400 500" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      ${o.sky ? '<rect width="400" height="500" fill="#13675a"/>' : ""}
      <g data-depth="6">${cloud(46, 70, 0.55)}${cloud(280, 128, 0.42)}${puff(168, 168, 0.3, "#fff", 0.7)}${puff(30, 196, 0.38, "#fff", 0.8)}${flock(190, 60, 0.8)}</g>
      <g data-depth="11">${plane(252, 78, 0.55)}${balloon(106, 150, 0.45)}</g>
      <g data-depth="14">${skyline}</g>
      <g data-depth="14">${turbine(338, 332, 0.8)}${turbine(42, 345, 0.62)}<path d="M0 360c70-40 150-6 220-10s120-34 180-14v164H0z" fill="#2b8a4e"/>${pine(28, 352, 0.8)}${pine(366, 336, 0.9)}${pine(334, 344, 0.65)}${monument}${o.variant === "kota" ? house(196, 316, 0.8) : house(298, 308, 0.7)}</g>
      <g data-depth="20"><path d="M0 408c90-34 170 24 250 4s100-24 150-12v100H0z" fill="#8fd1b9"/><path d="M0 440c100-30 150 30 260 14s90-16 140-6v52H0z" fill="#17603a"/>${truck(116, 392, 0.9)}${bins(262, 424, 0.8)}</g>
      <g data-depth="26"><path d="M0 470c30-34 64-30 80-8 24-24 60-18 70 12v26H0zM264 500c10-40 58-52 80-22 20-18 46-12 56 4v18z" fill="#0d3f2a"/></g>
    </svg>`;
  }

  // Daun dan bunga bingkai tepi: kertas berlapis, dua sisi beda terang, tulang daun, bayangan lunak.
  function leaves() {
    const line = (d, w, c) => `<path d="${d}" fill="none" stroke="${c || "#e4f5c4"}" stroke-width="${w || 2}" stroke-linecap="round" opacity=".75"/>`;
    const lift = (d) => `<path d="${d}" fill="#0d3f2a" opacity=".2" transform="translate(5 7)"/>`;
    const half = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
    // Dua belah daun dari satu sisi (dicerminkan), warna terang dan gelap.
    const blade = (d, light, dark) => `${lift(d)}<g transform="translate(200 0) scale(-1 1)">${lift(d)}</g>${half(d, light)}<g transform="translate(200 0) scale(-1 1)">${half(d, dark)}</g>`;
    const monstera = () => blade("M101 40C80 6 34 18 18 56L62 78 12 80C8 94 10 106 14 118L66 112 22 140C30 154 40 164 52 172L78 142 70 182C80 188 90 192 101 194Z", "#3d8b2f", "#2a6b25")
      + line("M100 40V192", 4) + [[56, 30, 50], [100, 62, 70], [134, 66, 104], [162, 80, 134]].map(([y, x, ty]) => line(`M100 ${y + 12}Q80 ${y} ${x - 20} ${ty - 40}M100 ${y + 12}Q120 ${y} ${220 - x} ${ty - 40}`)).join("")
      + `<ellipse cx="74" cy="92" rx="5" ry="11" fill="#e4f5c4" opacity=".55" transform="rotate(50 74 92)"/><ellipse cx="130" cy="124" rx="5" ry="10" fill="#e4f5c4" opacity=".4" transform="rotate(-50 130 124)"/>`;
    const heart = () => blade("M101 44C84 14 28 18 26 76 24 128 64 168 101 194Z", "#9bd23f", "#74b526")
      + line("M100 44V192", 3.5, "#f4fbe9") + [74, 100, 126, 150].map((y) => line(`M100 ${y + 14}Q78 ${y + 2} ${42 + (y - 74) * 0.35} ${y - 14}M100 ${y + 14}Q122 ${y + 2} ${158 - (y - 74) * 0.35} ${y - 14}`, 2, "#f4fbe9")).join("");
    const banana = () => blade("M101 6C66 22 48 62 52 104L84 112 54 118C58 150 76 178 101 192Z", "#62b32b", "#3f8f1d")
      + line("M100 8Q96 100 100 200", 5, "#cfeb8e") + Array.from({ length: 10 }, (_, i) => line(`M99 ${36 + i * 15}L62 ${22 + i * 15}M101 ${36 + i * 15}L138 ${22 + i * 15}`, 1.2)).join("");
    const palm = () => [-78, -52, -26, 0, 26, 52, 78].map((a, i) => `<g transform="rotate(${a} 100 186)">${lift("M100 186Q82 110 100 14Q118 110 100 186Z")}${half("M100 186Q82 110 100 14Z", i % 2 ? "#2f8a4a" : "#4f9a1c")}${half("M100 186Q118 110 100 14Z", i % 2 ? "#1b6b36" : "#3d7d18")}${line("M100 180V28", 1.4)}</g>`).join("") + '<circle cx="100" cy="186" r="9" fill="#8a6a45"/>';
    const fern = () => `${line("M104 198Q88 110 128 10", 5, "#1b6b36")}${Array.from({ length: 10 }, (_, i) => {
      const y = 176 - i * 16, x = 100 + Math.max(0, i - 4) * 4.4, k = 1 - i * 0.065;
      return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0Q-34 -26-70 -4-40 14 0 0Z" fill="#77bd2a"/><path d="M0 0Q34 -34 66 -22 42 6 0 0Z" fill="#4f9a1c"/>${line("M-4 0L-56 -4M4 -3L52 -19", 1.6)}</g>`;
    }).join("")}`;
    const petals = (d, fill, edge) => [0, 72, 144, 216, 288].map((a) => `<g transform="rotate(${a} 100 100)">${lift(d)}<path d="${d}" fill="${fill}" stroke="${edge}" stroke-width="2"/></g>`).join("");
    const frangipani = () => petals("M100 100C60 78 56 24 92 14 128 10 138 62 100 100Z", "#fffdf4", "#e6dfae")
      + petals("M100 100C88 84 86 62 98 52 108 66 110 84 100 100Z", "#ffd93b", "#f2b21a") + '<circle cx="100" cy="100" r="7" fill="#f2a51a"/>';
    const hibiscus = () => petals("M100 100C54 86 40 36 70 18 84 10 92 22 100 18 108 22 118 10 132 18 160 38 146 86 100 100Z", "#f0553d", "#c8381f")
      + petals("M100 100Q90 76 100 52Q110 76 100 100Z", "#b82b18", "#b82b18") + line("M100 100Q128 84 148 52", 6, "#ffd93b") + [[148, 52], [157, 60], [139, 44], [158, 46]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#ffd93b"/>`).join("");
    const paradise = () => `${line("M100 200Q92 140 108 104", 8, "#2f7a2a")}${[-62, -36, -10, 18].map((a, i) => `<g transform="rotate(${a} 104 114)">${lift("M104 114C86 82 90 40 104 10 118 40 122 82 104 114Z")}<path d="M104 114C86 82 90 40 104 10Z" fill="${i % 2 ? "#ffb52e" : "#f7743a"}"/><path d="M104 114C122 82 118 40 104 10Z" fill="${i % 2 ? "#f2941a" : "#e4572e"}"/></g>`).join("")}<path d="M102 112Q124 70 152 76 130 90 106 114Z" fill="#3f6fd1"/><path d="M48 126Q104 90 190 112 118 156 48 126Z" fill="#3d7d18"/>${line("M56 126Q114 120 184 113", 2)}`;
    const bud = () => `${line("M96 200Q92 130 128 56M95 150Q70 120 52 100M104 112Q140 108 160 88", 6, "#3d7d18")}${[[128, 56, 1, "#ff8fa8", "#e86383"], [52, 100, 0.8, "#ffd93b", "#f2b21a"], [160, 88, 0.62, "#ff8fa8", "#e86383"]].map(([x, y, k, a, b]) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 4C-30-8-24-40 0-58Z" fill="${a}"/><path d="M0 4C30-8 24-40 0-58Z" fill="${b}"/><path d="M0 8Q-26 0-22-24Q-8-6 0-6Q8-6 22-24 26 0 0 8Z" fill="#5fae20"/></g>`).join("")}<path d="M94 168Q56 176 36 146 74 138 94 168Z" fill="#77bd2a"/><path d="M97 140Q128 150 152 130 120 118 97 140Z" fill="#4f9a1c"/>`;
    const art = { monstera, heart, banana, palm, fern, frangipani, hibiscus, paradise, bud };
    return (k) => `<svg viewBox="0 0 200 200" aria-hidden="true">${(art[k] || monstera)()}</svg>`;
  }

  // Panorama footer: satu gambar utuh selebar wadah (satuan = piksel), jadi tidak ada petak atau potongan.
  function skyline(w, h) {
    const k = Math.max(0, Math.min(1, (w - 390) / 1100));
    const base = h - 92;
    const gy = (x) => Math.round((base + Math.sin((x / w) * 9 + 0.6) * 7 + Math.sin((x / w) * 23) * 3) * 10) / 10;
    const land = (fn, fill) => {
      let d = `M-60 ${h + 80}V${fn(0)}`;
      for (let x = 0; x <= w; x += 12) d += `L${x} ${fn(x)}`;
      return `<path d="${d}L${w + 60} ${fn(w)}V${h + 80}Z" fill="${fill}"/>`;
    };
    const rnd = (i) => { const v = Math.sin(i * 91.7 + 3.1) * 4375.5; return v - Math.floor(v); };
    let town = "", x = -10, i = 0;
    while (x < w + 20) {
      const bw = 18 + rnd(i) * 30, bh = 24 + rnd(i + 40) * (44 + 56 * k), top = base - bh;
      town += `<rect x="${x}" y="${top}" width="${bw}" height="${bh + 30}" rx="4" fill="${["#1d7a70", "#228a7d", "#2b9a8a", "#1f8573"][i % 4]}"/>`;
      for (let y = top + 10; y < base - 8; y += 13) town += `<path d="M${x + 5} ${y}h${bw - 10}" stroke="#fff" stroke-opacity=".2" stroke-width="2"/>`;
      x += bw + 4 + rnd(i + 80) * 26;
      i++;
    }
    const tree = (tx, s, round) => `<g transform="translate(${tx} ${gy(tx) + 3}) scale(${s})">${round
      ? '<path d="M-2 0h4v-20h-4z" fill="#8a6a45"/><circle cy="-30" r="16" fill="#5fae20"/><path d="M0-46a16 16 0 0 1 0 32z" fill="#3d7d18"/>'
      : '<path d="M-2 0h4v-8h-4z" fill="#8a6a45"/><path d="M0-48 15-8h-30z" fill="#1c6a45"/><path d="M0-48 15-8H0z" fill="#134f33"/>'}</g>`;
    const wide = w >= 900;
    const bs = wide ? 0.36 + 0.74 * k : 0.4 + 0.65 * k;
    const ks = wide ? 0.5 + 0.68 * k : 0.5 + 0.62 * k;
    const ts = 0.72 + 0.56 * k;
    const sbs = wide ? 0.6 + 0.52 * k : 0.6 + 0.45 * k;
    const bx = w * 0.19;
    const tux = w * (wide ? 0.54 : 0.62);
    const sbx = w * (wide ? 0.735 : 0.46);
    const kx = w * (wide ? 0.865 : 0.85);
    const mills = (wide ? [[0.03, 0.8], [0.97, 0.75]] : w >= 520 ? [[0.71, 0.45]] : [])
      .map(([f, s]) => turbine(w * f, gy(w * f) + 1, s + k * 0.2)).join("");
    const hs = 0.62 + 0.23 * k;
    const story = wide
      ? `${tps(w * 0.375, gy(w * 0.375) + 2, 0.8 + 0.2 * k)}${officer(w * 0.435, gy(w * 0.435) + 2, 0.75 + 0.15 * k, true)}${w >= 1150 ? sacks(w * 0.075, gy(w * 0.075) + 2, 0.85) : ""}${heap(w * 0.625, gy(w * 0.625) + 3, hs)}${excavator(w * 0.625, gy(w * 0.625) - Math.round(85 * hs), hs * 0.92)}${smartScale(w * 0.485, gy(w * 0.485) + 2, 0.75 + 0.12 * k)}`
      : "";
    const taken = [[bx, 185 * bs], [tux, 42 * ts], [sbx, 60 * sbs], [kx, 108 * ks]].concat(wide ? [[w * 0.43, w * 0.09], [w * 0.625, 92 * hs], [w * 0.075, 42]] : [[w * 0.71, 22]]);
    const trees = Array.from({ length: Math.round(w / 150) }, (_, n) => {
      const x0 = (n + rnd(n + 7)) * 150;
      return taken.some(([c, r]) => Math.abs(x0 - c) < r) ? "" : tree(x0, 0.55 + rnd(n) * 0.4, n % 3 === 1);
    }).join("");
    const water = gy(bx) + 4;
    const sea = `<path d="M${bx - 188 * bs} ${water - 8}Q${bx} ${water - 16} ${bx + 188 * bs} ${water - 8}Q${bx + 150 * bs} ${water + 22} ${bx} ${water + 24}T${bx - 188 * bs} ${water - 8}Z" fill="#7fd3dc"/>
      <path d="M${bx - 90 * bs} ${water + 6}h${60 * bs}M${bx + 24 * bs} ${water + 12}h${74 * bs}" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>`;
    const road = (px) => base + 40 + Math.sin((px / w) * 7) * 8;
    const cs = 0.55 + 0.35 * k, onRoad = (f) => road(w * f) + 16;
    const traffic = weighbridge(w * 0.72, onRoad(0.72), cs) + truck(w * 0.28, onRoad(0.28) - 38 * cs, cs) + bins(w * (wide ? 0.55 : 0.5), onRoad(wide ? 0.55 : 0.5), cs);
    return `<svg class="scene" viewBox="0 0 ${w} ${h}" role="img" aria-label="Panorama Surabaya dengan Suramadu, Tugu Pahlawan, Patung Sura dan Baya, Monumen Kapal Selam, dan perjalanan sampah dari TPS3R sampai TPA">
      <g data-depth="3">${town}</g>
      <g data-depth="8">${land(gy, "#2b8a4e")}${sea}${suramadu(bx, water, bs)}${mills}${tugu(tux, gy(tux) + 2, ts)}${suraBaya(sbx, gy(sbx) + 3, sbs)}${kapal(kx, gy(kx) + 1, ks)}${story}${trees}</g>
      <g data-depth="8">${land(road, "#8fd1b9")}${land((px) => road(px) + 20, "#17603a")}${traffic}</g>
      <g data-depth="8">${land((px) => h - 18 + Math.sin(px / 47) * 5 + Math.sin(px / 131) * 7, "#0d3f2a")}</g>
    </svg>`;
  }

  // Gerak: gulir + pointer menggeser tiap lapisan sesuai data-depth.
  function parallax(root) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let px = 0, py = 0, ticking = false;
    const apply = () => {
      ticking = false;
      (root || document).querySelectorAll(".scene").forEach((svg) => {
        const rect = svg.getBoundingClientRect();
        if (rect.bottom < -100 || rect.top > innerHeight + 100) return;
        const scroll = Math.max(-1, Math.min(1, (rect.top + rect.height / 2 - innerHeight / 2) / innerHeight));
        const strength = svg.classList.contains("wave") ? 2.2 : 0.8; // bukit penyambung lebih terasa
        svg.querySelectorAll("[data-depth]").forEach((g) => {
          const d = Number(g.dataset.depth);
          g.style.transform = `translate(${(px * d) / 3}px, ${(py * d) / 4 + scroll * d * strength}px)`;
        });
      });
      document.querySelectorAll("[data-speed]").forEach((el) => {
        const speed = Number(el.dataset.speed);
        // Ayunan terbatas: hiasan tepi tidak boleh hanyut ke atas teks atau tombol.
        el.style.translate = `${px * speed * 30}px ${Math.sin(scrollY / 260 + speed * 40) * speed * 90 + py * speed * 20}px`;
      });
    };
    const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(apply); } };
    addEventListener("scroll", queue, { passive: true });
    addEventListener("pointermove", (e) => {
      px = e.clientX / innerWidth - 0.5;
      py = e.clientY / innerHeight - 0.5;
      queue();
    }, { passive: true });
    apply();
  }

  window.Scene = { hero, city, night, day, plane, balloon, flock, leaf: leaves(), skyline, bin, bins, sacks, officer, smartScale, tps, heap, excavator, weighbridge, cloud, bird, truck, house, turbine, tugu, suramadu, kapal, suraBaya, avatar, wave, parallax };
})();
