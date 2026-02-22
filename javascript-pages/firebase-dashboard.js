let user = null;
let initialized = false;

function initFirebase() {
  if (initialized) return;

  auth = firebase.auth();
  db = firebase.database();

  initialized = true;
  console.log("🔥 Firebase conectado");
}

// ---------- AUTH ----------

function checkAuth() {
  return new Promise((resolve) => {
    auth.onAuthStateChanged((u) => {
      if (!u) return (location.href = "login.html");
      user = u;
      resolve(u);
    });
  });
}

const logout = () => auth.signOut().then(() => (location.href = "login.html"));

// ---------- PATH HELPER ----------

const basePath = (server) => `servers/${server}/users/${user.uid}`;4

// ---------- PROGRESS ----------

function salvarProgresso(data, server) {
  return db.ref(basePath(server)).update({
    ...data,
    updatedAt: firebase.database.ServerValue.TIMESTAMP,
  });
}

async function carregarProgresso(server) {
  const s = await db.ref(basePath(server)).once("value");
  return s.val();
}

// ---------- RANKING (indexed) ----------

async function obterRanking(server, limit = 50) {
  const snap = await db
    .ref(`servers/${server}/users`)
    .orderByChild("totalXP")
    .limitToLast(limit)
    .once("value");

  const arr = [];

  snap.forEach((u) => arr.push({ uid: u.key, ...u.val() }));

  arr.sort((a, b) => b.totalXP - a.totalXP);

  return arr.map((h, i) => ({
    ...h,
    position: i + 1,
    current: h.uid === user.uid,
  }));
}

// ---------- PROFILE ----------

function criarPerfilInicial(server, nome) {
  return salvarProgresso(
    {
      name: nome,
      level: 1,
      xp: 0,
      xpNextLevel: 1000,
      totalXP: 0,
      completedMissions: 0,
      fixedMissions: [],
      customMissions: [],
      attributes: {
        strength: 5,
        agility: 5,
        intelligence: 5,
        resistance: 5,
        charisma: 5,
        luck: 5,
      },
      availablePoints: 0,
      createdAt: Date.now(),
    },
    server,
  );
}

// ---------- EXPORT ----------

window.nivexDB = {
  initFirebase,
  checkAuth,
  logout,
  salvarProgresso,
  carregarProgresso,
  obterRanking,
  criarPerfilInicial,
  getUser: () => user,
};

document.addEventListener("DOMContentLoaded", initFirebase);
