'use strict';

// ── Data ──────────────────────────────────────────────────────────────────────

const products = [
  // Schläger
  { id: 1, name: 'Pro Staff RF97',     brand: 'Wilson',  price: 249, icon: '🎾', category: 'schlaeger' },
  { id: 2, name: 'Blade 98',           brand: 'Wilson',  price: 219, icon: '🎾', category: 'schlaeger' },
  { id: 3, name: 'Pure Drive',         brand: 'Babolat', price: 229, icon: '🎾', category: 'schlaeger' },
  { id: 4, name: 'Aero Pure',          brand: 'Babolat', price: 199, icon: '🎾', category: 'schlaeger' },
  { id: 5, name: 'Speed MP',           brand: 'Head',    price: 239, icon: '🎾', category: 'schlaeger' },
  { id: 6, name: 'Instinct MP',        brand: 'Head',    price: 189, icon: '🎾', category: 'schlaeger' },
  // Ausrüstung
  { id: 7,  name: 'Tour Team Bag',     brand: 'Wilson',  price:  89, icon: '🎒', category: 'ausruestung' },
  { id: 8,  name: 'Team Line Bag',     brand: 'Babolat', price:  75, icon: '🎒', category: 'ausruestung' },
  { id: 9,  name: 'Championship Balls (4er)', brand: 'Wilson', price: 12, icon: '🟡', category: 'ausruestung' },
  { id: 10, name: 'Team Balls (4er)',   brand: 'Head',    price:  10, icon: '🟡', category: 'ausruestung' },
  { id: 11, name: 'RPM Blast 200m',    brand: 'Babolat', price:  29, icon: '🧵', category: 'ausruestung' },
  { id: 12, name: 'Luxilon Alu Power', brand: 'Wilson',  price:  32, icon: '🧵', category: 'ausruestung' },
  { id: 13, name: 'Pro Overgrip (3er)',  brand: 'Wilson',  price:   8, icon: '🖐️', category: 'ausruestung' },
  { id: 14, name: 'Dampener Set',      brand: 'Head',    price:   6, icon: '🔵', category: 'ausruestung' },
];

let cart = []; // [{ id, name, price, qty }]
let activeCategory = 'alle';
let searchQuery    = '';

// ── DOM refs ──────────────────────────────────────────────────────────────────

const productGrid  = document.getElementById('product-grid');
const cartEl       = document.getElementById('cart');
const cartOverlay  = document.getElementById('cart-overlay');
const cartToggle   = document.getElementById('cart-toggle');
const cartClose    = document.getElementById('cart-close');
const cartBadge    = document.getElementById('cart-badge');
const cartItemsEl  = document.getElementById('cart-items');
const cartTotalEl  = document.getElementById('cart-total');
const cartFooter   = document.getElementById('cart-footer');
const searchInput  = document.getElementById('search-input');
const filterBtns   = document.querySelectorAll('.filter-btn');

// ── Render Products ───────────────────────────────────────────────────────────

function renderProducts() {
  const q = searchQuery.toLowerCase();
  const filtered = products.filter(p => {
    const matchCat = activeCategory === 'alle' || p.category === activeCategory;
    const matchQ   = p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  if (filtered.length === 0) {
    productGrid.innerHTML = `<p class="no-results">Keine Produkte gefunden.</p>`;
    return;
  }

  productGrid.innerHTML = filtered.map(p => `
    <article class="product-card">
      <div class="product-image">
        <span>${p.icon}</span>
        <span class="product-brand-badge">${p.brand}</span>
      </div>
      <div class="product-info">
        <div class="product-name">${p.name}</div>
        <div class="product-brand">${p.brand}</div>
        <div class="product-footer">
          <span class="product-price">€${p.price}</span>
          <button class="add-to-cart-btn" onclick="addToCart(${p.id})">In den Warenkorb</button>
        </div>
      </div>
    </article>
  `).join('');
}

// ── Search & Filter ───────────────────────────────────────────────────────────

searchInput.addEventListener('input', () => {
  searchQuery = searchInput.value;
  renderProducts();
});

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeCategory = btn.dataset.category;
    renderProducts();
  });
});

// ── Cart Logic ────────────────────────────────────────────────────────────────

function addToCart(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;

  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
  }

  updateBadge(true);
  renderCart();
}

function updateQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(i => i.id !== id);
  }

  updateBadge(false);
  renderCart();
}

function removeItem(id) {
  cart = cart.filter(i => i.id !== id);
  updateBadge(false);
  renderCart();
}

function updateBadge(bump) {
  const total = cart.reduce((sum, i) => sum + i.qty, 0);
  cartBadge.textContent = total;

  if (bump) {
    cartBadge.classList.remove('bump');
    // Force reflow to restart animation
    void cartBadge.offsetWidth;
    cartBadge.classList.add('bump');
    setTimeout(() => cartBadge.classList.remove('bump'), 300);
  }
}

// ── Render Cart ───────────────────────────────────────────────────────────────

function renderCart() {
  if (cart.length === 0) {
    cartItemsEl.innerHTML = `
      <div class="cart-empty">
        <span class="empty-icon">🎾</span>
        Your cart is empty.<br>Add some rackets!
      </div>
    `;
    cartFooter.style.display = 'none';
    return;
  }

  cartFooter.style.display = 'block';

  cartItemsEl.innerHTML = cart.map(item => `
    <div class="cart-item">
      <span class="cart-item-icon">🎾</span>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">€${item.price} each</div>
      </div>
      <div class="cart-item-controls">
        <button class="qty-btn" onclick="updateQty(${item.id}, -1)" aria-label="Decrease quantity">−</button>
        <span class="qty-value">${item.qty}</span>
        <button class="qty-btn" onclick="updateQty(${item.id}, 1)" aria-label="Increase quantity">+</button>
        <button class="remove-btn" onclick="removeItem(${item.id})" aria-label="Remove item">✕</button>
      </div>
    </div>
  `).join('');

  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  cartTotalEl.textContent = `€${total}`;
}

// ── Cart Open / Close ─────────────────────────────────────────────────────────

function openCart() {
  cartEl.classList.add('open');
  cartOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  cartEl.classList.remove('open');
  cartOverlay.classList.remove('active');
  document.body.style.overflow = '';
}

cartToggle.addEventListener('click', openCart);
cartClose.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

// Close on Escape key
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeCart();
});

// ── Auth ──────────────────────────────────────────────────────────────────────

const authModalOverlay = document.getElementById('auth-modal-overlay');
const authToggleBtn    = document.getElementById('auth-toggle');
const authModalClose   = document.getElementById('auth-modal-close');
const authNavItem      = document.getElementById('auth-nav-item');
const modalTabs        = document.querySelectorAll('.modal-tab');
const authForms        = document.querySelectorAll('.auth-form');
const loginForm        = document.getElementById('login-form');
const registerForm     = document.getElementById('register-form');
const loginError       = document.getElementById('login-error');
const registerError    = document.getElementById('register-error');

function getUsers() {
  return JSON.parse(localStorage.getItem('ace_users') || '[]');
}

function saveUsers(users) {
  localStorage.setItem('ace_users', JSON.stringify(users));
}

function getSession() {
  return JSON.parse(localStorage.getItem('ace_session') || 'null');
}

function setSession(user) {
  localStorage.setItem('ace_session', JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem('ace_session');
}

function openAuthModal(tab = 'login') {
  switchTab(tab);
  authModalOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeAuthModal() {
  authModalOverlay.classList.remove('active');
  document.body.style.overflow = '';
  loginError.textContent = '';
  registerError.textContent = '';
  loginForm.reset();
  registerForm.reset();
}

function switchTab(name) {
  modalTabs.forEach(t => t.classList.toggle('active', t.dataset.tab === name));
  authForms.forEach(f => f.classList.toggle('active', f.dataset.form === name));
}

function renderAuthNav() {
  const user = getSession();
  if (user) {
    const initials = user.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
    authNavItem.innerHTML = `
      <div class="user-info">
        <div class="user-avatar">${initials}</div>
        <span class="user-name">${user.name}</span>
        <button class="logout-btn" id="logout-btn" aria-label="Logout">✕</button>
      </div>
    `;
    document.getElementById('logout-btn').addEventListener('click', () => {
      clearSession();
      renderAuthNav();
    });
  } else {
    authNavItem.innerHTML = `<button class="auth-btn" id="auth-toggle" aria-label="Login">Login</button>`;
    document.getElementById('auth-toggle').addEventListener('click', () => openAuthModal('login'));
  }
}

// Tab switching
modalTabs.forEach(tab => {
  tab.addEventListener('click', () => switchTab(tab.dataset.tab));
});

// Close modal
authModalClose.addEventListener('click', closeAuthModal);
authModalOverlay.addEventListener('click', e => {
  if (e.target === authModalOverlay) closeAuthModal();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeAuthModal();
});

authToggleBtn.addEventListener('click', () => openAuthModal('login'));

// Login
loginForm.addEventListener('submit', e => {
  e.preventDefault();
  loginError.textContent = '';
  const email    = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const users    = getUsers();
  const user     = users.find(u => u.email === email && u.password === password);
  if (!user) {
    loginError.textContent = 'E-Mail oder Passwort falsch.';
    return;
  }
  setSession({ name: user.name, email: user.email });
  closeAuthModal();
  renderAuthNav();
});

// Register
registerForm.addEventListener('submit', e => {
  e.preventDefault();
  registerError.textContent = '';
  const name     = document.getElementById('reg-name').value.trim();
  const email    = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;

  if (password.length < 6) {
    registerError.textContent = 'Passwort muss mindestens 6 Zeichen lang sein.';
    return;
  }

  const users = getUsers();
  if (users.find(u => u.email === email)) {
    registerError.textContent = 'Diese E-Mail ist bereits registriert.';
    return;
  }

  users.push({ name, email, password });
  saveUsers(users);
  setSession({ name, email });
  closeAuthModal();
  renderAuthNav();
});

// ── Init ──────────────────────────────────────────────────────────────────────

renderProducts();
renderCart();
renderAuthNav();
