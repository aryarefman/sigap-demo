(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  document.documentElement.classList.add("js");
  const pct = (v, d = 2) => v.toLocaleString("id-ID", { maximumFractionDigits: d });

  $("#hero-art").innerHTML = Scene.hero();
  const hero = $("#beranda");
  const paintSky = () => ($("#hero-sky").innerHTML = Scene.day(hero.clientWidth, hero.clientHeight));
  paintSky();
  addEventListener("resize", paintSky);
  // Panorama footer digambar sesuai lebar wadah; digambar ulang hanya bila lebarnya berubah.
  const art = $("#outro-art");
  let artWidth = 0;
  new ResizeObserver(() => {
    const w = art.clientWidth;
    if (!w || w === artWidth) return;
    artWidth = w;
    art.innerHTML = Scene.skyline(w, art.clientHeight);
    $("#outro-sky").innerHTML = Scene.night(w, art.parentElement.clientHeight);
  }).observe(art);
  // Bukit penyambung: warna paling depan = warna bagian berikutnya.
  const parts = [...document.querySelectorAll(".sheet > section, .sheet > footer")];
  const bg = (el) => getComputedStyle(el).getPropertyValue("--bg").trim() || "#ffffff";
  parts.slice(0, -1).forEach((el, i) => el.insertAdjacentHTML("beforeend", Scene.wave("#cdeaa0", "#9fd65a", bg(parts[i + 1]))));
  document.querySelectorAll("[data-leaf]").forEach((el) => (el.innerHTML = Scene.leaf(el.dataset.leaf)));
  $("#sky").innerHTML = `<svg class="scene" viewBox="0 0 1200 160" preserveAspectRatio="xMaxYMin slice">${Scene.bird(720, 10, 0.65, 0, -5)}${Scene.bird(775, 22, 0.8, 2, 4)}${Scene.bird(688, 24, 0.45, 3, -8)}</svg>`;

  /* Pembagian 1.624 ton: aliran Sankey proporsional (61,6% diolah PSEL vs 38,4% menumpuk). */
  const factory = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">`
    + `<rect x="-78" y="-2" width="156" height="8" rx="4" fill="#d9ebd0"/>`
    + `<path d="M-68 0V-58L-35-38V-58L-2-38V-58L32-38V-58H58V0Z" fill="#eef5ee" stroke="#c8d8c9" stroke-width="1.5" stroke-linejoin="round"/>`
    + `<path d="M22-38L32-58H58V0H22Z" fill="#dfeae1"/>`
    + `<rect x="38" y="-98" width="20" height="98" rx="3" fill="#cfdcd3" stroke="#bac9be" stroke-width="1.2"/>`
    + `<rect x="38" y="-92" width="20" height="7" fill="#0f4a3b"/>`
    + `<path d="M-64-16C-64-32-44-32-44-16V0H-64Z" fill="#5fae20"/><path d="M-54-28V0" stroke="#3d7d18" stroke-width="1.5"/>`
    + `<rect x="-34" y="-26" width="16" height="14" rx="2" fill="#7fb7c4"/><rect x="-10" y="-26" width="16" height="14" rx="2" fill="#7fb7c4"/><rect x="14" y="-26" width="14" height="14" rx="2" fill="#5fa2b0"/>`
    + `<circle cx="48" cy="-112" r="9" fill="#dfece3"/><circle cx="60" cy="-126" r="12" fill="#ebf4ed"/>`
    + `<rect x="-76" y="0" width="152" height="6" rx="3" fill="#2e7d32"/>`
    + `</g>`;
  const mound = Scene.heap;
  function split(narrow) {
    const defs = `<defs>
      <filter id="sk-sh" x="-10%" y="-15%" width="120%" height="140%"><feDropShadow dx="0" dy="9" stdDeviation="11" flood-color="#194a14" flood-opacity=".13"/></filter>
      <filter id="sk-sh-sm" x="-15%" y="-20%" width="130%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#194a14" flood-opacity=".11"/></filter>
      <linearGradient id="flow-ok" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#87cd2e"/><stop offset=".55" stop-color="#48a836"/><stop offset="1" stop-color="#1b6b36"/></linearGradient>
      <linearGradient id="flow-over" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f2a036"/><stop offset=".55" stop-color="#e5662f"/><stop offset="1" stop-color="#c3411e"/></linearGradient>
      <linearGradient id="flow-ok-v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#87cd2e"/><stop offset="1" stop-color="#1b6b36"/></linearGradient>
      <linearGradient id="flow-over-v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2a036"/><stop offset="1" stop-color="#c3411e"/></linearGradient>
      <linearGradient id="intake-grad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#277f3c"/><stop offset="1" stop-color="#16572b"/></linearGradient>
    </defs>`;
    if (narrow) {
      const nDefs = `<defs>${defs.slice(6, -7)}
        <clipPath id="sk-mc-l"><rect x="12" y="246" width="170" height="284" rx="22"/></clipPath>
        <clipPath id="sk-mc-r"><rect x="198" y="246" width="170" height="284" rx="22"/></clipPath>
      </defs>`;
      const body = `${nDefs}
        <path d="M35 112C35 186 34 186 34 258H160C160 186 220 186 220 112Z" fill="url(#flow-ok-v)"/>
        <path d="M220 112C220 186 244 186 244 258H323C323 186 335 186 335 112Z" fill="url(#flow-over-v)"/>
        <path d="M52 122C52 186 48 186 48 246" stroke="#fff" stroke-opacity=".26" stroke-width="5" stroke-linecap="round" fill="none"/>
        <path d="M234 122C234 186 256 186 256 246" stroke="#fff" stroke-opacity=".24" stroke-width="4" stroke-linecap="round" fill="none"/>
        <rect x="12" y="8" width="356" height="114" rx="22" fill="url(#intake-grad)" filter="url(#sk-sh)"/>
        <rect x="35" y="116" width="185" height="6" rx="3" fill="#96d435"/><rect x="220" y="116" width="115" height="6" rx="3" fill="#f2a51a"/>
        <rect x="24" y="24" width="112" height="78" rx="16" fill="#fff" fill-opacity=".97"/>
        <rect x="34" y="84" width="92" height="5" rx="2.5" fill="#d9e8d2"/>
        ${Scene.truck(35, 44, 0.96)}
        <g font-family="Outfit, sans-serif">
          <text x="154" y="58" font-size="28" font-weight="800" fill="#fff">1.624 ton/hari</text>
          <text x="154" y="82" font-size="14" font-weight="400" fill="#e4f5c4">masuk TPA Benowo</text>
        </g>
        <rect x="12" y="246" width="170" height="284" rx="22" fill="#fff" stroke="#dce8d3" stroke-width="1.5" filter="url(#sk-sh)"/>
        <rect x="12" y="246" width="170" height="7" fill="#1b6b36" clip-path="url(#sk-mc-l)"/>
        ${factory(97, 376, 0.72)}
        <g text-anchor="middle" font-family="Outfit, sans-serif">
          <text x="97" y="432" font-size="29" font-weight="800" fill="#1b6b36">1.000 ton</text>
          <rect x="20" y="449" width="154" height="30" rx="15" fill="#e4f5c4"/>
          <text x="97" y="468" font-size="11.5" font-weight="600" fill="#173b0c">sanggup diolah (61,6%)</text>
          <text x="97" y="502" font-size="11.5" fill="#555e65">Kapasitas PSEL Benowo</text>
        </g>
        <rect x="198" y="246" width="170" height="284" rx="22" fill="#fff" stroke="#f0d9cf" stroke-width="1.5" filter="url(#sk-sh)"/>
        <rect x="198" y="246" width="170" height="7" fill="#e4572e" clip-path="url(#sk-mc-r)"/>
        <ellipse cx="283" cy="378" rx="64" ry="7" fill="#efe2d4"/>
        ${mound(283, 376, 0.68)}${Scene.excavator(271, 316, 0.52)}
        <g text-anchor="middle" font-family="Outfit, sans-serif">
          <text x="283" y="432" font-size="29" font-weight="800" fill="#b8401f">624 ton</text>
          <rect x="204" y="449" width="158" height="30" rx="15" fill="#ffe7de"/>
          <text x="283" y="468" font-size="10.4" font-weight="600" fill="#8f2910">menumpuk tiap hari (38,4%)</text>
          <text x="283" y="502" font-size="11.5" fill="#555e65">Sisa ke blok timbunan</text>
        </g>`;
      return `<svg viewBox="0 0 380 546" role="img" aria-label="Dari 1.624 ton per hari yang masuk TPA Benowo, 1.000 ton sanggup diolah (61,6%) dan 624 ton menumpuk tiap hari (38,4%)">${body}</svg>`;
    }
    const wDefs = `<defs>${defs.slice(6, -7)}
      <clipPath id="sk-clip-top"><rect x="646" y="12" width="422" height="172" rx="24"/></clipPath>
      <clipPath id="sk-clip-bot"><rect x="646" y="208" width="422" height="172" rx="24"/></clipPath>
    </defs>`;
    const wideBody = `${wDefs}
      <path d="M144 185H180V197H144Z" fill="#cfe6be"/><circle cx="162" cy="191" r="4" fill="#5fae20"/>
      <path d="M372 84C506 84 514 36 654 36V160C514 160 506 213 372 213Z" fill="url(#flow-ok)"/>
      <path d="M372 213C506 213 514 252 654 252V330C514 330 506 294 372 294Z" fill="url(#flow-over)"/>
      <path d="M382 96C508 96 516 48 644 48" stroke="#fff" stroke-opacity=".26" stroke-width="5" stroke-linecap="round" fill="none"/>
      <path d="M382 225C508 225 516 264 644 264" stroke="#fff" stroke-opacity=".22" stroke-width="4" stroke-linecap="round" fill="none"/>
      <rect x="12" y="138" width="136" height="104" rx="22" fill="#fff" stroke="#dce8d3" stroke-width="1.5" filter="url(#sk-sh-sm)"/>
      <rect x="26" y="210" width="108" height="6" rx="3" fill="#dce8d3"/>
      ${Scene.truck(32, 168, 1.12)}
      <rect x="176" y="76" width="204" height="226" rx="24" fill="url(#intake-grad)" filter="url(#sk-sh)"/>
      <rect x="372" y="84" width="8" height="129" rx="3" fill="#96d435"/><rect x="372" y="213" width="8" height="81" rx="3" fill="#f2a51a"/>
      <g text-anchor="middle" font-family="Outfit, sans-serif">
        <rect x="212" y="100" width="128" height="24" rx="12" fill="#fff" fill-opacity=".16"/>
        <text x="276" y="116" font-size="12" font-weight="500" fill="#e4f5c4">Rata-rata harian</text>
        <text x="276" y="182" font-size="50" font-weight="800" fill="#fff">1.624</text>
        <text x="276" y="214" font-size="19" font-weight="600" fill="#d9f5a8">ton/hari</text>
        <text x="276" y="244" font-size="14" font-weight="400" fill="#fff" fill-opacity=".88">masuk TPA Benowo</text>
      </g>
      <rect x="646" y="12" width="422" height="172" rx="24" fill="#fff" stroke="#dce8d3" stroke-width="1.5" filter="url(#sk-sh)"/>
      <rect x="646" y="12" width="422" height="7" fill="#1b6b36" clip-path="url(#sk-clip-top)"/>
      ${factory(740, 156, 0.88)}
      <g font-family="Outfit, sans-serif">
        <text x="836" y="84" font-size="40" font-weight="800" fill="#1b6b36">1.000 ton</text>
        <rect x="836" y="102" width="198" height="32" rx="16" fill="#e4f5c4"/>
        <text x="935" y="123" text-anchor="middle" font-size="14" font-weight="600" fill="#173b0c">sanggup diolah (61,6%)</text>
        <text x="836" y="156" font-size="13" fill="#555e65">Kapasitas PSEL gasifikasi</text>
      </g>
      <rect x="646" y="208" width="422" height="172" rx="24" fill="#fff" stroke="#f0d9cf" stroke-width="1.5" filter="url(#sk-sh)"/>
      <rect x="646" y="208" width="422" height="7" fill="#e4572e" clip-path="url(#sk-clip-bot)"/>
      <ellipse cx="740" cy="361" rx="74" ry="8" fill="#efe2d4"/>
      ${mound(740, 358, 0.82)}${Scene.excavator(726, 286, 0.62)}
      <g font-family="Outfit, sans-serif">
        <text x="836" y="280" font-size="40" font-weight="800" fill="#b8401f">624 ton</text>
        <rect x="836" y="298" width="212" height="32" rx="16" fill="#ffe7de"/>
        <text x="942" y="319" text-anchor="middle" font-size="13.5" font-weight="600" fill="#8f2910">menumpuk tiap hari (38,4%)</text>
        <text x="836" y="352" font-size="13" fill="#555e65">Sisa residu ke blok timbunan</text>
      </g>`;
    return `<svg viewBox="0 0 1080 392" role="img" aria-label="Dari 1.624 ton per hari yang masuk TPA Benowo, 1.000 ton sanggup diolah (61,6%) dan 624 ton menumpuk tiap hari (38,4%)">${wideBody}</svg>`;
  }
  const narrowQuery = matchMedia("(max-width: 700px)");
  const drawSplit = () => ($("#split").innerHTML = split(narrowQuery.matches));
  narrowQuery.addEventListener("change", drawSplit);
  drawSplit();

  /* Tiga pintu data */
  const DOORS = {
    phone: '<rect x="18" y="6" width="28" height="52" rx="7" fill="#0f4a3b"/><rect x="22" y="13" width="20" height="34" rx="2" fill="#e4f5c4"/><circle cx="32" cy="30" r="7" fill="none" stroke="#3d7d18" stroke-width="3"/><circle cx="32" cy="52" r="2" fill="#fff"/>',
    scale: '<path d="M16 24h32l-4-14H20z" fill="#5fae20"/><rect x="8" y="26" width="48" height="8" rx="3" fill="#0f4a3b"/><rect x="14" y="34" width="36" height="22" rx="6" fill="#96d435"/><rect x="23" y="40" width="18" height="9" rx="2" fill="#0f4a3b"/>',
    bridge: `${Scene.truck(5, 17, 0.62)}<path d="M2 42h60v6H2z" fill="#0f4a3b"/><path d="M10 48h8v10h-8zM46 48h8v10h-8z" fill="#96d435"/>`,
  };
  document.querySelectorAll("[data-art]").forEach((li) => li.insertAdjacentHTML("afterbegin", `<svg viewBox="0 0 64 64" aria-hidden="true">${DOORS[li.dataset.art]}</svg>`));

  /* Jalur alur data: satu pulau kecil per perhentian */
  const ISLES = [
    () => Scene.smartScale(-26, 8, 0.82) + Scene.bins(26, 18, 0.6),
    () => `<path d="M-36-2a20 20 0 0 1 4-40 30 30 0 0 1 56-6 22 22 0 0 1 6 46z" fill="#fff"/><path d="M-14-24q14-14 28 0M-7-16q7-7 14 0" fill="none" stroke="#3d7d18" stroke-width="5" stroke-linecap="round"/><circle cy="-8" r="4" fill="#3d7d18"/>` + Scene.sacks(-28, 18, 0.6),
    () => Scene.weighbridge(-4, 14, 0.74),
    () => `<rect x="-52" y="-66" width="76" height="52" rx="9" fill="#0f4a3b"/>${[16, 28, 22, 36].map((h, i) => `<rect x="${-40 + i * 15}" y="${-22 - h}" width="9" height="${h}" rx="4" fill="${i === 3 ? "#e4572e" : "#96d435"}"/>`).join("")}<path d="M-24-14h20l6 18h-32z" fill="#dfe7ea"/>` + Scene.officer(36, 18, 0.62, true),
  ];
  const plate = '<path d="M0 46-70 14V2L0 34 70 2v12z" fill="#3d7d18"/><path d="M0 46V34L70 2v12z" fill="#2f6a12"/><path d="M0-30 70 2 0 34-70 2z" fill="#d9f59b" stroke="#fff" stroke-width="3"/>';
  document.querySelectorAll("#stops > li").forEach((li, i) => li.insertAdjacentHTML("afterbegin", `<svg class="isle" viewBox="-80 -86 160 136" aria-hidden="true">${plate}${ISLES[i]()}</svg>`));
  $("#hills").innerHTML = `<svg class="scene" viewBox="0 0 1200 600" preserveAspectRatio="none"><g data-depth="8"><path d="M-40 250C150 150 330 300 560 220S960 90 1240 190V700H-40Z" fill="#dcf2b4"/></g><g data-depth="4"><path d="M-40 400C220 310 420 450 690 370s400-60 550-10V700H-40Z" fill="#c4e88c"/></g></svg>`;

  /* Footage asli: putar saat terlihat */
  const vid = $("#vid");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce) {
    new IntersectionObserver((es) => es.forEach((e) => { e.isIntersecting ? vid.play().catch(() => {}) : vid.pause(); }), { threshold: 0.4 }).observe(vid);
  }
  document.querySelectorAll(".reel-bar .chip").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll(".reel-bar .chip").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    vid.poster = b.dataset.poster; vid.src = b.dataset.src; vid.load();
    if (!reduce) vid.play().catch(() => {});
  }));

  /* Model alat */
  const model = IoT3D.create($("#viewer"), { zoom: false });
  if (model) {
    model.setWeight(240);
    document.querySelectorAll("[data-cat]").forEach((btn) =>
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-cat]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        model.setCategory(btn.dataset.cat);
        model.setWeight({ organik: 240, anorganik: 85, residu: 130 }[btn.dataset.cat]);
      })
    );
    $("#btn-explode").addEventListener("click", (e) => {
      const on = e.currentTarget.getAttribute("aria-pressed") !== "true";
      e.currentTarget.setAttribute("aria-pressed", String(on));
      e.currentTarget.textContent = on ? "Rakit lagi" : "Bongkar alat";
      model.setExploded(on);
    });
  }

  /* Simulasi pengurangan */
  // Gunungan menyusut seiring pengurangan; tunas tampak ketika sisa habis.
  $("#heap").innerHTML = `<svg viewBox="0 0 400 220" aria-hidden="true"><path d="M10 192Q200 168 390 192V214Q200 200 10 214Z" fill="#96d435"/>
    ${[70, 125, 200, 276, 332].map((x) => `<path transform="translate(${x} 188)" d="M0 0v-16q-16 0-18-14 16-2 18 12 2-18 18-18 0 18-18 20" fill="#3d7d18" stroke="#3d7d18" stroke-width="2"/>`).join("")}
    <g id="gunung">${mound(0, 0, 1)}</g></svg>`;
  const BASE = 1623.95, CAP = 1000;
  const cut = $("#cut");
  function updateCut() {
    const p = Number(cut.value);
    const left = Math.max(0, BASE * (1 - p / 100) - CAP);
    $("#cut-value").textContent = pct(p) + "%";
    $("#left-ton").textContent = App.fmt(left);
    $("#gunung").setAttribute("transform", `translate(200 190) scale(${Math.sqrt(left / (BASE - CAP)) * 1.7})`);
  }
  cut.addEventListener("input", updateCut);
  document.querySelectorAll("[data-cut]").forEach((b) => b.addEventListener("click", () => { cut.value = b.dataset.cut; updateCut(); }));
  updateCut();

  /* Muncul saat digulir, hitung angka, titik navigasi */
  function countUp(el) {
    const end = Number(el.dataset.count), t0 = performance.now();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = App.fmt(end); return; }
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 1100);
      el.textContent = App.fmt(end * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const reveal = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("seen");
    e.target.querySelectorAll("[data-count]").forEach(countUp);
    reveal.unobserve(e.target);
  }), { threshold: 0.2 });
  document.querySelectorAll(".block").forEach((el) => { el.classList.add("rise-in"); reveal.observe(el); });

  const dots = [...document.querySelectorAll(".dots a")];
  const spy = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) dots.forEach((d) => d.classList.toggle("on", d.hash === "#" + e.target.id));
  }), { rootMargin: "-45% 0px -45% 0px" });
  dots.forEach((d) => spy.observe($(d.hash)));

  Scene.parallax();

  App.api("/auth/me").then((user) => {
    $("#nav-cta").textContent = "Buka aplikasi";
    $("#nav-cta").href = App.home(user);
  }).catch(() => {});
})();
