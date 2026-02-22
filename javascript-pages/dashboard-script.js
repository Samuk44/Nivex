// ========================================
// NIVEX — dashboard-script.js
// ========================================

const MISSION_CATEGORIES = {
  finances:    { name: "Finanças",           icon: "💰", color: "finances" },
  study:       { name: "Estudo",             icon: "📚", color: "study" },
  health:      { name: "Saúde",              icon: "💪", color: "health" },
  mindfulness: { name: "Mindfulness",        icon: "🧘", color: "mindfulness" },
  creativity:  { name: "Criatividade",       icon: "🎨", color: "creativity" },
  social:      { name: "Social",             icon: "👥", color: "social" },
  household:   { name: "Tarefas Domésticas", icon: "🏠", color: "household" },
  work:        { name: "Trabalho",           icon: "💼", color: "work" },
};

// ----------------------------------------
// Estado local
// ----------------------------------------
let hunterData    = null;
let currentServer = localStorage.getItem("selectedServer") || null;
let saveTimeout   = null;

const servers = [
  { id: "BRASIL", name: "Brasil", desc: "Servidor Sul-Americano",  players: "1.247 jogadores" },
  { id: "GLOBAL", name: "Global", desc: "Servidor Internacional",  players: "8.391 jogadores" },
];

// ========================================
// RADAR — configuração
// ========================================
let ATTRS = [
  { code: "STR", label: "Força",      value: 82 },
  { code: "INT", label: "Intelecto",  value: 74 },
  { code: "AGI", label: "Agilidade",  value: 91 },
  { code: "FOC", label: "Foco",       value: 68 },
  { code: "END", label: "Endurance",  value: 77 },
  { code: "CHA", label: "Carisma",    value: 70 },
];

const NS          = "http://www.w3.org/2000/svg";
const R_MAX       = 120;
const RADAR_RINGS = 5;
const VAL_MAX     = 100;

// ========================================
// HELPERS
// ========================================
function el(id) { return document.getElementById(id); }

function getClassification(totalXP) {
  if (totalXP < 5000)  return "RECRUTA";
  if (totalXP < 15000) return "CAÇADOR";
  if (totalXP < 35000) return "VETERANO";
  if (totalXP < 70000) return "ELITE";
  return "LENDÁRIO";
}

function formatXP(n) {
  return new Intl.NumberFormat("pt-BR", { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

// ========================================
// PARTICLES
// ========================================
function generateParticles() {
  const container = el("particleContainer");
  if (!container) return;
  for (let i = 0; i < 40; i++) {
    const p = document.createElement("div");
    p.className = "particle";
    p.style.left              = Math.random() * 100 + "%";
    p.style.top               = Math.random() * 100 + "%";
    p.style.animationDelay    = Math.random() * 20 + "s";
    p.style.animationDuration = Math.random() * 10 + 15 + "s";
    container.appendChild(p);
  }
}

// ========================================
// TOAST
// ========================================
function showToast(message, type = "info") {
  const icons = { success:"fa-check-circle", info:"fa-info-circle", warning:"fa-exclamation-triangle", error:"fa-times-circle" };
  const t = document.createElement("div");
  t.className = `toast ${type}`;
  t.innerHTML = `<i class="fas ${icons[type] || icons.info}"></i> ${message}`;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3100);
}

// ========================================
// NAV TABS — único lugar onde o menu é gerenciado
// ========================================
function initNavTabs() {
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      // Atualiza botões
      document.querySelectorAll(".nav-item").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      // Atualiza seções
      document.querySelectorAll(".tab-content").forEach((t) => t.classList.remove("active"));
      const tabEl = el(btn.dataset.tab);
      if (tabEl) tabEl.classList.add("active");

      // Animação cyberpunk ao entrar em Atributos
      if (btn.dataset.tab === "tab-attributes") {
        resetRadarAnimations();
        setTimeout(buildAndRevealRadar, 50);
      }
    });
  });
}

// ========================================
// SERVER MODAL
// ========================================
function initServerModal() {
  const container = el("serverOptions");
  if (!container) return;
  container.innerHTML = "";
  servers.forEach((s) => {
    const btn = document.createElement("button");
    btn.className = "server-btn";
    btn.innerHTML = `
      <div class="server-icon"><i class="fas fa-server"></i></div>
      <div class="server-info">
        <h3>${s.name}</h3><p>${s.desc}</p>
        <span class="player-count"><i class="fas fa-users"></i> ${s.players}</span>
      </div>
      <span class="server-status online">ONLINE</span>
    `;
    btn.addEventListener("click", async () => {
      currentServer = s.id;
      localStorage.setItem("selectedServer", s.id);
      el("serverDisplay").textContent = s.id;
      el("serverModal").classList.remove("active");
      showToast(`Conectado ao servidor ${s.name}!`, "success");
      await loadOrCreateProfile();
    });
    container.appendChild(btn);
  });
}

// ========================================
// LOAD / CREATE PROFILE
// ========================================
async function loadOrCreateProfile() {
  if (!currentServer) return;
  try {
    const data = await window.nivexDB.carregarProgresso(currentServer);
    if (!data) {
      const user = window.nivexDB.getUser();
      const nome = user.displayName || user.email.split("@")[0];
      await window.nivexDB.criarPerfilInicial(currentServer, nome);
      hunterData = await window.nivexDB.carregarProgresso(currentServer);
    } else {
      hunterData = data;
    }
    hunterData.fixedMissions  = hunterData.fixedMissions  || [];
    hunterData.customMissions = hunterData.customMissions || [];
    hunterData.attributes     = hunterData.attributes     || {};

    // Alimenta radar com dados do Firebase se existirem
    syncAttrsFromFirebase();
    renderAll();
  } catch (err) {
    console.error("Erro ao carregar perfil:", err);
    showToast("Erro ao carregar dados. Verifique a conexão.", "error");
  }
}

function syncAttrsFromFirebase() {
  if (!hunterData) return;
  const fb = hunterData.attributes || {};
  const labels = { STR:"Força", INT:"Intelecto", AGI:"Agilidade", FOC:"Foco", END:"Endurance", CHA:"Carisma" };
  ATTRS = ["STR","INT","AGI","FOC","END","CHA"].map((code) => ({
    code,
    label: labels[code],
    value: fb[code] !== undefined ? fb[code] : ATTRS.find(a => a.code === code)?.value ?? 50,
  }));
}

// ========================================
// AUTO-SAVE
// ========================================
function scheduleSave() {
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(async () => {
    if (!hunterData || !currentServer) return;
    try {
      await window.nivexDB.salvarProgresso(hunterData, currentServer);
      console.log("💾 Progresso salvo");
    } catch (err) {
      console.error("Erro ao salvar:", err);
      showToast("Erro ao salvar progresso.", "error");
    }
  }, 1500);
}

// ========================================
// RENDER GREETING
// ========================================
function renderGreeting() {
  if (!hunterData) return;
  const h = new Date().getHours();
  el("greetingText").textContent = h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
  el("hunterName").textContent   = hunterData.name || "CAÇADOR";
}

// ========================================
// RENDER BASIC INFO
// ========================================
function renderBasicInfo() {
  if (!hunterData) return;
  el("classification").textContent = getClassification(hunterData.totalXP || 0);
  el("level").textContent          = "NÍVEL " + (hunterData.level || 1);
  el("totalXP").textContent        = formatXP(hunterData.totalXP || 0);
  el("statXP").textContent         = formatXP(hunterData.totalXP || 0);
  el("statMissions").textContent   = hunterData.completedMissions || 0;
}

// ========================================
// RENDER PROGRESS
// ========================================
function renderProgress() {
  if (!hunterData) return;
  const xp     = hunterData.xp || 0;
  const xpNext = hunterData.xpNextLevel || 1000;
  const pct    = Math.min((xp / xpNext) * 100, 100).toFixed(0);

  el("nextLevel").textContent          = (hunterData.level || 1) + 1;
  el("progressPercentage").textContent = pct + "%";
  el("progressFill").style.width       = pct + "%";
  el("xpCurrent").textContent          = xp.toLocaleString("pt-BR") + " XP";
  el("xpRemaining").textContent        = "Faltam " + Math.max(xpNext - xp, 0).toLocaleString("pt-BR") + " XP";
}

// ========================================
// RENDER MISSIONS
// ========================================
function createMissionCard(mission, type, index) {
  const cat = MISSION_CATEGORIES[mission.category] || { name: mission.category, icon: "⚡", color: "work" };
  const div = document.createElement("div");
  div.className = "mission-card" + (mission.completed ? " completed" : "");
  div.innerHTML = `
    <div class="mission-checkbox"><i class="fas fa-check"></i></div>
    <div class="mission-content">
      <span class="mission-name">${cat.icon} ${mission.name}</span>
      <span class="mission-category ${cat.color}">${cat.name}</span>
    </div>
    <span class="mission-xp">${mission.xp} XP</span>
  `;
  div.querySelector(".mission-checkbox").addEventListener("click", () => toggleMission(type, index));
  return div;
}

function renderMissions() {
  if (!hunterData) return;
  const fixed  = el("fixedMissions");
  const custom = el("customMissions");
  const full   = el("missionsFullList");
  if (fixed)  fixed.innerHTML  = "";
  if (custom) custom.innerHTML = "";
  if (full)   full.innerHTML   = "";

  (hunterData.fixedMissions  || []).forEach((m, i) => {
    if (fixed) fixed.appendChild(createMissionCard(m, "fixed", i));
    if (full)  full.appendChild(createMissionCard(m, "fixed", i));
  });
  (hunterData.customMissions || []).forEach((m, i) => {
    if (custom) custom.appendChild(createMissionCard(m, "custom", i));
    if (full)   full.appendChild(createMissionCard(m, "custom", i));
  });
}

function toggleMission(type, index) {
  if (!hunterData) return;
  const list = type === "fixed" ? hunterData.fixedMissions : hunterData.customMissions;
  const m    = list[index];
  if (!m) return;
  if (!m.completed) {
    m.completed = true;
    hunterData.xp               = (hunterData.xp || 0) + m.xp;
    hunterData.totalXP          = (hunterData.totalXP || 0) + m.xp;
    hunterData.completedMissions = (hunterData.completedMissions || 0) + 1;
    showToast(`+${m.xp} XP — ${m.name} concluída! ⚡`, "success");
    if (hunterData.xp >= hunterData.xpNextLevel) levelUp();
  } else {
    m.completed = false;
    hunterData.xp               = Math.max((hunterData.xp || 0) - m.xp, 0);
    hunterData.totalXP          = Math.max((hunterData.totalXP || 0) - m.xp, 0);
    hunterData.completedMissions = Math.max((hunterData.completedMissions || 0) - 1, 0);
  }
  renderAll();
  scheduleSave();
}

function levelUp() {
  hunterData.level       = (hunterData.level || 1) + 1;
  hunterData.xp          = 0;
  hunterData.xpNextLevel = Math.floor((hunterData.xpNextLevel || 1000) * 1.15);
  showToast(`🎉 NÍVEL UP! Você é agora NÍVEL ${hunterData.level}!`, "warning");
}

// ========================================
// RENDER RANKING
// ========================================
async function renderRanking() {
  const container = el("rankingTable");
  if (!container || !currentServer) return;
  container.innerHTML = `
    <div class="ranking-row header">
      <div>POS</div><div>—</div><div>NOME</div><div>NÍVEL</div><div>XP TOTAL</div>
    </div>
  `;
  try {
    const ranking = await window.nivexDB.obterRanking(currentServer);
    const medals  = ["gold","silver","bronze"];
    const emojis  = ["🥇","🥈","🥉"];
    if (ranking.length === 0) {
      container.innerHTML += `<p style="text-align:center;color:var(--text-secondary);padding:20px">Nenhum jogador neste servidor ainda.</p>`;
      return;
    }
    ranking.forEach((p, i) => {
      const row = document.createElement("div");
      row.className = "ranking-row" + (p.current ? " current-user" : "");
      const medal = i < 3 ? `<div class="ranking-badge ${medals[i]}">${emojis[i]}</div>` : `<div class="ranking-badge"></div>`;
      row.innerHTML = `
        <div class="ranking-position">#${i + 1}</div>
        ${medal}
        <div class="ranking-name">${p.name || "—"}</div>
        <div class="ranking-level">Nv ${p.level || 1}</div>
        <div class="ranking-xp">${formatXP(p.totalXP || 0)}</div>
      `;
      container.appendChild(row);
    });
  } catch (err) {
    console.error("Erro ao carregar ranking:", err);
    container.innerHTML += `<p style="text-align:center;color:var(--accent-red);padding:20px">Erro ao carregar ranking.</p>`;
  }
}

// ========================================
// MISSION FORM
// ========================================
function populateCategorySelect() {
  const sel = el("missionCategory");
  if (!sel) return;
  sel.innerHTML = "";
  Object.entries(MISSION_CATEGORIES).forEach(([k, v]) => {
    const opt = document.createElement("option");
    opt.value = k;
    opt.textContent = v.icon + " " + v.name;
    sel.appendChild(opt);
  });
}

el("createMissionBtn").addEventListener("click", () => el("createMissionModal").classList.add("active"));
el("closeMissionModal").addEventListener("click", () => el("createMissionModal").classList.remove("active"));

el("createMissionForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!hunterData) return;
  const name     = el("missionName").value.trim();
  const category = el("missionCategory").value;
  const xp       = parseInt(el("missionXP").value);
  const desc     = el("missionDescription").value.trim();
  if (!name) return;
  hunterData.customMissions = hunterData.customMissions || [];
  hunterData.customMissions.push({ id: Date.now(), name, category, xp, description: desc, completed: false });
  el("createMissionForm").reset();
  el("createMissionModal").classList.remove("active");
  renderAll();
  scheduleSave();
  showToast(`Missão "${name}" criada! ⚡`, "success");
});

document.querySelectorAll(".modal-overlay").forEach((modal) => {
  modal.addEventListener("click", (e) => {
    if (e.target === modal && modal.id !== "serverModal") modal.classList.remove("active");
  });
});

el("profileBtn")?.addEventListener("click", () => {
  if (confirm("Deseja sair da sua conta?")) window.nivexDB.logout();
});

// ========================================
// RENDER ALL
// ========================================
function renderAll() {
  renderGreeting();
  renderBasicInfo();
  renderProgress();
  renderMissions();
  renderRanking();
}

// ========================================
// RADAR CHART — geometria SVG
// ========================================
function buildRadarGeometry(attrs) {
  const n   = attrs.length;
  const ang = (i) => ((2 * Math.PI) / n) * i - Math.PI / 2;
  const px  = (r, i) => r * Math.cos(ang(i));
  const py  = (r, i) => r * Math.sin(ang(i));

  const grid   = el("radarGrid");
  const axes   = el("radarAxes");
  const dotsG  = el("radarDots");
  const labsG  = el("radarLabels");
  const poly   = el("radarDataPoly");
  const fill   = el("radarDataFill");
  if (!grid) return;

  [grid, axes, dotsG, labsG].forEach((g) => (g.innerHTML = ""));

  // Anéis
  for (let lv = 1; lv <= RADAR_RINGS; lv++) {
    const r     = (R_MAX * lv) / RADAR_RINGS;
    const ptStr = Array.from({ length: n }, (_, i) => `${px(r, i)},${py(r, i)}`).join(" ");
    const ring  = document.createElementNS(NS, "polygon");
    ring.setAttribute("points", ptStr);
    ring.setAttribute("fill", "none");
    ring.setAttribute("stroke", lv === RADAR_RINGS ? "rgba(0,188,212,.38)" : "rgba(0,188,212,.13)");
    ring.setAttribute("stroke-width", lv === RADAR_RINGS ? "1.5" : "1");
    grid.appendChild(ring);
  }

  // Eixos
  for (let i = 0; i < n; i++) {
    const l = document.createElementNS(NS, "line");
    l.setAttribute("x1", 0); l.setAttribute("y1", 0);
    l.setAttribute("x2", px(R_MAX, i)); l.setAttribute("y2", py(R_MAX, i));
    axes.appendChild(l);
  }

  // Polígono de dados
  const dataPts = attrs.map((a, i) => {
    const r = (a.value / VAL_MAX) * R_MAX;
    return `${px(r, i)},${py(r, i)}`;
  }).join(" ");
  poly.setAttribute("points", dataPts);
  fill.setAttribute("points", dataPts);

  // Pontos nos vértices
  attrs.forEach((a, i) => {
    const r   = (a.value / VAL_MAX) * R_MAX;
    const dot = document.createElementNS(NS, "circle");
    dot.setAttribute("cx", px(r, i));
    dot.setAttribute("cy", py(r, i));
    dot.setAttribute("r", 4.5);
    dot.setAttribute("filter", "url(#dotGlow)");
    dot.classList.add("radar-dot");
    dot.style.animationDelay = 1.35 + i * 0.09 + "s";
    dotsG.appendChild(dot);
  });

  // Labels
  const OFF = 26;
  attrs.forEach((a, i) => {
    const lx = px(R_MAX + OFF, i);
    const ly = py(R_MAX + OFF, i);
    const g  = document.createElementNS(NS, "g");

    const tCode = document.createElementNS(NS, "text");
    tCode.setAttribute("x", lx); tCode.setAttribute("y", ly - 8);
    tCode.setAttribute("text-anchor", "middle");
    tCode.setAttribute("fill", "rgba(0,224,255,.95)");
    tCode.setAttribute("font-family", "Audiowide, sans-serif");
    tCode.setAttribute("font-size", "11.5");
    tCode.setAttribute("letter-spacing", "1.5");
    tCode.textContent = a.code;

    const tVal = document.createElementNS(NS, "text");
    tVal.setAttribute("x", lx); tVal.setAttribute("y", ly + 9);
    tVal.setAttribute("text-anchor", "middle");
    tVal.setAttribute("fill", "#ffffff");
    tVal.setAttribute("font-family", "Orbitron, monospace");
    tVal.setAttribute("font-size", "12");
    tVal.setAttribute("font-weight", "700");
    tVal.textContent = String(a.value).padStart(3, "0");

    g.appendChild(tCode);
    g.appendChild(tVal);
    labsG.appendChild(g);
  });
}

// ========================================
// RADAR — barras horizontais
// ========================================
function buildAttrBars(attrs) {
  const container = el("attrBarsSection");
  if (!container) return;
  container.innerHTML = "";
  attrs.forEach((a) => {
    const row = document.createElement("div");
    row.className = "attr-bar-row";
    row.innerHTML = `
      <span class="attr-bar-code">${a.code}</span>
      <div class="attr-bar-track">
        <div class="attr-bar-fill" data-target="${a.value}" style="width:0%"></div>
      </div>
      <span class="attr-bar-val">${String(a.value).padStart(3, "0")}</span>
    `;
    container.appendChild(row);
  });
}

// ========================================
// RADAR — stats
// ========================================
function buildAttrStats(attrs) {
  const vals  = attrs.map((a) => a.value);
  const total = vals.reduce((s, v) => s + v, 0);
  const media = (total / vals.length).toFixed(1);
  const maior = Math.max(...vals);
  const eT = el("attrTotal"); if (eT) eT.dataset.target = total;
  const eM = el("attrMedia"); if (eM) eM.dataset.target = media;
  const eMx= el("attrMaior"); if (eMx)eMx.dataset.target = maior;
}

// ========================================
// RADAR — animação cyberpunk
// ========================================
function triggerCyberReveal() {
  const chart = el("radarChart");
  const poly  = el("radarDataPoly");
  const fill  = el("radarDataFill");
  const stats = el("attrStatsBar");
  const bars  = el("attrBarsSection");

  requestAnimationFrame(() => { if (chart) chart.classList.add("cyber-reveal"); });
  setTimeout(() => { if (poly) poly.classList.add("draw"); if (fill) fill.classList.add("appear"); }, 250);
  setTimeout(() => { document.querySelectorAll(".radar-dot").forEach((d, i) => setTimeout(() => d.classList.add("pop"), i * 90)); }, 1300);
  setTimeout(() => { if (stats) stats.classList.add("slide-up"); }, 1350);
  setTimeout(() => { if (bars)  bars.classList.add("slide-up"); }, 1550);
  setTimeout(() => { document.querySelectorAll(".attr-bar-fill").forEach((b) => { b.style.width = b.dataset.target + "%"; }); }, 1680);
  setTimeout(() => {
    animateCounter("attrTotal", +(el("attrTotal")?.dataset.target || 0), 0, 950);
    animateCounter("attrMedia", +(el("attrMedia")?.dataset.target || 0), 1, 950);
    animateCounter("attrMaior", +(el("attrMaior")?.dataset.target || 0), 0, 950);
  }, 1450);
}

function animateCounter(elId, end, decimals, duration) {
  const target = el(elId);
  if (!target) return;
  const t0 = performance.now();
  function tick(now) {
    const p = Math.min((now - t0) / duration, 1);
    const e = 1 - Math.pow(1 - p, 3);
    target.textContent = decimals ? (end * e).toFixed(decimals) : Math.round(end * e);
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// ========================================
// RADAR — reset
// ========================================
function resetRadarAnimations() {
  const chart = el("radarChart");
  const poly  = el("radarDataPoly");
  const fill  = el("radarDataFill");
  const stats = el("attrStatsBar");
  const bars  = el("attrBarsSection");

  if (chart) chart.classList.remove("cyber-reveal");
  if (poly)  poly.classList.remove("draw");
  if (fill)  fill.classList.remove("appear");
  if (stats) stats.classList.remove("slide-up");
  if (bars)  bars.classList.remove("slide-up");

  document.querySelectorAll(".radar-dot").forEach((d) => d.classList.remove("pop"));
  document.querySelectorAll(".attr-bar-fill").forEach((b) => (b.style.width = "0%"));
  ["attrTotal","attrMedia","attrMaior"].forEach((id) => { const e = el(id); if (e) e.textContent = "0"; });
}

// ========================================
// RADAR — build + reveal
// ========================================
function buildAndRevealRadar() {
  buildRadarGeometry(ATTRS);
  buildAttrBars(ATTRS);
  buildAttrStats(ATTRS);
  setTimeout(triggerCyberReveal, 60);
}

// ========================================
// INIT — único DOMContentLoaded
// ========================================
document.addEventListener("DOMContentLoaded", async () => {
  generateParticles();
  populateCategorySelect();
  initServerModal();
  initNavTabs(); // <- inicializa navegação aqui

  try {
    await window.nivexDB.checkAuth();
  } catch (e) {
    return;
  }

  if (!currentServer) {
    el("serverModal").classList.add("active");
  } else {
    el("serverDisplay").textContent = currentServer;
    await loadOrCreateProfile();
  }

  console.log("🎮 NIVEX Dashboard — pronto!");
});