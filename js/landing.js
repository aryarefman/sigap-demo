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
  $("#sky").innerHTML = `<svg class="scene" viewBox="0 0 1200 160" preserveAspectRatio="xMaxYMin slice">${Scene.bird(720, 10, 0.65, 0)}${Scene.bird(775, 22, 0.8, 2)}${Scene.bird(688, 24, 0.45, 3)}</svg>`;

  /* Pembagian 1.624 ton: lebar pita sebanding dengan tonase (160 : 100 = 1.000 : 624). */
  const factory = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-70 0v-62l35 22v-22l35 22v-22l35 22v-62h26V0z" fill="#fff"/><path d="M38-102h23V0H38z" fill="#dfe9e2"/><path d="M-56-24h18v14h-18zM-22-24h18v14h-18zM12-24h18v14H12z" fill="#7fb7c4"/><circle cx="50" cy="-118" r="11" fill="#e8f2ea"/><circle cx="64" cy="-136" r="15" fill="#e8f2ea"/><path d="M-84 0h168v7H-84z" fill="#3d7d18"/></g>`;
  const mound = Scene.heap;
  const label = (x, y, num, text, color, anchor) => `<g text-anchor="${anchor || "middle"}" font-family="Outfit, sans-serif"><text x="${x}" y="${y}" font-size="46" font-weight="800" fill="${color}">${num}</text><text x="${x}" y="${y + 24}" font-size="17" fill="#4d555c">${text}</text></g>`;
  function split(narrow) {
    const parts = narrow
      ? `<path d="M50 130H210C210 250 170 250 170 370H10C10 250 50 250 50 130Z" fill="#7cbc2c"/><path d="M210 130H310C310 250 350 250 350 370H250C250 250 210 250 210 130Z" fill="#ee7b3c"/>
         ${Scene.truck(128, 94, 1.15)}${label(180, 46, "1.624 ton", "masuk TPA tiap hari", "#2f3338")}
         ${factory(90, 442, 0.8)}${mound(292, 442, 0.66)}${Scene.excavator(280, 378, 0.52)}${label(90, 494, "1.000", "ton diolah", "#1b6b36")}${label(292, 494, "624", "ton menumpuk", "#b8401f")}`
      : `<path d="M250 80H430C600 80 600 40 800 40V200C600 200 600 240 430 240H250Z" fill="#7cbc2c"/><path d="M250 240H430C600 240 600 270 800 270V370C600 370 600 340 430 340H250Z" fill="#ee7b3c"/>
         <path d="M250 80H430V340H250Z" fill="#5c9c1f"/>${Scene.truck(124, 189, 1.4)}${label(340, 205, "1.624", "ton masuk tiap hari", "#fff").replace('fill="#4d555c"', 'fill="#fff"')}
         ${factory(890, 188, 1.15)}${mound(892, 372, 1.05)}${Scene.excavator(868, 280, 0.8)}${label(1000, 128, "1.000", "ton sanggup diolah", "#1b6b36", "start")}${label(1000, 328, "624", "ton menumpuk", "#b8401f", "start")}`;
    return `<svg viewBox="${narrow ? "0 0 360 525" : "120 20 1080 365"}" role="img" aria-label="Dari 1.624 ton yang masuk tiap hari, 1.000 ton sanggup diolah dan 624 ton menumpuk">${parts}</svg>`;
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
