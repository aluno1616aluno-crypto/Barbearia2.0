// ========== SISTEMA DE AUTENTICAÇÃO ==========
let currentUser = null;

// Carregar usuários do localStorage
function loadUsers() {
  const users = localStorage.getItem('users');
  return users ? JSON.parse(users) : [];
}

// Salvar usuários no localStorage
function saveUsers(users) {
  localStorage.setItem('users', JSON.stringify(users));
}

// Verificar se usuário está logado
function checkAuth() {
  const savedUser = localStorage.getItem('currentUser');
  if (savedUser) {
    currentUser = JSON.parse(savedUser);
    updateUIForLoggedUser();
  }
}

// Atualizar UI para usuário logado
function updateUIForLoggedUser() {
  const authButtons = document.getElementById('authButtons');
  const userArea = document.getElementById('userArea');
  const userNameDisplay = document.getElementById('userNameDisplay');
  
  if (authButtons && userArea && currentUser) {
    authButtons.style.display = 'none';
    userArea.style.display = 'flex';
    if (userNameDisplay) {
      userNameDisplay.textContent = currentUser.nome.split(' ')[0];
    }
  }
}

// Atualizar UI para usuário deslogado
function updateUIForLoggedOutUser() {
  const authButtons = document.getElementById('authButtons');
  const userArea = document.getElementById('userArea');
  
  if (authButtons && userArea) {
    authButtons.style.display = 'flex';
    userArea.style.display = 'none';
  }
  currentUser = null;
  localStorage.removeItem('currentUser');
}

// Função de Login
function login(email, password) {
  const users = loadUsers();
  const user = users.find(u => u.email === email && u.password === password);
  
  if (user) {
    currentUser = user;
    localStorage.setItem('currentUser', JSON.stringify(user));
    updateUIForLoggedUser();
    showToast(`Bem-vindo de volta, ${user.nome}!`, false);
    closeAllModals();
    return true;
  } else {
    showToast('Email ou senha incorretos!', true);
    return false;
  }
}

// Função de Cadastro
function register(nome, email, telefone, password, confirmPassword) {
  if (password !== confirmPassword) {
    showToast('As senhas não coincidem!', true);
    return false;
  }
  
  if (password.length < 6) {
    showToast('A senha deve ter no mínimo 6 caracteres!', true);
    return false;
  }
  
  const users = loadUsers();
  if (users.find(u => u.email === email)) {
    showToast('Este email já está cadastrado!', true);
    return false;
  }
  
  const newUser = {
    id: Date.now(),
    nome,
    email,
    telefone,
    password
  };
  
  users.push(newUser);
  saveUsers(users);
  
  // Auto-login após cadastro
  currentUser = newUser;
  localStorage.setItem('currentUser', JSON.stringify(newUser));
  updateUIForLoggedUser();
  showToast('Cadastro realizado com sucesso!', false);
  closeAllModals();
  return true;
}

// Logout
function logout() {
  updateUIForLoggedOutUser();
  showToast('Você saiu da sua conta.', false);
}

// ========== FUNCIONALIDADE DE TEMA ESCURO ==========
function initTheme() {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'dark') {
    document.body.classList.add('dark-theme');
    updateThemeIcons('fas fa-sun');
  } else {
    updateThemeIcons('fas fa-moon');
  }
  
  function toggleTheme() {
    document.body.classList.toggle('dark-theme');
    const isDark = document.body.classList.contains('dark-theme');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    updateThemeIcons(isDark ? 'fas fa-sun' : 'fas fa-moon');
  }
  
  document.querySelectorAll('#themeToggleBtn, .theme-toggle-btn-header').forEach(btn => {
    btn.addEventListener('click', toggleTheme);
  });
}

function updateThemeIcons(iconClass) {
  document.querySelectorAll('#themeToggleBtn, .theme-toggle-btn-header').forEach(btn => {
    const icon = btn.querySelector('i');
    if (icon) icon.className = iconClass;
  });
}

// ========== MODAIS ==========
function initModals() {
  const loginModal = document.getElementById('loginModal');
  const registerModal = document.getElementById('registerModal');
  const loginBtn = document.getElementById('loginModalBtn');
  const registerBtn = document.getElementById('registerModalBtn');
  const closeLogin = document.getElementById('closeLoginModal');
  const closeRegister = document.getElementById('closeRegisterModal');
  const switchToRegister = document.getElementById('switchToRegister');
  const switchToLogin = document.getElementById('switchToLogin');
  
  function openModal(modal) {
    if (modal) modal.classList.add('show');
  }
  
  function closeModal(modal) {
    if (modal) modal.classList.remove('show');
  }
  
  if (loginBtn) loginBtn.addEventListener('click', () => openModal(loginModal));
  if (registerBtn) registerBtn.addEventListener('click', () => openModal(registerModal));
  if (closeLogin) closeLogin.addEventListener('click', () => closeModal(loginModal));
  if (closeRegister) closeRegister.addEventListener('click', () => closeModal(registerModal));
  
  if (switchToRegister) {
    switchToRegister.addEventListener('click', (e) => {
      e.preventDefault();
      closeModal(loginModal);
      openModal(registerModal);
    });
  }
  
  if (switchToLogin) {
    switchToLogin.addEventListener('click', (e) => {
      e.preventDefault();
      closeModal(registerModal);
      openModal(loginModal);
    });
  }
  
  window.addEventListener('click', (e) => {
    if (e.target === loginModal) closeModal(loginModal);
    if (e.target === registerModal) closeModal(registerModal);
  });
}

function closeAllModals() {
  document.querySelectorAll('.modal').forEach(modal => {
    modal.classList.remove('show');
  });
}

// ========== FORMULÁRIOS ==========
function initForms() {
  // Formulário de Login
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value;
      const password = document.getElementById('loginPassword').value;
      login(email, password);
      loginForm.reset();
    });
  }
  
  // Formulário de Cadastro
  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nome = document.getElementById('regNome').value;
      const email = document.getElementById('regEmail').value;
      const telefone = document.getElementById('regTelefone').value;
      const password = document.getElementById('regPassword').value;
      const confirmPassword = document.getElementById('regConfirmPassword').value;
      
      register(nome, email, telefone, password, confirmPassword);
      registerForm.reset();
    });
  }
  
  // Logout
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', logout);
  }
}

// ========== MÁSCARA DE TELEFONE ==========
function applyPhoneMask(value) {
  let digits = value.replace(/\D/g, '');
  if (digits.length === 0) return '';
  if (digits.length > 11) digits = digits.slice(0, 11);
  
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
}

function initPhoneMask() {
  const telefoneInputs = document.querySelectorAll('#regTelefone, #telefone');
  telefoneInputs.forEach(input => {
    if (input) {
      input.addEventListener('input', (e) => {
        e.target.value = applyPhoneMask(e.target.value);
      });
    }
  });
}

// ========== PREENCHER AGENDAMENTO COM PERFIL ==========
function fillBookingWithProfile() {
  if (currentUser) {
    const nomeInput = document.getElementById('nome');
    const emailInput = document.getElementById('email');
    const telefoneInput = document.getElementById('telefone');
    
    if (nomeInput && !nomeInput.value) nomeInput.value = currentUser.nome;
    if (emailInput && !emailInput.value) emailInput.value = currentUser.email;
    if (telefoneInput && !telefoneInput.value) telefoneInput.value = currentUser.telefone;
  }
}

// ========== FORMULÁRIO DE AGENDAMENTO ==========
function initBookingForm() {
  const form = document.getElementById('bookingForm');
  if (!form) return;
  
  const nomeInput = document.getElementById('nome');
  const emailInput = document.getElementById('email');
  const telefoneInput = document.getElementById('telefone');
  const servicoSelect = document.getElementById('servico');
  const dataInput = document.getElementById('data');
  const horaSelect = document.getElementById('hora');
  
  // Preencher com dados do perfil se logado
  if (currentUser) {
    if (nomeInput && !nomeInput.value) nomeInput.value = currentUser.nome;
    if (emailInput && !emailInput.value) emailInput.value = currentUser.email;
    if (telefoneInput && !telefoneInput.value) telefoneInput.value = currentUser.telefone;
  }
  
  // Data mínima
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  if (dataInput) dataInput.setAttribute('min', `${yyyy}-${mm}-${dd}`);
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    if (!currentUser) {
      showToast('Faça login ou cadastre-se para agendar!', true);
      document.getElementById('loginModal')?.classList.add('show');
      return;
    }
    
    const nome = nomeInput?.value.trim();
    const email = emailInput?.value.trim();
    const telefone = telefoneInput?.value.trim();
    const servico = servicoSelect?.value;
    const data = dataInput?.value;
    const hora = horaSelect?.value;
    
    if (!nome || !email || !telefone || !servico || !data || !hora) {
      showToast('Preencha todos os campos!', true);
      return;
    }
    
    const dataFormatada = data.split('-').reverse().join('/');
    showToast(`✓ Agendado! ${servico} para ${dataFormatada} às ${hora}`, false);
    
    // Salvar agendamento no localStorage
    const agendamentos = JSON.parse(localStorage.getItem('agendamentos') || '[]');
    agendamentos.push({
      userId: currentUser.id,
      nome,
      email,
      telefone,
      servico,
      data,
      hora,
      dataAgendamento: new Date().toISOString()
    });
    localStorage.setItem('agendamentos', JSON.stringify(agendamentos));
    
    form.reset();
  });
}

// ========== TOAST ==========
function showToast(message, isError = false) {
  const toast = document.getElementById('toastMsg');
  const toastText = document.getElementById('toastText');
  if (!toast) return;
  
  toastText.innerText = message;
  toast.classList.add('show');
  
  const iconElem = toast.querySelector('i');
  if (isError) {
    iconElem.className = 'fas fa-exclamation-triangle';
    toast.style.borderLeftColor = '#d97706';
  } else {
    iconElem.className = 'fas fa-check-circle';
    toast.style.borderLeftColor = '#c6a15b';
  }
  
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3500);
}

// ========== SCROLL SUAVE ==========
function initSmoothScroll() {
  const scrollBtn = document.getElementById('scrollBtn');
  if (scrollBtn) {
    scrollBtn.addEventListener('click', () => {
      document.getElementById('servicos')?.scrollIntoView({ behavior: 'smooth' });
    });
  }
}

// ========== VERIFICAR ACESSO AO AGENDAMENTO ==========
function checkBookingAccess() {
  const agendarBtn = document.getElementById('agendarBtn');
  if (agendarBtn) {
    agendarBtn.addEventListener('click', (e) => {
      if (!currentUser) {
        e.preventDefault();
        showToast('Faça login para agendar um horário!', true);
        document.getElementById('loginModal')?.classList.add('show');
      }
    });
  }
}

// ========== INICIALIZAÇÃO ==========
document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  initTheme();
  initModals();
  initForms();
  initPhoneMask();
  fillBookingWithProfile();
  initBookingForm();
  initSmoothScroll();
  checkBookingAccess();
});