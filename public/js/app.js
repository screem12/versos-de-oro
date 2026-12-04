// Versos de Oro · la casa de los poetas
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const LS = { get(k, d) { try { const v = localStorage.getItem("vdo." + k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem("vdo." + k, JSON.stringify(v)); } catch { } } };
function toast(m, ms = 2400) { const t = $("#toast"); t.textContent = m; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, ms); }
const TEMAS = { amor: "Amor", desamor: "Desamor", soledad: "Soledad", tristeza: "Tristeza", felicidad: "Felicidad", vida: "Vida", muerte: "Muerte", esperanza: "Esperanza", naturaleza: "Naturaleza", fe: "Fe", tierra: "Mi tierra", personal: "Personales", reflexion: "Reflexiones", libre: "Uso libre" };
const I = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  pen: '<path d="M4 20l4-1 11-11a2.1 2.1 0 0 0-3-3L5 16z"/><path d="M14 6l3 3"/>',
  book: '<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-4a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h5z"/>',
  oro: '<path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.3 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z"/>',
  share: '<path d="M12 3v13"/><path d="M7 8l5-5 5 5"/><path d="M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/>',
  img: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="M21 16l-5-5-9 9"/>',
  back: '<path d="M15 18l-6-6 6-6"/>', link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  dl: '<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M5 21h14"/>'
};
const ico = (k, fill) => `<svg viewBox="0 0 24 24" fill="${fill ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;
const st = { poemas: [], dia: null, ready: false, tema: "", q: "", orden: "nuevos", sesion: LS.get("sesion", null), oros: LS.get("oros", []), sigo: LS.get("sigo", []), size: LS.get("size", 20), centro: LS.get("centro", false) };
const device = LS.get("device", null) || (() => { const d = "d" + crypto.getRandomValues(new Uint32Array(3)).join("-"); LS.set("device", d); return d; })();
const byId = id => st.poemas.find(p => p.id === id);
const fecha = t => new Date(t).toLocaleDateString("es-MX", { day: "numeric", month: "long", year: "numeric" });
const hace = t => { const m = (Date.now() - t) / 6e4; if (m < 60) return "hace " + Math.max(1, Math.round(m)) + " min"; const h = m / 60; if (h < 24) return "hace " + Math.round(h) + " h"; const d = h / 24; if (d < 7) return "hace " + Math.round(d) + (Math.round(d) === 1 ? " día" : " días"); return new Date(t).toLocaleDateString("es-MX", { day: "numeric", month: "short" }); };

async function api(path, method = "GET", body, auth) {
  const h = { "content-type": "application/json" }; if (auth && st.sesion) h.authorization = "Bearer " + st.sesion.token;
  const r = await fetch("/api/" + path, { method, headers: h, body: body ? JSON.stringify(body) : undefined });
  const d = await r.json().catch(() => ({}));
  if (r.status === 401 && auth) { st.sesion = null; LS.set("sesion", null); }
  if (!r.ok) { const e = new Error(d.error || "Algo salió mal"); e.status = r.status; throw e; } return d;
}
async function load() {
  try { const d = await api("poemas", "GET", null, true); st.poemas = d.poemas; st.dia = d.dia; } catch { toast("Sin conexión. Te muestro lo que ya habías visto."); }
  st.ready = true; route(); loadConc();
}
async function loadConc() { try { st.conc = await api("concurso?device=" + encodeURIComponent(device)); const h = (location.hash || "#/").split("?")[0]; if (h === "#/" || h === "#" || h === "#/concurso") route(); } catch { } }

/* ================= piezas ================= */
const topbar = () => `<div class="top"><a class="brand" href="#/"><img src="/icons/versos-192.png" alt=""><span><b>Versos de Oro</b><small>La casa de los poetas</small></span></a>${st.sesion ? `<span class="acts" style="flex-wrap:nowrap">${st.sesion.dueno ? `<a class="btn sm gold-b" href="/admin.html" aria-label="Modo administrador">⚙</a>` : ""}<a class="btn sm ghost" href="#/cuaderno">${esc(st.sesion.poeta.alias)}</a></span>` : `<a class="btn sm ghost" href="#/cuaderno">Entrar</a>`}</div>`;
const card = p => `<a class="pc" href="#/poema/${p.id}"><h3>${esc(p.titulo)}</h3><div class="v">${esc(p.texto)}</div>
  <div class="ft"><span>de <b>${esc(p.alias)}</b> · ${hace(p.pubAt)}</span><span class="oro">${ico("oro", 1)}${p.oros}</span></div></a>`;
function tabbar(cur) {
  const t = (h, k, n) => `<a href="${h}" ${cur === h ? 'aria-current="page"' : ""}>${ico(k)}<span>${n}</span></a>`;
  $("#tabbar").innerHTML = cur === null ? "" : t("#/", "home", "Inicio") + t("#/explorar", "search", "Explorar") + `<a class="pen" href="#/escribir" ${cur === "#/escribir" ? 'aria-current="page"' : ""}><span class="c">${ico("pen")}</span><span>Escribir</span></a>` + t("#/oros", "oro", "Mis oros") + t("#/cuaderno", "book", "Cuaderno");
}

/* ================= concurso de la semana ================= */
const semTxt = sem => { const d = new Date(sem + "T12:00:00Z"); return d.getUTCDate() + " de " + ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"][d.getUTCMonth()]; };
const faltaTxt = t => { const h = Math.max(0, Math.round((t - Date.now()) / 36e5)); return h >= 48 ? `faltan ${Math.floor(h / 24)} días` : h >= 1 ? `faltan ${h} ${h === 1 ? "hora" : "horas"}` : "cierra en minutos"; };
function concHome() {
  const C = st.conc; if (!C) return "";
  const n = C.participantes.length, g = C.ganador;
  return `<a class="conc" href="#/concurso"><span class="lbl">🏆 Concurso de la semana</span>
    <b>${n ? `${n} ${n === 1 ? "poema compite" : "poemas compiten"} · vota por tu favorito` : "Inscribe tu mejor poema y que los lectores decidan"}</b>
    <small>Cierra el domingo a medianoche · ${faltaTxt(C.cierra)}</small>
    ${g ? `<span class="gan">Ganador de la semana pasada: <b>«${esc(g.poema.titulo)}»</b> de ${esc(g.poema.alias)} · ${g.votos} ${g.votos === 1 ? "voto" : "votos"}</span>` : ""}</a>`;
}
function concurso() {
  const C = st.conc, app = $("#app");
  if (!C) { app.innerHTML = `<div class="wrap">${topbar()}<p class="empty">Cargando el concurso…</p></div>`; return; }
  const mios = st.sesion ? st.poemas.filter(p => p.autor === st.sesion.poeta.slug) : [];
  const ins = st.sesion ? C.participantes.find(x => x.poema.autor === st.sesion.poeta.slug) : null;
  app.innerHTML = `<div class="wrap">${topbar()}
    <button class="bk" id="bk">${ico("back")}Regresar</button>
    <div class="conc-h"><span class="lbl">🏆 Concurso de la semana</span><h1>Semana del ${semTxt(C.semana)}</h1>
      <p>Cada poeta inscribe un poema y los lectores votan por su favorito. Tienes <b>un voto</b> por semana y lo puedes cambiar. Gana el que tenga más votos al cerrar el domingo a medianoche (${faltaTxt(C.cierra)}).</p></div>
    ${C.ganador ? `<a class="conc gold" href="#/poema/${C.ganador.poema.id}"><span class="lbl">Ganador de la semana pasada</span><b>«${esc(C.ganador.poema.titulo)}»</b><small>de ${esc(C.ganador.poema.alias)} · ${C.ganador.votos} ${C.ganador.votos === 1 ? "voto" : "votos"}</small></a>` : ""}
    ${st.sesion ? `<div class="box">${ins ? `<b>Tu poema en el concurso:</b> «${esc(ins.poema.titulo)}» · ${ins.votos} ${ins.votos === 1 ? "voto" : "votos"}${ins.votos ? "" : ` <button class="btn sm" id="cQuitar">Quitar</button>`}` : mios.length ? `<b>Inscribe tu poema</b><div class="acts" style="margin-top:8px"><select id="cSel" class="sel">${mios.map(p => `<option value="${p.id}">${esc(p.titulo)}</option>`).join("")}</select><button class="btn sm gold-b" id="cIns">Inscribir</button></div>` : `<b>¿Quieres competir?</b><p class="note" style="margin:4px 0 0">Publica un poema y después inscríbelo aquí.</p>`}</div>`
      : `<p class="note" style="text-align:center">¿Eres poeta? <a href="#/cuaderno">Entra con tu cuenta</a> para inscribir tu poema.</p>`}
    <div class="orn"><span>Poemas en concurso</span></div>
    ${C.participantes.length ? `<div class="list">${C.participantes.map((x, i) => { const p = x.poema, mio = C.miVoto === p.id; return `<div class="pc cpart ${mio ? "mio" : ""}"><a href="#/poema/${p.id}" style="color:inherit;text-decoration:none"><h3>${i < 3 && x.votos ? ["🥇", "🥈", "🥉"][i] + " " : ""}${esc(p.titulo)}</h3><div class="v">${esc(p.texto)}</div></a>
      <div class="ft"><span>de <b>${esc(p.alias)}</b> · ${x.votos} ${x.votos === 1 ? "voto" : "votos"}</span><button class="btn sm ${mio ? "gold-b" : ""}" data-votar="${p.id}" aria-pressed="${mio}">${mio ? "✓ Tu voto" : "Votar"}</button></div></div>`; }).join("")}</div>`
      : `<p class="empty">Todavía no hay poemas inscritos esta semana.<br>¡El primero en inscribirse se lleva la mirada de todos!</p>`}
  </div>`;
  $("#bk").onclick = () => history.length > 1 ? history.back() : (location.hash = "#/");
  document.querySelectorAll("[data-votar]").forEach(b => b.onclick = async () => {
    b.disabled = true;
    try { const r = await api("concurso/votar", "POST", { id: b.dataset.votar, device }); C.miVoto = r.miVoto; C.participantes.forEach(x => x.votos = r.cuenta[x.poema.id] || 0); C.participantes.sort((a, c) => c.votos - a.votos); toast(r.miVoto ? "¡Voto registrado!" : "Quitaste tu voto"); concurso(); }
    catch (e) { toast(e.message); b.disabled = false; }
  });
  const ci = $("#cIns"); if (ci) ci.onclick = async () => { ci.disabled = true; try { await api("yo/concurso", "POST", { id: $("#cSel").value }, true); toast("¡Tu poema ya está en el concurso!"); await loadConc(); } catch (e) { toast(e.message); ci.disabled = false; } };
  const cq = $("#cQuitar"); if (cq) cq.onclick = async () => { try { await api("yo/concurso", "DELETE", null, true); toast("Quitaste tu poema del concurso"); await loadConc(); } catch (e) { toast(e.message); } };
}

/* ================= inicio ================= */
function home() {
  const P = st.poemas, d = byId(st.dia), top = [...P].sort((a, b) => b.oros - a.oros).filter(p => p.oros > 0).slice(0, 10);
  const poetas = Object.values(P.reduce((m, p) => { (m[p.autor] ||= { slug: p.autor, alias: p.alias, n: 0, oros: 0 }); m[p.autor].n++; m[p.autor].oros += p.oros; return m; }, {})).sort((a, b) => b.oros - a.oros || b.n - a.n).slice(0, 12);
  return `<div class="wrap">${topbar()}
    ${d ? `<a class="dia" href="#/poema/${d.id}"><span class="q">“</span><span class="lbl">✦ Poema del día</span><h1>${esc(d.titulo)}</h1><div class="v">${esc(d.texto)}</div><div class="by">de <b>${esc(d.alias)}</b> · <span class="oro">${ico("oro", 1)}${d.oros}</span></div></a>`
      : `<div class="dia"><span class="lbl">✦ Bienvenido</span><h1>Aquí empieza la casa de los poetas</h1><div class="v">Escribe tu primer poema y ocupa el primer lugar en Versos de Oro.</div><div style="margin-top:16px"><a class="btn gold-b" href="#/escribir">${ico("pen")}Escribir un poema</a></div></div>`}
    ${concHome()}
    ${(() => { const L = P.filter(p => st.sigo.includes(p.autor)).slice(0, 6); return st.sigo.length ? `<h2 class="sec">De los poetas que sigues</h2>${L.length ? `<div class="list">${L.map(card).join("")}</div>` : `<p class="note">Todavía no publican poemas nuevos.</p>`}` : ""; })()}
    ${P.length > 1 ? `<div style="text-align:center;margin-top:16px"><button class="btn" id="bAzar">✦ Léeme un poema al azar</button></div>` : ""}
    <div class="orn"><span>Temas</span></div>
    <div class="chips">${Object.entries(TEMAS).map(([k, n]) => `<a href="#/explorar?tema=${k}">${n}</a>`).join("")}</div>
    ${P.length ? `<h2 class="sec">Recién publicados <a href="#/explorar">Ver todos</a></h2><div class="list">${P.slice(0, 6).map(card).join("")}</div>` : ""}
    ${top.length ? `<h2 class="sec">Los más queridos</h2><div class="row">${top.map(card).join("")}</div>` : ""}
    ${poetas.length ? `<h2 class="sec">Poetas de la casa</h2><div class="chips">${poetas.map(u => `<a href="#/poeta/${u.slug}" style="text-transform:none">${esc(u.alias)} <span class="oro" style="margin-left:4px">${ico("oro", 1)}${u.oros}</span></a>`).join("")}</div>` : ""}
    <div class="box" style="margin-top:26px;text-align:center"><p style="font:600 italic 21px/1.45 var(--serif);margin:0 0 12px">¿Tienes versos guardados en un cuaderno?<br>Aquí los lee todo el mundo.</p><a class="btn gold-b" href="#/escribir">${ico("pen")}Publicar mi poema</a></div>
    ${avisosBox()}
    ${installBox()}
  </div>`;
}

/* ================= explorar ================= */
function explorar(params) {
  if (params) { st.tema = params.get("tema") || ""; }
  return `<div class="wrap">${topbar()}
    <label class="search">${ico("search")}<input id="q" type="search" placeholder="Busca un verso, título o poeta…" value="${esc(st.q)}" autocomplete="off"></label>
    <div class="chips"><button data-t="" aria-pressed="${!st.tema}">Todos</button>${Object.entries(TEMAS).map(([k, n]) => `<button data-t="${k}" aria-pressed="${st.tema === k}">${n}</button>`).join("")}</div>
    <div class="tabs2"><button data-o="nuevos" aria-pressed="${st.orden === "nuevos"}">Más nuevos</button><button data-o="oros" aria-pressed="${st.orden === "oros"}">Más queridos</button></div>
    <div id="res"></div></div>`;
}
function results() {
  const n = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const w = n(st.q).split(/\s+/).filter(Boolean);
  let L = st.poemas.filter(p => (!st.tema || p.tema === st.tema) && w.every(x => n(p.titulo + " " + p.alias + " " + p.texto).includes(x)));
  if (st.orden === "oros") L = [...L].sort((a, b) => b.oros - a.oros);
  $("#res").innerHTML = L.length ? `<p class="note">${L.length} ${L.length === 1 ? "poema" : "poemas"}</p><div class="list">${L.map(card).join("")}</div>` : `<p class="empty">Aún no hay poemas aquí.<br>Puede ser el tuyo el primero.</p>`;
}
function bindExplorar() {
  const q = $("#q"); q.oninput = () => { st.q = q.value; results(); };
  document.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { st.tema = b.dataset.t; document.querySelectorAll("[data-t]").forEach(x => x.setAttribute("aria-pressed", x === b)); results(); });
  document.querySelectorAll("[data-o]").forEach(b => b.onclick = () => { st.orden = b.dataset.o; document.querySelectorAll("[data-o]").forEach(x => x.setAttribute("aria-pressed", x === b)); results(); });
  results();
}

/* ================= leer un poema ================= */
function leer(id, p) {
  if (!p) return `<div class="wrap"><p class="empty">Este poema no existe o fue retirado.</p><a class="btn wide" href="#/">Volver al inicio</a></div>`;
  const dado = st.oros.includes(p.id);
  return `<div class="wrap read">
    <button class="bk" id="bk">${ico("back")}Regresar</button>
    <div style="text-align:center;margin-top:10px"><span class="tema">${esc(TEMAS[p.tema] || "Libre")}</span></div>
    <h1>${esc(p.titulo)}</h1>
    <div class="au">de <a href="#/poeta/${esc(p.autor)}">${esc(p.alias)}</a> · ${fecha(p.pubAt)}</div>
    ${(p.premios || []).length ? `<div style="text-align:center;margin-top:8px"><span class="trofeo">🏆 Ganador del concurso · semana del ${semTxt(p.premios[p.premios.length - 1])}</span></div>` : ""}
    ${st.conc?.participantes?.some(x => x.poema.id === p.id) ? `<div style="text-align:center;margin-top:8px"><a class="trofeo en" href="#/concurso">🏆 Participa en el concurso de esta semana · ${st.conc.miVoto === p.id ? "ya votaste por él" : "vota por él"}</a></div>` : ""}
    <div class="poem" id="poem" style="font-size:${st.size}px">${esc(p.texto)}</div>
    <div class="fin">✦ ✦ ✦</div>
    ${p.cert ? `<a class="cert" href="#/certificado/${esc(p.cert)}"><b>© ${esc(p.alias)}</b> · Todos los derechos reservados<br>Registrado en Versos de Oro el ${fecha(p.pubAt)}<br><span class="code">${esc(p.cert)}</span> · <u>Verificar</u></a>` : ""}
    <p style="text-align:center;margin:14px 0 0"><a class="rep" href="#/reportar?poema=${esc(p.id)}">⚠️ ¿Viste este poema copiado en otro lado? Repórtalo</a></p>
    <div class="tsize"><button class="btn sm" data-sz="-2" aria-label="Letra más chica">A−</button><button class="btn sm" data-sz="2" aria-label="Letra más grande">A+</button>${"speechSynthesis" in window ? `<button class="btn sm" id="bVoz">🔊 <span>Escuchar</span></button>` : ""}</div>
    <div class="bar"><button class="btn oro-b" id="bOro" aria-pressed="${dado}">${ico("oro", 1)}<span>${p.oros}</span></button><button class="btn" id="bImg">${ico("img")}Imagen</button><button class="btn" id="bSh">${ico("share")}Compartir</button></div>
  </div>`;
}
function afterLeer(p) {
  $("#bk").onclick = () => history.length > 1 ? history.back() : (location.hash = "#/");
  if (!p) return;
  document.querySelectorAll("[data-sz]").forEach(b => b.onclick = () => { st.size = Math.max(16, Math.min(32, st.size + +b.dataset.sz)); LS.set("size", st.size); $("#poem").style.fontSize = st.size + "px"; });
  $("#bOro").onclick = async e => {
    const b = e.currentTarget; b.disabled = true;
    try { const r = await api("oro/" + p.id, "POST", { device }); p.oros = r.oros; st.oros = r.dado ? [...new Set([...st.oros, p.id])] : st.oros.filter(x => x !== p.id); LS.set("oros", st.oros);
      b.setAttribute("aria-pressed", r.dado); b.querySelector("span").textContent = r.oros; if (r.dado) { b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); toast("Le diste un oro a este poema"); } }
    catch (x) { toast(x.message); } b.disabled = false;
  };
  $("#bSh").onclick = async () => { const url = location.origin + "/#/poema/" + p.id; try { if (navigator.share) await navigator.share({ title: p.titulo + " · Versos de Oro", text: `«${p.titulo}», de ${p.alias}`, url }); else { await navigator.clipboard.writeText(url); toast("Link copiado"); } } catch { } };
  $("#bImg").onclick = () => tarjeta(p);
  st.ultimo = p.id;
  const bv = $("#bVoz"); if (bv) bv.onclick = () => recitar(p, bv);
}

/* ================= escuchar el poema (voz del celular, de preferencia masculina) ================= */
function vozRecitador() {
  const vs = speechSynthesis.getVoices().filter(v => /^es/i.test(v.lang));
  const hombre = /jorge|diego|juan|pablo|carlos|enrique|andr[eé]s|ra[uú]l|alvaro|álvaro|miguel|antonio|male|hombre/i;
  return vs.find(v => hombre.test(v.name) && /MX|419|US/i.test(v.lang)) || vs.find(v => hombre.test(v.name)) || vs.find(v => /MX|419/i.test(v.lang)) || vs[0] || null;
}
function recitar(p, btn) {
  const sp = speechSynthesis;
  const set = on => { if (btn.isConnected) btn.querySelector("span").textContent = on ? "Detener" : "Escuchar"; };
  if (sp.speaking) { sp.cancel(); set(false); return; }
  const voz = vozRecitador();
  // verso por verso, con pausa entre estrofas, para que suene recitado
  const versos = [p.titulo + ".", ...String(p.texto).split("\n")].map(v => v.trim());
  versos.forEach((v, i) => {
    const u = new SpeechSynthesisUtterance(v || " ");
    u.lang = voz?.lang || "es-MX"; if (voz) u.voice = voz; u.rate = 0.86; u.pitch = 0.9;
    if (i === versos.length - 1) u.onend = () => set(false);
    sp.speak(u);
  });
  set(true);
}
if ("speechSynthesis" in window) speechSynthesis.getVoices();

/* ================= tarjeta para redes (negro y oro) ================= */
async function tarjeta(p) {
  const W = 1080, H = 1350, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
  try { await Promise.all(["700 70px 'Cormorant Garamond'", "500 40px 'Cormorant Garamond'", "italic 500 40px 'Cormorant Garamond'", "700 28px Manrope"].map(f => document.fonts.load(f))); } catch { }
  x.fillStyle = "#0b0a08"; x.fillRect(0, 0, W, H);
  const rg = x.createRadialGradient(W / 2, -100, 50, W / 2, -100, 1100); rg.addColorStop(0, "#3a2e15"); rg.addColorStop(1, "#0b0a0800"); x.fillStyle = rg; x.fillRect(0, 0, W, H);
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#f6e3a1"); g.addColorStop(.4, "#d9b45a"); g.addColorStop(.72, "#a8822f"); g.addColorStop(1, "#e8cc7a");
  x.strokeStyle = g; x.lineWidth = 3; x.strokeRect(48, 48, W - 96, H - 96); x.lineWidth = 1; x.strokeRect(62, 62, W - 124, H - 124);
  x.textAlign = "center"; x.fillStyle = g; x.font = "700 26px Manrope"; x.letterSpacing = "6px"; x.fillText("VERSOS DE ORO", W / 2, 132); x.letterSpacing = "0px";
  const wrap = (t, max, font) => { x.font = font; const out = []; for (const ln of String(t).split("\n")) { if (!ln.trim()) { out.push(""); continue; } let cur = ""; for (const w of ln.split(/\s+/)) { const tr = cur ? cur + " " + w : w; if (x.measureText(tr).width > max && cur) { out.push(cur); cur = w; } else cur = tr; } out.push(cur); } return out; };
  const tl = wrap(p.titulo, W - 220, "700 70px 'Cormorant Garamond'").slice(0, 2);
  let y = 240; x.fillStyle = g; x.font = "700 70px 'Cormorant Garamond'"; tl.forEach(l => { x.fillText(l, W / 2, y); y += 76; });
  x.fillStyle = "#a8822f"; x.font = "500 30px 'Cormorant Garamond'"; x.fillText("✦", W / 2, y + 4); y += 66;
  // el poema: busca el tamaño de letra que quepa
  let fs = 44, lines, lh; const room = H - y - 210;
  for (; fs >= 24; fs -= 2) { lines = wrap(p.texto, W - 240, `500 ${fs}px 'Cormorant Garamond'`); lh = fs * 1.42; if (lines.length * lh <= room) break; }
  let cut = false; if (lines.length * lh > room) { lines = lines.slice(0, Math.floor(room / lh) - 1); cut = true; }
  x.fillStyle = "#efe6cf"; x.font = `500 ${fs}px 'Cormorant Garamond'`; y += (room - lines.length * lh) / 2 * .8;
  lines.forEach(l => { x.fillText(l, W / 2, y); y += lh; }); if (cut) { x.fillStyle = "#a69d86"; x.fillText("…", W / 2, y); }
  x.fillStyle = g; x.font = "italic 500 40px 'Cormorant Garamond'"; x.fillText("— " + p.alias, W / 2, H - 162);
  x.fillStyle = "#8a8167"; x.font = "600 20px Manrope"; x.fillText(`© ${p.alias}${p.cert ? " · " + p.cert : ""}`, W / 2, H - 112);
  x.fillStyle = "#6f6852"; x.font = "600 19px Manrope"; x.fillText(location.host + (p.cert ? " · verifica el código en la app" : ""), W / 2, H - 84);
  const blob = await new Promise(r => c.toBlob(r, "image/png")), file = new File([blob], `${p.titulo.replace(/[^\w\sáéíóúñ-]/gi, "").slice(0, 40) || "poema"} - Versos de Oro.png`, { type: "image/png" }), url = URL.createObjectURL(blob);
  const sh = document.createElement("div"); sh.className = "sheet";
  sh.innerHTML = `<div><img src="${url}" alt="Tarjeta del poema"><div class="acts" style="justify-content:center">${navigator.canShare?.({ files: [file] }) ? `<button class="btn gold-b" id="sS">${ico("share")}Mandar a WhatsApp o redes</button>` : ""}<a class="btn" href="${url}" download="${esc(file.name)}">${ico("dl")}Guardar imagen</a><button class="btn" id="sX">Cerrar</button></div></div>`;
  document.body.append(sh);
  sh.onclick = e => { if (e.target === sh) sh.remove(); }; $("#sX").onclick = () => sh.remove();
  const s = $("#sS"); if (s) s.onclick = async () => { try { await navigator.share({ files: [file], title: p.titulo }); } catch { } };
}

/* ================= perfil de un poeta ================= */
async function poeta(slug) {
  const app = $("#app"); app.innerHTML = `<div class="wrap">${topbar()}<p class="empty"><span class="spin"></span></p></div>`;
  try {
    const { poeta: u, poemas } = await api("poeta/" + encodeURIComponent(slug), "GET", null, true), oros = poemas.reduce((a, p) => a + p.oros, 0);
    app.innerHTML = `<div class="wrap">${topbar()}<div class="prof"><div class="av">${esc(u.alias[0] || "V").toUpperCase()}</div><h1>${esc(u.alias)}</h1>${u.ciudad ? `<p>${esc(u.ciudad)}</p>` : ""}${u.bio ? `<p style="font:500 italic 19px/1.45 var(--serif);color:#d8cfb6">${esc(u.bio)}</p>` : ""}
      <div class="stats"><div><b>${poemas.length}</b><small>Poemas</small></div><div><b>${oros}</b><small>Oros</small></div><div><b>${new Date(u.at).getFullYear()}</b><small>Desde</small></div></div>
      <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:8px"><button class="btn sm ${st.sigo.includes(u.slug) ? "" : "gold-b"}" id="bSigo" aria-pressed="${st.sigo.includes(u.slug)}">${st.sigo.includes(u.slug) ? "✓ Siguiendo" : "+ Seguir"}</button><button class="btn sm" id="bShP">${ico("link")}Compartir perfil</button></div></div>
      <div class="orn"><span>Su obra</span></div><div class="list">${poemas.length ? poemas.map(card).join("") : `<p class="empty">Aún no publica poemas.</p>`}</div></div>`;
    $("#bSigo").onclick = e => { const b = e.currentTarget, on = !st.sigo.includes(u.slug); st.sigo = on ? [...st.sigo, u.slug] : st.sigo.filter(x => x !== u.slug); LS.set("sigo", st.sigo); b.textContent = on ? "✓ Siguiendo" : "+ Seguir"; b.classList.toggle("gold-b", !on); b.setAttribute("aria-pressed", on); toast(on ? `Sigues a ${u.alias}: sus poemas nuevos salen en tu inicio` : "Dejaste de seguir a " + u.alias); };
    $("#bShP").onclick = async () => { const url = location.origin + "/#/poeta/" + u.slug; try { if (navigator.share) await navigator.share({ title: u.alias + " · Versos de Oro", url }); else { await navigator.clipboard.writeText(url); toast("Link copiado"); } } catch { } };
  } catch (e) { app.innerHTML = `<div class="wrap">${topbar()}<p class="empty">${esc(e.message)}</p></div>`; }
}

/* ================= mis oros ================= */
function oros() {
  const L = st.oros.map(byId).filter(Boolean);
  return `<div class="wrap">${topbar()}<h2 class="sec" style="margin-top:14px">Mis oros</h2><p class="note">Los poemas a los que les diste un oro se quedan aquí para releerlos.</p>
    <div class="list">${L.length ? L.map(card).join("") : `<p class="empty">Cuando un poema te llegue al alma, tócale la estrella dorada.</p>`}</div></div>`;
}

/* ================= cuenta y cuaderno ================= */
function acceso(modo = "entrar", msg = "") {
  return `<div class="wrap">${topbar()}<div class="prof" style="padding-bottom:0"><div class="av">✒</div><h1>${modo === "entrar" ? "Entra a tu cuaderno" : "Hazte poeta de la casa"}</h1><p>${msg || (modo === "entrar" ? "Con tu nombre de poeta y tu contraseña." : "Gratis. Solo necesitas un nombre de poeta y una contraseña.")}</p></div>
    <div class="tabs2"><button data-m="entrar" aria-pressed="${modo === "entrar"}">Ya tengo cuenta</button><button data-m="registro" aria-pressed="${modo === "registro"}">Crear cuenta</button></div>
    <form class="form" id="af" novalidate>
      <label>Nombre de poeta<input id="a_n" maxlength="40" autocomplete="username" placeholder="Así te van a conocer"></label>
      <label>Contraseña<input id="a_c" type="password" minlength="6" autocomplete="${modo === "entrar" ? "current-password" : "new-password"}" placeholder="Mínimo 6 caracteres"></label>
      ${modo === "registro" ? `<label>¿De dónde escribes? (opcional)<input id="a_ci" maxlength="60" placeholder="Ciudad, país"></label><label>Unas palabras sobre ti (opcional)<textarea id="a_b" rows="3" maxlength="300" placeholder="Qué te mueve a escribir…"></textarea></label><input id="a_w" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">` : ""}
      <p class="err" id="a_e"></p>
      <button class="btn gold-b wide" type="submit">${modo === "entrar" ? "Entrar" : "Crear mi cuenta"}</button>
      ${modo === "registro" ? `<p class="note" style="text-align:center">Guarda bien tu contraseña: es la llave de tus poemas.</p>` : `<p class="note" style="text-align:center">¿Olvidaste tu contraseña? Escríbele al administrador de Versos de Oro y te pone una nueva.</p>`}
    </form></div>`;
}
function afterAcceso(modo, next) {
  document.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { $("#app").innerHTML = acceso(b.dataset.m); afterAcceso(b.dataset.m, next); });
  $("#af").onsubmit = async e => {
    e.preventDefault(); const b = e.submitter || $("#af button[type=submit]"); b.disabled = true; $("#a_e").textContent = "";
    try {
      const d = modo === "entrar" ? await api("entrar", "POST", { alias: $("#a_n").value, clave: $("#a_c").value })
        : await api("registro", "POST", { alias: $("#a_n").value, clave: $("#a_c").value, ciudad: $("#a_ci").value, bio: $("#a_b").value, web: $("#a_w").value });
      st.sesion = d; LS.set("sesion", d); if (avisosOn()) suscribir(true);
      if (d.temporal) { const clave = $("#a_c").value; return nuevaClave(clave, () => load2().catch(() => { }).then(() => next ? next() : route())); }
      toast(modo === "entrar" ? "Bienvenido de vuelta, " + d.poeta.alias : "¡Bienvenido a la casa, " + d.poeta.alias + "!");
      load2().catch(() => { }).then(() => next ? next() : route());
    } catch (x) { $("#a_e").textContent = x.message; b.disabled = false; }
  };
}
// Entró con una contraseña de acceso que le diste tú: le pedimos que ponga la suya
function nuevaClave(actual, listo) {
  $("#app").innerHTML = `<div class="wrap">${topbar()}<div class="prof" style="padding-bottom:0"><div class="av">🔑</div><h1>Pon tu propia contraseña</h1><p>Entraste con una contraseña de acceso. Ahora escribe una nueva que solo tú sepas.</p></div>
    <form class="form" id="nf" novalidate><label>Contraseña nueva<input id="n_n" type="password" autocomplete="new-password" placeholder="Mínimo 6 caracteres"></label><label>Repítela<input id="n_r" type="password" autocomplete="new-password"></label><p class="err" id="n_e"></p><button class="btn gold-b wide" type="submit">Guardar mi contraseña</button></form></div>`;
  $("#nf").onsubmit = async e => { e.preventDefault(); $("#n_e").textContent = "";
    if ($("#n_n").value !== $("#n_r").value) return $("#n_e").textContent = "Las contraseñas no son iguales";
    try { const r = await api("yo/clave", "PUT", { actual, nueva: $("#n_n").value }, true); st.sesion = r; LS.set("sesion", r); toast("¡Listo! Ya tienes tu propia contraseña"); listo(); } catch (x) { $("#n_e").textContent = x.message; } };
}
async function cuaderno() {
  const app = $("#app");
  if (!st.sesion) { app.innerHTML = acceso("entrar"); afterAcceso("entrar"); return; }
  app.innerHTML = `<div class="wrap">${topbar()}<p class="empty"><span class="spin"></span></p></div>`;
  let d; try { d = await api("yo", "GET", null, true); } catch (e) { if (e.status === 401 || e.status === 403) { app.innerHTML = acceso("entrar", e.message); afterAcceso("entrar"); } else app.innerHTML = `<div class="wrap">${topbar()}<p class="empty">${esc(e.message)}</p></div>`; return; }
  if (d.temporal) { app.innerHTML = acceso("entrar", "Entra con la contraseña de acceso que te dieron para poner la tuya."); afterAcceso("entrar"); return; }
  if (st.sesion.dueno !== !!d.dueno) { st.sesion.dueno = !!d.dueno; LS.set("sesion", st.sesion); }
  const u = d.poeta, P = d.poemas, pub = P.filter(p => p.estado === "publicado"), oros = pub.reduce((a, p) => a + p.oros, 0);
  const borr = LS.get("borrador", null);
  const ET = { publicado: "Publicado", revision: "En revisión", rechazado: "No aprobado", oculto: "Retirado" };
  app.innerHTML = `<div class="wrap">${topbar()}
    <div class="prof"><div class="av">${esc(u.alias[0] || "V").toUpperCase()}</div><h1>${esc(u.alias)}</h1>${u.ciudad ? `<p>${esc(u.ciudad)}</p>` : ""}
      <div class="stats"><div><b>${pub.length}</b><small>Publicados</small></div><div><b>${oros}</b><small>Oros</small></div><div><b>${P.length - pub.length}</b><small>Otros</small></div></div>
      <div class="acts" style="justify-content:center;margin-top:8px"><a class="btn sm" href="#/poeta/${u.slug}">Ver mi perfil público</a><button class="btn sm" id="bPf">Editar perfil</button><button class="btn sm" id="bCl">Cambiar contraseña</button><button class="btn sm" id="bOut">Salir</button></div></div>
    ${d.dueno ? `<a class="box adminsw" href="/admin.html"><span class="ic">⚙</span><span><b>Modo administrador</b><br><small>Solo tú lo ves. Revisa, publica o deniega poemas, pausa poetas y elige el poema del día.</small></span><span class="go">Entrar ›</span></a>` : ""}
    <div class="box" style="display:flex;align-items:center;gap:12px"><span style="font-size:22px">🔔</span><div style="flex:1"><b>Avisos al celular</b><br><small class="note" style="margin:0">${avisosOn() ? (d.dueno ? "Activados: te avisamos de poemas nuevos, cuando se publica uno tuyo y cuando se une un poeta." : "Activados: te avisamos de poemas nuevos y cuando se publica uno tuyo.") : "Entérate cuando se publica un poema nuevo o uno tuyo."}</small></div>${avisosOn() ? `<button class="btn sm" data-avisosoff>Quitar</button>` : `<button class="btn sm gold-b" data-avisos>Activar</button>`}</div>
    <form class="form box" id="cf" hidden novalidate><label>Contraseña actual<input id="c_a" type="password" autocomplete="current-password"></label><label>Contraseña nueva<input id="c_n" type="password" autocomplete="new-password" placeholder="Mínimo 6 caracteres"></label><label>Repite la nueva<input id="c_r" type="password" autocomplete="new-password"></label><p class="err" id="c_e"></p><button class="btn gold-b" type="submit">Cambiar contraseña</button></form>
    <form class="form box" id="pf" hidden><label>¿De dónde escribes?<input id="p_ci" maxlength="60" value="${esc(u.ciudad)}"></label><label>Unas palabras sobre ti<textarea id="p_b" rows="3" maxlength="300">${esc(u.bio)}</textarea></label><button class="btn gold-b" type="submit">Guardar</button></form>
    ${borr && (borr.texto || borr.titulo) ? `<div class="box"><b>Tienes un borrador sin publicar</b><p class="note">${esc(borr.titulo || "Sin título")}</p><a class="btn sm gold-b" href="#/escribir">Seguir escribiendo</a></div>` : ""}
    ${d.revisar ? `<p class="note" style="text-align:center;margin-top:14px">Cada poema nuevo pasa por una revisión antes de publicarse, para cuidar la calidad de la casa.</p>` : ""}
    <div class="orn"><span>Mis poemas</span></div>
    <div>${P.length ? P.map(p => `<div class="mine"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><h3>${esc(p.titulo)}</h3><span class="estado ${p.estado}">${ET[p.estado] || p.estado}</span></div>
      <small class="note" style="margin:0">${TEMAS[p.tema] || ""} · escrito ${hace(p.at)}${p.estado === "publicado" ? ` · <span class="oro">${ico("oro", 1)}${p.oros}</span>` : ""}</small>
      ${p.nota ? `<p class="note" style="color:#ffb59f">Nota de la revisión: ${esc(p.nota)}</p>` : ""}
      <div class="acts">${p.estado === "publicado" ? `<a class="btn sm" href="#/poema/${p.id}">Leer</a>` : ""}<a class="btn sm" href="#/escribir?id=${p.id}">Editar</a><button class="btn sm" data-del="${p.id}">Borrar</button></div></div>`).join("")
      : `<p class="empty">Tu cuaderno está en blanco.<br>Es el mejor momento para empezar.</p><a class="btn gold-b wide" href="#/escribir">${ico("pen")}Escribir mi primer poema</a>`}</div>
  </div>`;
  st.mios = P;
  $("#bOut").onclick = () => { st.sesion = null; LS.set("sesion", null); toast("Saliste de tu cuenta"); load2().catch(() => { }).then(route); };
  $("#bPf").onclick = () => { $("#pf").hidden = !$("#pf").hidden; $("#cf").hidden = true; };
  $("#bCl").onclick = () => { $("#cf").hidden = !$("#cf").hidden; $("#pf").hidden = true; };
  $("#cf").onsubmit = async e => { e.preventDefault(); $("#c_e").textContent = "";
    if ($("#c_n").value !== $("#c_r").value) return $("#c_e").textContent = "Las contraseñas nuevas no son iguales";
    try { const r = await api("yo/clave", "PUT", { actual: $("#c_a").value, nueva: $("#c_n").value }, true); st.sesion = r; LS.set("sesion", r); toast("Contraseña cambiada"); cuaderno(); } catch (x) { $("#c_e").textContent = x.message; } };
  $("#pf").onsubmit = async e => { e.preventDefault(); try { const r = await api("yo/perfil", "PUT", { ciudad: $("#p_ci").value, bio: $("#p_b").value }, true); st.sesion.poeta = r.poeta; LS.set("sesion", st.sesion); toast("Perfil guardado"); cuaderno(); } catch (x) { toast(x.message); } };
  document.querySelectorAll("[data-del]").forEach(b => b.onclick = async () => { if (b.dataset.k !== "1") { b.dataset.k = "1"; b.textContent = "¿Seguro? Toca otra vez"; return; } try { await api("yo/poemas/" + b.dataset.del, "DELETE", null, true); toast("Poema borrado"); st.poemas = st.poemas.filter(p => p.id !== b.dataset.del); cuaderno(); } catch (x) { toast(x.message); } });
}

/* ================= escribir ================= */
function escribir(params) {
  const id = params?.get("id"), ed = id ? (st.mios || []).find(p => p.id === id) || byId(id) : null;
  if (id && !ed) { location.hash = "#/cuaderno"; return; }
  const p = ed || LS.get("borrador", null) || { titulo: "", texto: "", tema: "amor" };
  const app = $("#app");
  if (!st.sesion) { app.innerHTML = acceso("registro", "Para publicar tus poemas crea tu cuenta de poeta. Es gratis."); afterAcceso("registro", () => { route(); }); return; }
  app.innerHTML = `<div class="wrap">${topbar()}<h2 class="sec" style="margin-top:12px">${ed ? "Editar poema" : "Nuevo poema"}</h2>
    <form class="form" id="wf" novalidate>
      <input class="tit" id="w_t" maxlength="120" placeholder="Título" value="${esc(p.titulo)}" aria-label="Título">
      <label>Tema<select id="w_m">${Object.entries(TEMAS).map(([k, n]) => `<option value="${k}" ${p.tema === k ? "selected" : ""}>${n}</option>`).join("")}</select></label>
      <textarea class="verso" id="w_x" maxlength="8000" placeholder="Escribe aquí tus versos…&#10;&#10;Cada renglón es un verso.&#10;Deja un renglón vacío entre estrofas." aria-label="Poema">${esc(p.texto)}</textarea>
      <p class="note" id="w_n"></p>
      <p class="err" id="w_e"></p>
      <button class="btn gold-b wide" type="submit">${ed && ed.estado === "publicado" ? "Guardar cambios" : "Publicar"}</button>
      <p class="note" style="text-align:center">Al publicar confirmas que el poema es de tu autoría.${ed ? "" : " Lo que escribes se guarda solo mientras tanto."}</p>
    </form></div>`;
  const cnt = () => { const t = $("#w_x").value, v = t.split("\n").filter(l => l.trim()).length, e = t.split(/\n\s*\n/).filter(l => l.trim()).length; $("#w_n").textContent = `${v} ${v === 1 ? "verso" : "versos"} · ${e} ${e === 1 ? "estrofa" : "estrofas"}`; };
  const save = () => { if (!ed) LS.set("borrador", { titulo: $("#w_t").value, texto: $("#w_x").value, tema: $("#w_m").value }); };
  ["#w_t", "#w_x", "#w_m"].forEach(s => $(s).addEventListener("input", () => { save(); cnt(); })); cnt();
  $("#wf").onsubmit = async e => {
    e.preventDefault(); const b = e.submitter || $("#wf button[type=submit]"); b.disabled = true; $("#w_e").textContent = "";
    const d = { titulo: $("#w_t").value, texto: $("#w_x").value, tema: $("#w_m").value };
    try {
      const r = ed ? await api("yo/poemas/" + ed.id, "PUT", d, true) : await api("yo/poemas", "POST", d, true);
      if (!ed) LS.set("borrador", null);
      if (r.poema.estado === "publicado") { st.poemas = [r.poema, ...st.poemas.filter(x => x.id !== r.poema.id)]; toast("¡Tu poema ya está publicado!"); location.hash = "#/poema/" + r.poema.id; }
      else { toast("Enviado. Se publicará en cuanto lo revisen.", 3600); location.hash = "#/cuaderno"; }
    } catch (x) { $("#w_e").textContent = x.message; b.disabled = false; if (x.status === 401) setTimeout(() => route(), 900); }
  };
}

/* ================= avisos al celular ================= */
const pushOK = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const avisosOn = () => pushOK() && Notification.permission === "granted" && LS.get("avisos", false);
const b64 = s => { const p = "=".repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(r, c => c.charCodeAt(0)); };
async function suscribir(silencio) {
  if (!pushOK()) { if (!silencio) toast(/iphone|ipad/i.test(navigator.userAgent) ? "En iPhone primero agrégala a tu pantalla de inicio y ábrela desde ahí." : "Este navegador no permite avisos. Ábrela en Chrome."); return false; }
  const perm = Notification.permission === "granted" ? "granted" : silencio ? "default" : await Notification.requestPermission();
  if (perm !== "granted") { if (!silencio) toast(perm === "denied" ? "Bloqueaste los avisos. Actívalos en los ajustes del celular para esta app." : "No se activaron los avisos"); return false; }
  try {
    const reg = await navigator.serviceWorker.ready, { key } = await api("avisos/clave");
    const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(key) });
    await api("avisos", "POST", { sub: sub.toJSON() }, true); LS.set("avisos", true); return true;
  } catch (e) { if (!silencio) toast("No se pudieron activar los avisos: " + e.message); return false; }
}
async function desuscribir() {
  try { const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription(); if (sub) { await api("avisos", "DELETE", { sub: sub.toJSON() }); await sub.unsubscribe(); } } catch { }
  LS.set("avisos", false);
}
function avisosBox() {
  if (avisosOn() || LS.get("avisosNo", false) || (pushOK() && Notification.permission === "denied")) return "";
  return `<div class="box avisos"><span class="ic">🔔</span><div style="flex:1"><b>Que no se te escape ningún poema</b><br><small class="note" style="margin:0">Te avisamos al celular cada vez que se publica uno nuevo.</small></div><div class="acts" style="flex-direction:column;gap:6px"><button class="btn sm gold-b" data-avisos>Activar</button><button class="btn sm" data-avisosno style="border:0;background:none;padding:2px">Ahora no</button></div></div>`;
}
document.addEventListener("click", async e => {
  const a = e.target.closest("[data-avisos]"); if (a) { a.disabled = true; if (await suscribir(false)) { toast("¡Listo! Te avisaremos de cada poema nuevo 🔔"); route(); } else a.disabled = false; }
  if (e.target.closest("[data-avisosno]")) { LS.set("avisosNo", true); e.target.closest(".avisos").remove(); }
  const off = e.target.closest("[data-avisosoff]"); if (off) { await desuscribir(); toast("Avisos desactivados"); route(); }
});

/* ================= instalar ================= */
let deferred = null;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferred = e; const b = $("#bInst"); if (b) b.hidden = false; });
const standalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone;
function installBox() {
  if (standalone()) return "";
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  return `<div class="box" style="margin-top:14px;display:flex;gap:12px;align-items:center"><img src="/icons/versos-192.png" alt="" style="width:48px;height:48px;border-radius:12px"><div style="flex:1"><b>Tenla como app</b><br><small class="note" style="margin:0">${ios ? "En Safari toca Compartir → «Agregar a inicio»." : "Ábrela en Chrome y toca ⋮ → «Instalar app» o «Agregar a la pantalla principal»."}</small></div>${ios ? "" : `<button class="btn sm gold-b" id="bInst" ${deferred ? "" : "hidden"}>Instalar</button>`}</div>`;
}
document.addEventListener("click", async e => { if (e.target.closest("#bInst") && deferred) { deferred.prompt(); await deferred.userChoice; deferred = null; e.target.closest("#bInst").hidden = true; } });

/* ================= antiplagio: certificado y reportes ================= */
async function certificado(code) {
  const app = $("#app");
  app.innerHTML = `<div class="wrap">${topbar()}<h2 class="sec" style="margin-top:12px;justify-content:center">Verificar autoría</h2>
    <form class="form" id="vf" novalidate><input id="v_c" placeholder="VDO-XXXX-XXXX" value="${esc(code || "")}" style="text-align:center;font:700 22px var(--sans);letter-spacing:2px;text-transform:uppercase"><button class="btn gold-b wide" type="submit">Verificar</button></form><div id="vres"></div></div>`;
  const run = async c => { const r = $("#vres"); if (!c) return; r.innerHTML = `<p class="empty"><span class="spin"></span></p>`;
    try { const { cert: k } = await api("certificado/" + encodeURIComponent(c));
      r.innerHTML = `<div class="certbox"><div class="seal">✦</div><span class="lbl">Certificado de autoría</span><h3>${esc(k.titulo)}</h3>
        <p>Este poema fue publicado por <b>${esc(k.alias)}</b> en Versos de Oro el <b>${new Date(k.pubAt).toLocaleString("es-MX", { day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit" })}</b></p>
        <p class="code">${esc(k.code)}</p><div class="poem-mini">${esc(k.texto)}</div>
        <p class="note">Huella digital del texto registrado:<br><span style="word-break:break-all;font-size:11px">${esc(k.hash)}</span></p>
        <div class="acts" style="justify-content:center"><a class="btn sm" href="#/poeta/${esc(k.autor)}">Ver al poeta</a><a class="btn sm" href="#/poema/${esc(k.id)}">Ver el poema</a></div></div>`;
    } catch (e) { r.innerHTML = `<p class="empty">${esc(e.message)}</p>`; } };
  $("#vf").onsubmit = e => { e.preventDefault(); run($("#v_c").value.trim()); };
  run(code);
}
function reportar(params) {
  const p = byId(params.get("poema") || "");
  return `<div class="wrap">${topbar()}<h2 class="sec" style="margin-top:12px">Reportar un plagio</h2>
    <p class="note">Si viste un poema de Versos de Oro copiado en otro lado sin dar crédito, o un poema de aquí que es de otra persona, cuéntanos. Lo revisa el administrador.</p>
    <form class="form" id="rf" novalidate>
      <label>¿Qué poema?<input id="r_t" maxlength="140" value="${esc(p ? `«${p.titulo}» de ${p.alias}${p.cert ? " · " + p.cert : ""}` : "")}" placeholder="Título y autor"></label>
      <label>¿Dónde lo viste? (pega el link)<input id="r_l" maxlength="500" placeholder="https://…"></label>
      <label>Cuéntanos qué pasó<textarea id="r_d" rows="4" maxlength="2000" placeholder="Ej. lo publicaron en un grupo de Facebook con otro nombre"></textarea></label>
      <label>Tu WhatsApp o correo (opcional)<input id="r_c" maxlength="100" placeholder="Por si necesitamos preguntarte algo"></label>
      <input id="r_w" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
      <p class="err" id="r_e"></p><button class="btn gold-b wide" type="submit">Enviar reporte</button>
    </form></div>`;
}
function afterReportar(params) {
  $("#rf").onsubmit = async e => { e.preventDefault(); const b = e.submitter || $("#rf button"); b.disabled = true; $("#r_e").textContent = "";
    try { await api("reportes", "POST", { poema: params.get("poema") || "", titulo: $("#r_t").value, link: $("#r_l").value, detalle: $("#r_d").value, contacto: $("#r_c").value, web: $("#r_w").value }, true);
      $("#app").innerHTML = `<div class="wrap">${topbar()}<div class="box" style="text-align:center;margin-top:30px;padding:26px"><div style="font-size:40px">🛡️</div><h2 style="font-family:var(--serif)">Gracias por avisar</h2><p class="note">El administrador revisará tu reporte.</p><a class="btn gold-b" href="#/">Volver al inicio</a></div></div>`;
    } catch (x) { $("#r_e").textContent = x.message; b.disabled = false; } };
}

/* ================= navegación ================= */
async function route() {
  if (!st.ready) return;
  const h = location.hash || "#/", [path, qs] = h.slice(1).split("?"), params = new URLSearchParams(qs || ""), app = $("#app");
  document.querySelectorAll(".sheet").forEach(s => s.remove());
  if ("speechSynthesis" in window && speechSynthesis.speaking) speechSynthesis.cancel();
  scrollTo(0, 0);
  if (path.startsWith("/poema/")) {
    const id = decodeURIComponent(path.slice(7)); tabbar(""); let p = byId(id);
    if (!p) { try { await load2(); p = byId(id); } catch { } }
    app.innerHTML = leer(id, p); afterLeer(p); document.title = p ? `${p.titulo} · ${p.alias} · Versos de Oro` : "Versos de Oro"; return;
  }
  document.title = "Versos de Oro";
  if (path.startsWith("/poeta/")) { tabbar(""); poeta(decodeURIComponent(path.slice(7))); }
  else if (path.startsWith("/certificado")) { tabbar(""); certificado(decodeURIComponent(path.slice(13))); }
  else if (path === "/reportar") { tabbar(""); app.innerHTML = reportar(params); afterReportar(params); }
  else if (path === "/explorar") { tabbar("#/explorar"); app.innerHTML = explorar(qs ? params : null); bindExplorar(); }
  else if (path === "/escribir") { tabbar("#/escribir"); escribir(params); }
  else if (path === "/concurso") { tabbar(""); concurso(); if (!st.conc) loadConc(); }
  else if (path === "/oros") { tabbar("#/oros"); app.innerHTML = oros(); }
  else if (path === "/cuaderno") { tabbar("#/cuaderno"); cuaderno(); }
  else { tabbar("#/"); app.innerHTML = home(); const az = $("#bAzar"); if (az) az.onclick = () => { const P = st.poemas.filter(p => p.id !== st.ultimo); location.hash = "#/poema/" + P[Math.floor(Math.random() * P.length)].id; }; }
}
async function load2() { const d = await api("poemas", "GET", null, true); st.poemas = d.poemas; st.dia = d.dia; }
addEventListener("hashchange", route);
if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("/sw.js").then(() => { if (avisosOn()) suscribir(true); }).catch(() => { }));
load();
