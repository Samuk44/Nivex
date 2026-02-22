// ================= FIREBASEAUTH.JS =================
// Depende de firebase-config.js carregado antes
// NÃO inicializa o Firebase — isso é feito pelo firebase-config.js

// ================= PERFIL BASE =================

function criarPerfilBase(nome) {
  return {
    hunterData: {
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
  };
}

// ================= AUTH =================

window.firebaseAuth = {
  validarEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  },

  validarNome(nome) {
    return nome.trim().length >= 2;
  },

  mostrarAlerta(msg, tipo = "info") {
    const container = document.getElementById("alertContainer");
    if (!container) return;

    const icons = {
      success: "fa-check-circle",
      error: "fa-times-circle",
      warning: "fa-exclamation-triangle",
      info: "fa-info-circle",
    };

    const div = document.createElement("div");
    div.className = "alert " + tipo;
    div.innerHTML =
      '<i class="fas ' +
      (icons[tipo] || icons.info) +
      ' alert-icon"></i>' +
      '<span class="alert-message">' +
      msg +
      "</span>";

    container.appendChild(div);
    setTimeout(() => div.remove(), 4000);
  },

  limparAlertas() {
    const container = document.getElementById("alertContainer");
    if (container) container.innerHTML = "";
  },

  async login(email, password) {
    try {
      const cred = await window.auth.signInWithEmailAndPassword(
        email,
        password,
      );
      return { success: true, user: cred.user };
    } catch (error) {
      return { success: false, message: error.code || error.message };
    }
  },

  async cadastrar(email, password, nome) {
    try {
      const cred = await window.auth.createUserWithEmailAndPassword(
        email,
        password,
      );

      await cred.user.updateProfile({ displayName: nome });

      await window.db
        .ref("users/" + cred.user.uid + "/dashboard")
        .set(criarPerfilBase(nome));

      return { success: true, user: cred.user };
    } catch (error) {
      return { success: false, message: error.code || error.message };
    }
  },

  logout() {
    return window.auth.signOut();
  },
};

// ================= DATABASE =================

window.nivexDB = {
  getDashboardRef(uid, server) {
    if (server)
      return window.db.ref(
        "servers/" + server + "/users/" + uid + "/dashboard",
      );
    return window.db.ref("users/" + uid + "/dashboard");
  },

  async carregarDashboard(uid, server) {
    const snap = await this.getDashboardRef(uid, server).once("value");
    return snap.val();
  },

  async salvarDashboard(uid, server, data) {
    return this.getDashboardRef(uid, server).update({
      hunterData: data,
      updatedAt: firebase.database.ServerValue.TIMESTAMP,
    });
  },

  async obterRanking(server, limit) {
    limit = limit || 50;
    var ref = server
      ? window.db.ref("servers/" + server + "/users")
      : window.db.ref("users");

    var snap = await ref.once("value");
    var players = [];

    snap.forEach(function (child) {
      var val = child.val();
      var dash = val && val.dashboard;
      if (!dash || !dash.hunterData) return;
      players.push(Object.assign({ uid: child.key }, dash.hunterData));
    });

    return players
      .sort(function (a, b) {
        return b.totalXP - a.totalXP;
      })
      .slice(0, limit)
      .map(function (p, i) {
        return Object.assign({}, p, { position: i + 1 });
      });
  },
};

console.log("✅ firebaseAuth pronto");
