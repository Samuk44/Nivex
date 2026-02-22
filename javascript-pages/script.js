console.log("⚡ Nivex carregando...");

const $ = (id) => document.getElementById(id);

const loginForm = $("loginForm");
const registerForm = $("registerForm");

let loading = false;

document.addEventListener("DOMContentLoaded", () => {
  if (loginForm) initLogin();
  if (registerForm) initRegister();
  console.log("✅ Nivex pronto");
});

/* =================================================
   LOGIN
================================================= */
function initLogin() {
  console.log("📄 Página LOGIN");

  const email = $("email");
  const password = $("password");
  const toggle = $("togglePassword");
  const btn = $("loginBtn");

  // Salvar texto original do botão para restaurar depois
  btn.dataset.text = btn.querySelector(".button-text").textContent;

  // Toggle senha
  toggle?.addEventListener("click", () => toggleSenha(password, toggle));

  // Enter nos campos
  email.addEventListener(
    "keydown",
    (e) => e.key === "Enter" && password.focus(),
  );
  password.addEventListener("keydown", (e) => e.key === "Enter" && login());

  // Limpar erro inline ao digitar
  email.addEventListener("input", () => clearFieldError(email));
  password.addEventListener("input", () => clearFieldError(password));

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    login();
  });

  async function login() {
    if (loading) return;

    const e = email.value.trim();
    const p = password.value;

    clearAllErrors();

    let valid = true;
    if (!validarEmail(e)) {
      setFieldError(email, "E-mail inválido");
      valid = false;
    }
    if (p.length < 6) {
      setFieldError(password, "Mínimo de 6 caracteres");
      valid = false;
    }
    if (!valid) return;

    setLoading(btn, true, "ENTRANDO...");

    try {
      const r = await firebaseAuth.login(e, p);

      if (r.success) {
        showAlert("Login realizado com sucesso!", "success");
        setTimeout(() => (location.href = "dashboard.html"), 1200);
      } else {
        resetLoading(btn);
        showAlert(traduzirErroFirebase(r.message), "error");
      }
    } catch (err) {
      resetLoading(btn);
      showAlert("Erro inesperado. Tente novamente.", "error");
      console.error(err);
    }
  }
}

/* =================================================
   REGISTER
================================================= */
function initRegister() {
  console.log("📄 Página CADASTRO");

  const nome = $("nome");
  const email = $("email");
  const pass = $("password");
  const confirm = $("confirmPassword");
  const btn = $("registerBtn");

  btn.dataset.text = btn.querySelector(".button-text").textContent;

  // Toggle senhas
  $("togglePassword")?.addEventListener("click", () => toggleSenha(pass));
  $("toggleConfirmPassword")?.addEventListener("click", () =>
    toggleSenha(confirm),
  );

  // Botão voltar para login
  $("loginLinkBtn")?.addEventListener("click", () => {
    location.href = "login.html";
  });

  // Força da senha em tempo real
  pass.addEventListener("input", () => {
    atualizarForcaSenha(pass.value);
    clearFieldError(pass);
    // Revalida confirmação se já preenchida
    if (confirm.value) validarConfirmacao();
  });

  // Validação em tempo real nos campos
  nome.addEventListener("input", () => clearFieldError(nome));
  email.addEventListener("input", () => clearFieldError(email));
  confirm.addEventListener("input", () => validarConfirmacao());

  registerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    cadastrar();
  });

  function validarConfirmacao() {
    if (confirm.value && confirm.value !== pass.value) {
      setFieldError(confirm, "As senhas não coincidem");
    } else {
      clearFieldError(confirm);
      if (confirm.value && confirm.value === pass.value) {
        setFieldSuccess(confirm, "Senhas coincidem ✓");
      }
    }
  }

  async function cadastrar() {
    if (loading) return;

    const n = nome.value.trim();
    const e = email.value.trim();
    const p = pass.value;
    const c = confirm.value;

    clearAllErrors();

    let valid = true;
    if (n.length < 2) {
      setFieldError(nome, "Nome deve ter ao menos 2 caracteres");
      valid = false;
    }
    if (!validarEmail(e)) {
      setFieldError(email, "E-mail inválido");
      valid = false;
    }
    if (p.length < 6) {
      setFieldError(pass, "Mínimo de 6 caracteres");
      valid = false;
    }
    if (p !== c) {
      setFieldError(confirm, "As senhas não coincidem");
      valid = false;
    }
    if (!valid) return;

    setLoading(btn, true, "CRIANDO...");

    try {
      const r = await firebaseAuth.cadastrar(e, p, n);

      if (r.success) {
        showAlert(`Bem-vindo, ${n}! Conta criada com sucesso.`, "success");
        setTimeout(() => (location.href = "dashboard.html"), 1500);
      } else {
        resetLoading(btn);
        showAlert(traduzirErroFirebase(r.message), "error");
      }
    } catch (err) {
      resetLoading(btn);
      showAlert("Erro inesperado. Tente novamente.", "error");
      console.error(err);
    }
  }
}

/* =================================================
   FORÇA DE SENHA
================================================= */
function atualizarForcaSenha(senha) {
  const fill = $("strengthFill");
  const text = $("strengthText");
  if (!fill || !text) return;

  let pontos = 0;
  if (senha.length >= 6) pontos++;
  if (senha.length >= 10) pontos++;
  if (/[A-Z]/.test(senha)) pontos++;
  if (/[0-9]/.test(senha)) pontos++;
  if (/[^A-Za-z0-9]/.test(senha)) pontos++;

  const niveis = [
    { classe: "", label: "Força da senha" },
    { classe: "weak", label: "Fraca" },
    { classe: "weak", label: "Fraca" },
    { classe: "fair", label: "Razoável" },
    { classe: "good", label: "Boa" },
    { classe: "strong", label: "Forte 🔒" },
  ];

  const nivel = senha.length === 0 ? niveis[0] : niveis[Math.max(1, pontos)];

  fill.className = "strength-fill" + (nivel.classe ? " " + nivel.classe : "");
  text.textContent =
    senha.length === 0 ? "Força da senha" : `Força: ${nivel.label}`;
}

/* =================================================
   FEEDBACK INLINE NOS CAMPOS
================================================= */
function setFieldError(input, msg) {
  const group = input.closest(".input-group");
  if (!group) return;

  input.classList.add("field-error");
  input.classList.remove("field-success");

  let hint = group.querySelector(".input-hint");
  if (!hint) {
    hint = document.createElement("span");
    hint.className = "input-hint";
    group.appendChild(hint);
  }
  hint.textContent = msg;
  hint.className = "input-hint error";
}

function setFieldSuccess(input, msg) {
  const group = input.closest(".input-group");
  if (!group) return;

  input.classList.remove("field-error");
  input.classList.add("field-success");

  let hint = group.querySelector(".input-hint");
  if (!hint) {
    hint = document.createElement("span");
    hint.className = "input-hint";
    group.appendChild(hint);
  }
  hint.textContent = msg;
  hint.className = "input-hint success";
}

function clearFieldError(input) {
  const group = input.closest(".input-group");
  if (!group) return;

  input.classList.remove("field-error", "field-success");

  const hint = group.querySelector(".input-hint");
  if (hint) {
    hint.textContent = hint.dataset.default || "";
    hint.className = "input-hint";
  }
}

function clearAllErrors() {
  document.querySelectorAll(".input-field").forEach(clearFieldError);
}

/* =================================================
   TOGGLE SENHA
================================================= */
function toggleSenha(input, btn) {
  const isHidden = input.type === "password";
  input.type = isHidden ? "text" : "password";

  // Atualizar ícone se o botão foi passado
  const wrapper = input.closest(".input-wrapper");
  const toggle = wrapper?.querySelector(".toggle-password i");
  if (toggle) {
    toggle.className = isHidden ? "fas fa-eye" : "fas fa-eye-slash";
  }
}

/* =================================================
   LOADING STATE
================================================= */
function setLoading(btn, state, text) {
  loading = state;
  btn.disabled = state;
  btn.classList.toggle("loading", state);
  const span = btn.querySelector(".button-text");
  if (span) span.textContent = text;
}

function resetLoading(btn) {
  setLoading(btn, false, btn.dataset.text || "ENTRAR");
}

/* =================================================
   ALERTAS TOAST (topo direito)
================================================= */
function showAlert(msg, tipo = "info") {
  // Tenta usar o sistema do firebaseAuth se existir, senão cria próprio
  if (window.firebaseAuth?.mostrarAlerta) {
    window.firebaseAuth.mostrarAlerta(msg, tipo);
    return;
  }

  const container = $("alertContainer") || criarAlertContainer();

  const icons = {
    success: "fa-check-circle",
    error: "fa-times-circle",
    warning: "fa-exclamation-triangle",
    info: "fa-info-circle",
  };

  const alert = document.createElement("div");
  alert.className = `alert ${tipo}`;
  alert.innerHTML = `
    <i class="fas ${icons[tipo] || icons.info} alert-icon"></i>
    <span class="alert-message">${msg}</span>
  `;

  container.appendChild(alert);
  setTimeout(() => alert.remove(), 4000);
}

function criarAlertContainer() {
  const div = document.createElement("div");
  div.id = "alertContainer";
  div.className = "alert-container";
  document.body.appendChild(div);
  return div;
}

/* =================================================
   TRADUÇÃO DE ERROS FIREBASE
================================================= */
function traduzirErroFirebase(msg = "") {
  const erros = {
    "auth/user-not-found": "Usuário não encontrado.",
    "auth/wrong-password": "Senha incorreta.",
    "auth/invalid-email": "E-mail inválido.",
    "auth/email-already-in-use": "Este e-mail já está cadastrado.",
    "auth/weak-password": "Senha muito fraca. Use ao menos 6 caracteres.",
    "auth/too-many-requests": "Muitas tentativas. Aguarde um momento.",
    "auth/network-request-failed": "Sem conexão. Verifique sua internet.",
    "auth/invalid-credential": "E-mail ou senha incorretos.",
    "auth/user-disabled": "Esta conta foi desativada.",
  };

  for (const [code, texto] of Object.entries(erros)) {
    if (msg.includes(code)) return texto;
  }

  return msg || "Ocorreu um erro. Tente novamente.";
}

/* =================================================
   VALIDAÇÕES
================================================= */
function validarEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
