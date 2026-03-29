// ── GHOSTWEAR CORE JS ──────────────────────────────────────
// Replace YOUR_RENDER_BACKEND_URL with your actual Render backend URL
// Example: https://ghostwear-backend.onrender.com
const API_URL = "https://ghostwear-backend-2.onrender.com";

// ── CURSOR ───────────────────────────────────────────────
const cursor = document.getElementById('cursor');
const ring = document.getElementById('cursorRing');
if (cursor && ring) {
  let mx = 0, my = 0, rx = 0, ry = 0;
  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cursor.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`;
  });
  (function animRing() {
    rx += (mx - rx) * 0.12; ry += (my - ry) * 0.12;
    ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
    requestAnimationFrame(animRing);
  })();
  document.querySelectorAll('a,button,.btn,.product-card,.week-card,.collection-card,.size-opt,.colour-opt').forEach(el => {
    el.addEventListener('mouseenter', () => {
      ring.style.width = '50px'; ring.style.height = '50px';
      ring.style.borderColor = 'rgba(242,240,236,0.6)';
    });
    el.addEventListener('mouseleave', () => {
      ring.style.width = '32px'; ring.style.height = '32px';
      ring.style.borderColor = 'rgba(242,240,236,0.35)';
    });
  });
}

// NAV SCROLL
const nav = document.querySelector('nav');
if (nav) {
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  });
}

// CART SYSTEM
const GWCart = {
  get() { try { return JSON.parse(localStorage.getItem('gw_cart') || '[]'); } catch { return []; } },
  save(cart) { localStorage.setItem('gw_cart', JSON.stringify(cart)); this.updateUI(); },
  add(product) {
    const cart = this.get();
    const key = `${product.id}-${product.size}-${product.colour}`;
    const existing = cart.find(i => i.key === key);
    if (existing) { existing.qty += 1; }
    else { cart.push({ ...product, key, qty: 1 }); }
    this.save(cart);
    showToast(`${product.name} added to cart`);
  },
  remove(key) {
    const cart = this.get().filter(i => i.key !== key);
    this.save(cart);
  },
  updateQty(key, qty) {
    const cart = this.get();
    const item = cart.find(i => i.key === key);
    if (item) { item.qty = Math.max(1, qty); this.save(cart); }
  },
  total() { return this.get().reduce((s, i) => s + (i.price * i.qty), 0); },
  count() { return this.get().reduce((s, i) => s + i.qty, 0); },
  clear() { localStorage.removeItem('gw_cart'); this.updateUI(); },
  updateUI() {
    const count = this.count();
    document.querySelectorAll('.cart-count').forEach(el => {
      el.textContent = count;
      el.style.display = count > 0 ? 'flex' : 'none';
    });
  }
};
GWCart.updateUI();

// ── AUTH SYSTEM — fully connected to backend ──────────────
const GWAuth = {
  getUser() {
    try { return JSON.parse(localStorage.getItem('gw_user') || 'null'); } catch { return null; }
  },
  getToken() {
    return localStorage.getItem('gw_token') || null;
  },
  async login(email, password) {
    const res = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Login failed.');
    localStorage.setItem('gw_token', data.token);
    localStorage.setItem('gw_user', JSON.stringify(data.user));
    this.updateUI();
    return data.user;
  },
  async register(firstName, lastName, email, password) {
    const res = await fetch(`${API_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ firstName, lastName, email, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Registration failed.');
    localStorage.setItem('gw_token', data.token);
    localStorage.setItem('gw_user', JSON.stringify(data.user));
    this.updateUI();
    return data.user;
  },
  logout() {
    localStorage.removeItem('gw_user');
    localStorage.removeItem('gw_token');
    this.updateUI();
    window.location.href = '../pages/account.html';
  },
  isAdmin() {
    const u = this.getUser();
    return u && u.role === 'admin';
  },
  authHeader() {
    const token = this.getToken();
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  },
  updateUI() {
    const user = this.getUser();
    document.querySelectorAll('.auth-link').forEach(el => el.style.display = user ? 'none' : 'block');
    document.querySelectorAll('.user-link').forEach(el => el.style.display = user ? 'block' : 'none');
    document.querySelectorAll('.admin-link').forEach(el => el.style.display = (user && user.role === 'admin') ? 'block' : 'none');
  }
};
GWAuth.updateUI();

// ── API HELPER ───────────────────────────────────────────
const GWAPI = {
  async get(path) {
    const res = await fetch(`${API_URL}${path}`, {
      headers: { 'Content-Type': 'application/json', ...GWAuth.authHeader() }
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed.');
    return data;
  },
  async post(path, body) {
    const res = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...GWAuth.authHeader() },
      body: JSON.stringify(body)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed.');
    return data;
  },
  async put(path, body) {
    const res = await fetch(`${API_URL}${path}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...GWAuth.authHeader() },
      body: JSON.stringify(body)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed.');
    return data;
  }
};

// TOAST
function showToast(msg, duration = 3000) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), duration);
}

// ── PRODUCTS DATA ────────────────────────────────────────
// Fallback if API is unavailable — live data fetched from /api/products
const GWProducts = [
  { id: 'vol1-01', name: 'I Owe Myself More', collection: 'Vol. 1', price: 15000, colours: ['Void','Fog'], sizes: ['XS','S','M','L','XL','2XL'], phrase: 'I OWE\nMYSELF MORE', slug: 'i-owe-myself-more' },
  { id: 'vol1-02', name: 'Inferior To None.', collection: 'Vol. 1', price: 15000, colours: ['Void','Fog'], sizes: ['XS','S','M','L','XL','2XL'], phrase: 'INFERIOR\nTO NONE.', slug: 'inferior-to-none' },
  { id: 'vol1-03', name: 'Unseen. Unforgettable.', collection: 'Vol. 1', price: 15000, colours: ['Void','Fog'], sizes: ['XS','S','M','L','XL','2XL'], phrase: 'UNSEEN.\nUNFORGETTABLE.', slug: 'unseen-unforgettable' },
  { id: 'vol2-01', name: 'Quiet Is Not Weak.', collection: 'Vol. 2', price: 15000, colours: ['Void','Fog'], sizes: ['XS','S','M','L','XL','2XL'], phrase: 'QUIET IS\nNOT WEAK.', slug: 'quiet-is-not-weak' },
  { id: 'vol2-02', name: 'Nobody Saw It Coming.', collection: 'Vol. 2', price: 15000, colours: ['Void','Fog'], sizes: ['XS','S','M','L','XL','2XL'], phrase: 'NOBODY\nSAW IT\nCOMING.', slug: 'nobody-saw-it-coming' },
  { id: 'vol2-03', name: 'They Watched. I Moved.', collection: 'Vol. 2', price: 15000, colours: ['Void','Fog'], sizes: ['XS','S','M','L','XL','2XL'], phrase: 'THEY WATCHED.\nI MOVED.', slug: 'they-watched-i-moved' },
  { id: 'vol2-04', name: 'I Was Always Here.', collection: 'Vol. 2', price: 15000, colours: ['Void','Fog'], sizes: ['XS','S','M','L','XL','2XL'], phrase: 'I WAS\nALWAYS\nHERE.', slug: 'i-was-always-here' },
  { id: 'vol2-05', name: 'My Silence Has a Name.', collection: 'Vol. 2', price: 15000, colours: ['Void','Fog'], sizes: ['XS','S','M','L','XL','2XL'], phrase: 'MY SILENCE\nHAS A\nNAME.', slug: 'my-silence-has-a-name' },
  { id: 'vol2-06', name: 'Still Waters.', collection: 'Vol. 2', price: 15000, colours: ['Void','Fog'], sizes: ['XS','S','M','L','XL','2XL'], phrase: 'STILL\nWATERS.', slug: 'still-waters' },
  { id: 'week-mon-i', name: 'Monday — Introvert', collection: 'The Week', price: 18000, colours: ['Void','Fog'], sizes: ['XS','S','M','L','XL','2XL'], phrase: 'MONDAY.\nTHE WORLD IS LOUD TODAY.\nI AM NOT.', slug: 'monday-introvert' },
  { id: 'week-mon-g', name: 'Monday — General', collection: 'The Week', price: 18000, colours: ['Void','Fog'], sizes: ['XS','S','M','L','XL','2XL'], phrase: "MONDAY.\nIT DOESN'T OWE YOU ANYTHING.\nNEITHER DO YOU.", slug: 'monday-general' },
];

// ── FETCH PRODUCTS FROM API ───────────────────────────────
// Tries live backend first, falls back to local array
async function fetchProducts(collection) {
  try {
    const path = collection && collection !== 'all'
      ? `/api/products?collection=${encodeURIComponent(collection)}`
      : '/api/products';
    const products = await GWAPI.get(path);
    return products.length > 0 ? products : GWProducts;
  } catch {
    return collection && collection !== 'all'
      ? GWProducts.filter(p => p.collection === collection)
      : GWProducts;
  }
}
