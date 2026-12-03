(function () {
  "use strict";
  const { api, esc, fmt, toast } = App;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const TYPES = { horeka: "Horeka", rw: "RW", bank_sampah: "Bank Sampah" };
  const STORE = "sigap_aduan_mockup";
  let user = null;
  let agreed = false;

  const empty = (text) => `<li><span class="muted">${esc(text)}</span></li>`;
  const fail = (err) => toast(err.status ? err.message : "Server tidak terjangkau.", true);

  function show(tab) {
    if (!$(`[data-view="${CSS.escape(tab)}"]`)) tab = "kepatuhan";
    $$("[data-view]").forEach((s) => (s.hidden = s.dataset.view !== tab));
    $$("#tabs [data-tab]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.tab === tab)));
  }
  $("#tabs").addEventListener("click", (e) => {
    const tab = e.target.dataset.tab;
    if (tab) location.hash = tab;
  });
  addEventListener("hashchange", () => show(location.hash.slice(1)));
  show(location.hash.slice(1));

  function gate() {
    $$(".need-login").forEach((el) => (el.hidden = !!user));
    $$(".need-user").forEach((el) => (el.hidden = !user));
  }

  async function loadReports() {
    const { items } = await api("/layanan/reports");
    $("#reports").innerHTML = items.length
      ? items.map((r) => `<li><span><b>${esc(r.reporter_name)}</b><small>${TYPES[r.reporter_type]} · ${esc(r.kelurahan)} · ${fmt(r.sorted_kg, 1)} kg · <a href="${esc(r.proof_path)}" target="_blank" rel="noopener">bukti</a></small></span>${
          user.role === "admin" && r.status === "menunggu"
            ? `<span class="actions"><button class="btn" data-id="${r.id}" data-status="disetujui">Setujui</button><button class="btn ghost" data-id="${r.id}" data-status="ditolak">Tolak</button></span>`
            : `<span>${esc(r.status)}</span>`
        }</li>`).join("")
      : empty("Belum ada laporan.");
  }

  async function loadRekap() {
    const { kpi, poin } = await api("/layanan/rekap");
    $("#kpi").innerHTML = kpi.length
      ? kpi.map((k) => `<li><b>${esc(k.kelurahan)}</b><span>${fmt(k.total_ton, 1)} ton · ${fmt(k.terpilah_pct, 1)}% terpilah</span></li>`).join("")
      : empty("Belum ada data setoran.");
    $("#points").innerHTML = poin.length
      ? poin.map((p) => `<li><span><b>${esc(p.reporter_name)}</b><small>${TYPES[p.reporter_type]} · ${esc(p.kelurahan)}</small></span><b>${fmt(p.poin)} poin</b></li>`).join("")
      : empty("Belum ada laporan disetujui.");
  }

  async function loadAudit() {
    $("#audit-block").hidden = !user || user.role !== "admin";
    if ($("#audit-block").hidden) return;
    const { items } = await api("/layanan/audit");
    $("#audit").innerHTML = items.length
      ? items.map((a) => `<li><span><b>${esc(a.action)}</b><small>${esc(a.actor)} · ${esc(a.detail)}</small></span><span>${esc(new Date(a.created_at).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }))}</span></li>`).join("")
      : empty("Belum ada catatan.");
  }

  function paintConsent() {
    $("#consent-state").textContent = agreed ? "Anda sudah menyetujui." : "Belum disetujui.";
    $("#consent").textContent = agreed ? "Tarik persetujuan" : "Saya setuju";
  }

  $("#consent").addEventListener("click", async () => {
    try {
      agreed = (await api("/layanan/consent", { method: agreed ? "DELETE" : "POST" })).agreed;
      paintConsent();
      await loadAudit();
    } catch (err) {
      fail(err);
    }
  });

  $("#report").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target;
    if (!form.elements.proof.files.length) return toast("Laporan tanpa bukti foto atau resi ditolak.", true);
    if (!form.reportValidity()) return;
    if (!agreed) {
      location.hash = "privasi";
      return toast("Setujui dulu pemrosesan data.", true);
    }
    try {
      await api("/layanan/reports", { method: "POST", body: new FormData(form) });
      form.reset();
      toast("Laporan terkirim, menunggu verifikasi.");
      await Promise.all([loadReports(), loadAudit()]);
    } catch (err) {
      fail(err);
    }
  });

  $("#reports").addEventListener("click", async (e) => {
    const { id, status } = e.target.dataset;
    if (!id) return;
    try {
      await api(`/layanan/reports/${id}/verify`, { method: "POST", json: { status } });
      await Promise.all([loadReports(), loadRekap(), loadAudit()]);
    } catch (err) {
      fail(err);
    }
  });

  // F-08 mockup: semuanya di localStorage, tidak ada yang dikirim ke server.
  const saved = () => {
    try { return JSON.parse(localStorage.getItem(STORE)) || []; } catch (_e) { return []; }
  };

  function paintComplaints(code) {
    const rows = saved().filter((c) => !code || c.code === code);
    $("#complaints").innerHTML = rows.length
      ? rows.map((c) => `<li><span><b>${esc(c.code)} · ${esc(c.kind)}</b><small>${esc(c.note)}${c.photo ? " · dengan foto" : ""}${c.place ? " · lokasi " + esc(c.place) : ""}</small></span><span>diterima (contoh)</span></li>`).join("")
      : empty(code ? "Kode tidak ditemukan di peramban ini." : "Belum ada aduan.");
  }

  const locate = () =>
    new Promise((done) => {
      if (!navigator.geolocation) return done("");
      navigator.geolocation.getCurrentPosition(
        (p) => done(`${fmt(p.coords.latitude, 4)}; ${fmt(p.coords.longitude, 4)}`),
        () => done(""),
        { timeout: 5000 }
      );
    });

  $("#complaint").addEventListener("submit", async (e) => {
    e.preventDefault();
    const field = e.target.elements;
    const place = field.share.checked ? await locate() : "";
    const code = "AD-" + Math.random().toString(36).slice(2, 8).toUpperCase();
    const row = { code, kind: field.kind.value, note: field.note.value.trim(), photo: field.photo.files.length > 0, place };
    localStorage.setItem(STORE, JSON.stringify([row, ...saved()].slice(0, 20)));
    e.target.reset();
    paintComplaints();
    toast(`Aduan contoh dibuat: ${code}`);
  });

  $("#track").addEventListener("submit", (e) => {
    e.preventDefault();
    paintComplaints(e.target.elements.code.value.trim().toUpperCase());
  });

  paintComplaints();
  gate();

  (async () => {
    try {
      user = await api("/auth/me");
    } catch (_e) {
      return;
    }
    gate();
    $("#account").textContent = user.role === "admin" ? "Dasbor" : "Setoran";
    $("#account").href = App.home(user);
    try {
      agreed = (await api("/layanan/consent")).agreed;
      paintConsent();
      await Promise.all([loadReports(), loadRekap(), loadAudit()]);
    } catch (err) {
      fail(err);
    }
  })();
})();
