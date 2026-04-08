/* ═══════════════════════════
   ShopVibe — Main Script
═══════════════════════════ */

'use strict';

/* ──────────────────────────
   PRODUCT DATA
────────────────────────── */
const allProducts = [
  // Electronics
  { id:1,  name:'Wireless Noise-Cancelling Headphones', category:'electronics', emoji:'🎧', price:2499,  original:5999,  rating:4.5, reviews:2341, badge:'Deal',  bg:'bg-electronics' },
  { id:2,  name:'Smart Watch Pro Series 5',             category:'electronics', emoji:'⌚', price:8999,  original:15999, rating:4.7, reviews:1872, badge:'Hot',   bg:'bg-electronics' },
  { id:3,  name:'Mechanical Gaming Keyboard RGB',       category:'electronics', emoji:'⌨', price:3299,  original:6499,  rating:4.4, reviews:987,  badge:'Deal',  bg:'bg-electronics' },
  { id:4,  name:'4K Ultra HD Webcam',                   category:'electronics', emoji:'📷', price:4599,  original:7999,  rating:4.6, reviews:634,  badge:'New',   bg:'bg-electronics' },
  { id:5,  name:'True Wireless Earbuds Pro',            category:'electronics', emoji:'🎵', price:1799,  original:3999,  rating:4.3, reviews:3210, badge:'Deal',  bg:'bg-electronics' },
  { id:6,  name:'Portable Bluetooth Speaker 360°',     category:'electronics', emoji:'🔊', price:2199,  original:4499,  rating:4.5, reviews:1543, badge:null,    bg:'bg-electronics' },

  // Fashion
  { id:7,  name:'Premium Linen Summer Dress',           category:'fashion',     emoji:'👗', price:1299,  original:2999,  rating:4.6, reviews:876,  badge:'New',   bg:'bg-fashion' },
  { id:8,  name:'Classic Leather Sneakers White',       category:'fashion',     emoji:'👟', price:3499,  original:6999,  rating:4.8, reviews:2134, badge:'Hot',   bg:'bg-fashion' },
  { id:9,  name:'Oversized Graphic Hoodie',             category:'fashion',     emoji:'🧥', price:1099,  original:1999,  rating:4.4, reviews:1243, badge:'Deal',  bg:'bg-fashion' },
  { id:10, name:'Handcrafted Leather Wallet',           category:'fashion',     emoji:'👜', price:799,   original:1499,  rating:4.5, reviews:654,  badge:null,    bg:'bg-fashion' },
  { id:11, name:'Aviator Sunglasses UV400',             category:'fashion',     emoji:'🕶', price:599,   original:1299,  rating:4.3, reviews:432,  badge:'Deal',  bg:'bg-fashion' },
  { id:12, name:'Minimalist Wrist Watch Gold',          category:'fashion',     emoji:'⌚', price:5499,  original:9999,  rating:4.7, reviews:321,  badge:'New',   bg:'bg-fashion' },

  // Home
  { id:13, name:'Ceramic Diffuser & Aroma Set',         category:'home',        emoji:'🕯', price:699,   original:1299,  rating:4.6, reviews:1876, badge:'Deal',  bg:'bg-home' },
  { id:14, name:'Smart LED Floor Lamp Dimmable',        category:'home',        emoji:'💡', price:2899,  original:5499,  rating:4.5, reviews:765,  badge:'New',   bg:'bg-home' },
  { id:15, name:'Premium Cotton Bedsheet Set',          category:'home',        emoji:'🛏', price:1199,  original:2499,  rating:4.4, reviews:2341, badge:'Deal',  bg:'bg-home' },
  { id:16, name:'Copper Bottom Cookware Set 5pcs',      category:'home',        emoji:'🍳', price:3299,  original:5999,  rating:4.7, reviews:987,  badge:'Hot',   bg:'bg-home' },

  // Beauty
  { id:17, name:'Vitamin C Glow Serum 30ml',            category:'beauty',      emoji:'✨', price:799,   original:1599,  rating:4.8, reviews:3456, badge:'Hot',   bg:'bg-beauty' },
  { id:18, name:'Matte Lipstick Collection 6pc',        category:'beauty',      emoji:'💄', price:599,   original:999,   rating:4.5, reviews:2143, badge:'Deal',  bg:'bg-beauty' },
  { id:19, name:'Bamboo Charcoal Face Mask Pack',       category:'beauty',      emoji:'🧴', price:449,   original:899,   rating:4.3, reviews:1234, badge:null,    bg:'bg-beauty' },
  { id:20, name:'Derma Roller 0.5mm + Serum Kit',       category:'beauty',      emoji:'💆', price:999,   original:1999,  rating:4.6, reviews:876,  badge:'New',   bg:'bg-beauty' },
];

// Deals (subset with stock data)
const dealsData = allProducts.slice(0, 8).map(p => ({
  ...p,
  stock: Math.floor(Math.random() * 60) + 20,
  sold: Math.floor(Math.random() * 70) + 15,
}));

// Trending
const trendingData = allProducts.slice(4, 12);

// New arrivals pool
const newArrivalsData = allProducts;

/* ──────────────────────────
   STATE
────────────────────────── */
const state = {
  cart: JSON.parse(localStorage.getItem('sv_cart') || '[]'),
  wishlist: new Set(JSON.parse(localStorage.getItem('sv_wishlist') || '[]')),
  currentSlide: 0,
  slideCount: 3,
  currentFilter: 'all',
};

function saveState() {
  localStorage.setItem('sv_cart', JSON.stringify(state.cart));
  localStorage.setItem('sv_wishlist', JSON.stringify([...state.wishlist]));
}

/* ──────────────────────────
   RENDER HELPERS
────────────────────────── */
function renderStars(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? '½' : '';
  return '★'.repeat(full) + half;
}

function formatPrice(n) {
  return '₹' + n.toLocaleString('en-IN');
}

function discountPct(original, current) {
  return Math.round(((original - current) / original) * 100);
}

function badgeHTML(badge) {
  if (!badge) return '';
  const cls = badge === 'New' ? 'new' : badge === 'Hot' ? 'hot' : '';
  return `<span class="product-badge ${cls}">${badge}</span>`;
}

/* ──────────────────────────
   RENDER PRODUCT CARD
────────────────────────── */
function renderCard(product, showStock = false) {
  const inWishlist = state.wishlist.has(product.id);
  const disc = discountPct(product.original, product.price);
  const stockPct = showStock ? Math.min(((product.sold || 40) / ((product.stock || 60) + (product.sold || 40))) * 100, 95) : 0;

  return `
  <div class="product-card" data-id="${product.id}">
    <div class="product-img ${product.bg}">
      ${badgeHTML(product.badge)}
      <div class="product-actions">
        <button class="product-action-btn ${inWishlist ? 'wishlisted' : ''}"
                onclick="toggleWishlist(${product.id}, this)" title="Wishlist">
          ${inWishlist ? '❤️' : '🤍'}
        </button>
        <button class="product-action-btn" onclick="quickView(${product.id})" title="Quick View">👁</button>
      </div>
    </div>
    <div class="product-info">
      <p class="product-category">${product.category}</p>
      <h4 class="product-name">${product.name}</h4>
      <div class="product-rating">
        <span class="stars">${renderStars(product.rating)}</span>
        <span class="rating-count">(${product.reviews.toLocaleString()})</span>
      </div>
      <div class="product-price">
        <span class="price-current">${formatPrice(product.price)}</span>
        <span class="price-original">${formatPrice(product.original)}</span>
        <span class="price-discount">${disc}% off</span>
      </div>
    </div>
    ${showStock ? `
    <div class="stock-bar">
      <div class="stock-label">
        <span>🔥 ${product.sold || 40} sold</span>
        <span>${product.stock || 60} left</span>
      </div>
      <div class="stock-track">
        <div class="stock-fill" style="width:${stockPct}%"></div>
      </div>
    </div>` : ''}
    <button class="add-to-cart" onclick="addToCart(${product.id})">
      🛒 Add to Cart
    </button>
  </div>`;
}

/* ──────────────────────────
   RENDER GRIDS
────────────────────────── */
function renderDeals() {
  const grid = document.getElementById('dealsGrid');
  if (!grid) return;
  grid.innerHTML = dealsData.map(p => renderCard(p, true)).join('');
}

function renderTrending() {
  const grid = document.getElementById('trendingGrid');
  if (!grid) return;
  grid.innerHTML = trendingData.map(p => renderCard(p)).join('');
}

function renderNewArrivals(filter = 'all') {
  const grid = document.getElementById('newArrivalsGrid');
  if (!grid) return;
  const filtered = filter === 'all'
    ? newArrivalsData
    : newArrivalsData.filter(p => p.category === filter);
  grid.innerHTML = filtered.map(p => renderCard(p)).join('');
}

function filterProducts(filter, btn) {
  state.currentFilter = filter;
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  renderNewArrivals(filter);
}

/* ──────────────────────────
   CART
────────────────────────── */
function addToCart(id) {
  const product = allProducts.find(p => p.id === id);
  if (!product) return;
  const existing = state.cart.find(item => item.id === id);
  if (existing) {
    existing.qty++;
  } else {
    state.cart.push({ ...product, qty: 1 });
  }
  saveState();
  updateCartUI();
  showToast(`${product.emoji} "${product.name.substring(0, 30)}..." added to cart!`);
}

function removeFromCart(id) {
  state.cart = state.cart.filter(item => item.id !== id);
  saveState();
  updateCartUI();
  renderCartItems();
}

function clearCart() {
  state.cart = [];
  saveState();
  updateCartUI();
  renderCartItems();
}

function updateCartUI() {
  const total = state.cart.reduce((acc, i) => acc + i.qty, 0);
  document.getElementById('cartBadge').textContent = total;
  document.getElementById('cartCount').textContent = `(${total})`;
  document.getElementById('cartTotal').textContent =
    formatPrice(state.cart.reduce((acc, i) => acc + i.price * i.qty, 0));
  const footer = document.getElementById('cartFooter');
  if (footer) footer.style.display = state.cart.length ? 'flex' : 'none';
}

function renderCartItems() {
  const el = document.getElementById('cartItems');
  if (!el) return;
  if (state.cart.length === 0) {
    el.innerHTML = `
    <div class="cart-empty">
      <div class="empty-icon">🛒</div>
      <p>Your cart is empty</p>
      <a href="#trending" class="btn btn-primary" onclick="toggleCart()">Start Shopping</a>
    </div>`;
    return;
  }
  el.innerHTML = state.cart.map(item => `
  <div class="cart-item">
    <div class="cart-item-emoji">${item.emoji}</div>
    <div class="cart-item-info">
      <div class="cart-item-name">${item.name}</div>
      <div class="cart-item-price">${formatPrice(item.price)} × ${item.qty}</div>
    </div>
    <button class="cart-item-remove" onclick="removeFromCart(${item.id})" title="Remove">✕</button>
  </div>`).join('');
}

function toggleCart() {
  const sidebar = document.getElementById('cartSidebar');
  const overlay = document.getElementById('cartOverlay');
  const isOpen = sidebar.classList.contains('open');
  if (!isOpen) renderCartItems();
  sidebar.classList.toggle('open');
  overlay.classList.toggle('open');
  document.body.style.overflow = isOpen ? '' : 'hidden';
}

document.getElementById('cartBtn').addEventListener('click', (e) => {
  e.preventDefault();
  toggleCart();
});

/* ──────────────────────────
   WISHLIST
────────────────────────── */
function toggleWishlist(id, btn) {
  if (state.wishlist.has(id)) {
    state.wishlist.delete(id);
    btn.innerHTML = '🤍';
    btn.classList.remove('wishlisted');
    showToast('Removed from wishlist');
  } else {
    state.wishlist.add(id);
    btn.innerHTML = '❤️';
    btn.classList.add('wishlisted');
    const p = allProducts.find(p => p.id === id);
    showToast(`${p.emoji} Added to wishlist!`);
  }
  document.getElementById('wishBadge').textContent = state.wishlist.size;
  saveState();
}

/* ──────────────────────────
   QUICK VIEW
────────────────────────── */
function quickView(id) {
  const p = allProducts.find(p => p.id === id);
  if (!p) return;
  const disc = discountPct(p.original, p.price);
  const modal = document.createElement('div');
  modal.className = 'quick-modal-overlay';
  modal.innerHTML = `
  <div class="quick-modal">
    <button class="close-btn quick-close" onclick="this.closest('.quick-modal-overlay').remove(); document.body.style.overflow='';">✕</button>
    <div class="quick-img ${p.bg}">${p.emoji}</div>
    <div class="quick-info">
      <p class="product-category">${p.category}</p>
      <h2>${p.name}</h2>
      <div class="product-rating" style="margin:8px 0">
        <span class="stars">${renderStars(p.rating)}</span>
        <span class="rating-count">${p.rating} • ${p.reviews.toLocaleString()} reviews</span>
      </div>
      <div class="product-price" style="margin:12px 0; font-size:1.1rem">
        <span class="price-current" style="font-size:1.5rem">${formatPrice(p.price)}</span>
        <span class="price-original">${formatPrice(p.original)}</span>
        <span class="price-discount">${disc}% off</span>
      </div>
      <div style="display:flex; gap:12px; margin-top:20px; flex-wrap:wrap">
        <button class="btn btn-primary" onclick="addToCart(${p.id}); this.closest('.quick-modal-overlay').remove(); document.body.style.overflow='';">
          🛒 Add to Cart
        </button>
        <button class="btn btn-outline" style="border-color:var(--primary); color:var(--primary);"
          onclick="toggleWishlist(${p.id}, this)">
          ${state.wishlist.has(p.id) ? '❤️ Wishlisted' : '🤍 Wishlist'}
        </button>
      </div>
    </div>
  </div>`;
  document.body.appendChild(modal);
  document.body.style.overflow = 'hidden';
  modal.addEventListener('click', (e) => {
    if (e.target === modal) { modal.remove(); document.body.style.overflow = ''; }
  });
}

/* ──────────────────────────
   SLIDER
────────────────────────── */
let slideTimer;

function showSlide(index) {
  const slides = document.querySelectorAll('.slide');
  const dots = document.querySelectorAll('.dot');
  slides.forEach(s => s.classList.remove('active'));
  dots.forEach(d => d.classList.remove('active'));
  slides[index].classList.add('active');
  dots[index].classList.add('active');
  state.currentSlide = index;
}

function changeSlide(dir) {
  clearTimeout(slideTimer);
  let next = (state.currentSlide + dir + state.slideCount) % state.slideCount;
  showSlide(next);
  startSlider();
}

function goToSlide(index) {
  clearTimeout(slideTimer);
  showSlide(index);
  startSlider();
}

function startSlider() {
  slideTimer = setTimeout(() => {
    changeSlide(1);
  }, 4500);
}

/* ──────────────────────────
   COUNTDOWN TIMER
────────────────────────── */
function startCountdown() {
  const endTime = Date.now() + (5 * 3600 + 30 * 60) * 1000;
  function update() {
    const diff = Math.max(0, endTime - Date.now());
    const h = String(Math.floor(diff / 3600000)).padStart(2, '0');
    const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
    const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
    const hEl = document.getElementById('hours');
    const mEl = document.getElementById('mins');
    const sEl = document.getElementById('secs');
    if (hEl) hEl.textContent = h;
    if (mEl) mEl.textContent = m;
    if (sEl) sEl.textContent = s;
    if (diff > 0) setTimeout(update, 1000);
  }
  update();
}

/* ──────────────────────────
   SEARCH
────────────────────────── */
function handleSearch() {
  const q = document.getElementById('searchInput').value.trim().toLowerCase();
  if (!q) return;
  const results = allProducts.filter(p =>
    p.name.toLowerCase().includes(q) ||
    p.category.toLowerCase().includes(q)
  );
  const grid = document.getElementById('newArrivalsGrid');
  if (grid) {
    grid.innerHTML = results.length
      ? results.map(p => renderCard(p)).join('')
      : `<div style="grid-column:1/-1; text-align:center; padding:40px; color:var(--text-3);">
           <div style="font-size:3rem; margin-bottom:12px">🔍</div>
           <p>No results for "<strong>${q}</strong>". Try a different search.</p>
         </div>`;
    document.getElementById('new-arrivals').scrollIntoView({ behavior: 'smooth' });
  }
}

document.getElementById('searchInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') handleSearch();
});

/* ──────────────────────────
   NEWSLETTER
────────────────────────── */
function subscribeNewsletter() {
  const email = document.getElementById('newsletterEmail').value.trim();
  const msg = document.getElementById('newsletterMsg');
  if (!email || !email.includes('@')) {
    msg.textContent = '⚠️ Please enter a valid email address.';
    msg.style.color = 'var(--accent)';
    return;
  }
  msg.textContent = '🎉 You\'re subscribed! Watch your inbox for exclusive deals.';
  msg.style.color = 'var(--success)';
  document.getElementById('newsletterEmail').value = '';
  showToast('🎉 Subscribed successfully!');
}

/* ──────────────────────────
   TOAST
────────────────────────── */
let toastTimer;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
}

/* ──────────────────────────
   HEADER SCROLL
────────────────────────── */
window.addEventListener('scroll', () => {
  const header = document.getElementById('header');
  const btn = document.getElementById('backToTop');
  header.classList.toggle('scrolled', window.scrollY > 50);
  btn.classList.toggle('visible', window.scrollY > 400);
});

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ──────────────────────────
   HAMBURGER
────────────────────────── */
document.getElementById('hamburger').addEventListener('click', function() {
  this.classList.toggle('open');
  document.getElementById('mobileNav').classList.toggle('open');
});

/* ──────────────────────────
   QUICK MODAL STYLES
────────────────────────── */
const modalCSS = document.createElement('style');
modalCSS.textContent = `
.quick-modal-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,0.6);
  z-index: 300; display: flex; align-items: center; justify-content: center;
  padding: 20px; backdrop-filter: blur(8px);
}
.quick-modal {
  background: white; border-radius: 20px; overflow: hidden;
  max-width: 700px; width: 100%; display: flex;
  box-shadow: 0 32px 80px rgba(0,0,0,0.25); position: relative;
  animation: modalIn 0.3s ease;
  max-height: 90vh; overflow-y: auto;
}
@keyframes modalIn {
  from { opacity: 0; transform: scale(0.92) translateY(20px); }
  to   { opacity: 1; transform: scale(1) translateY(0); }
}
.quick-close {
  position: absolute; top: 14px; right: 14px; z-index: 1;
}
.quick-img {
  width: 260px; min-height: 280px; display: flex; align-items: center;
  justify-content: center; font-size: 5rem; flex-shrink: 0;
}
.quick-info { padding: 32px; flex: 1; }
.quick-info h2 { font-size: 1.2rem; font-weight: 700; margin: 8px 0; color: var(--text); }
@media (max-width: 600px) {
  .quick-modal { flex-direction: column; }
  .quick-img { width: 100%; min-height: 160px; }
}
`;
document.head.appendChild(modalCSS);

/* ──────────────────────────
   INTERSECTION OBSERVER
   (animate cards on scroll)
────────────────────────── */
const observerCSS = document.createElement('style');
observerCSS.textContent = `
.product-card, .cat-card, .promo-card, .stat-item {
  opacity: 0;
  transform: translateY(24px);
  transition: opacity 0.5s ease, transform 0.5s ease, box-shadow 0.25s ease, border-color 0.25s ease;
}
.product-card.visible, .cat-card.visible, .promo-card.visible, .stat-item.visible {
  opacity: 1;
  transform: translateY(0);
}
`;
document.head.appendChild(observerCSS);

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), i * 60);
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

function observeCards() {
  document.querySelectorAll('.product-card:not(.visible), .cat-card:not(.visible), .promo-card:not(.visible), .stat-item:not(.visible)').forEach(el => observer.observe(el));
}

/* ──────────────────────────
   INIT
────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  renderDeals();
  renderTrending();
  renderNewArrivals();
  updateCartUI();
  startSlider();
  startCountdown();

  // Update wishlist badge from saved state
  document.getElementById('wishBadge').textContent = state.wishlist.size;

  // Observe after initial render
  setTimeout(observeCards, 100);

  // Re-observe after tab filter renders new cards
  const tabObserver = new MutationObserver(() => {
    setTimeout(observeCards, 50);
  });
  const grids = document.querySelectorAll('.products-grid');
  grids.forEach(g => tabObserver.observe(g, { childList: true }));

  // Stat items visible
  document.querySelectorAll('.stat-item').forEach(el => observer.observe(el));
});
