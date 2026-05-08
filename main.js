

const CARS = [
  { id:1, title:'Bentley Continental GT', type:'Coupe', year:2024, price:248000, engine:'6.0L W12', power:'659 hp', img: 'https://i.pinimg.com/736x/96/9b/49/969b4907a847d20cb3508d1daa18ff87.jpg' },
  { id:2, title:'Rolls-Royce Ghost', type:'Sedan', year:2024, price:332000, engine:'6.75L V12', power:'563 hp', img: 'https://i1-c.pinimg.com/1200x/0b/7a/b3/0b7ab34bae90132dd06db0d78de62818.jpg' },
  { id:3, title:'Lamborghini Urus', type:'SUV', year:2024, price:229000, engine:'4.0L V8 Twin', power:'641 hp', img: 'https://i.pinimg.com/736x/9c/e5/c4/9ce5c4b1c7ac10a1bd17826825217b1e.jpg' },
  { id:4, title:'Ferrari Roma', type:'Coupe', year:2023, price:218000, engine:'3.9L V8', power:'611 hp', img: 'https://i1-c.pinimg.com/736x/71/af/d8/71afd892935f2144f54385b950bb1963.jpg' },
  { id:5, title:'Mercedes S-Class', type:'Sedan', year:2024, price:112000, engine:'3.0L I6', power:'429 hp', img: 'https://i1-c.pinimg.com/1200x/5c/a2/b2/5ca2b28f2d2b71e306c0be60ec7914f7.jpg' },
  { id:6, title:'Porsche 911 Turbo', type:'Coupe', year:2024, price:207000, engine:'3.8L Flat-6', power:'572 hp', img: 'https://i.pinimg.com/736x/06/a4/be/06a4be143e3bcd532ad68ef7d9312711.jpg' },
  { id:7, title:'McLaren Artura', type:'Supercar', year:2023, price:225000, engine:'3.0L V6 Hybrid', power:'671 hp', img: 'https://i1-c.pinimg.com/1200x/f0/1a/35/f01a353b53cb99e61cdcf14827931fca.jpg' },
  { id:8, title:'Tesla Model S Plaid', type:'Electric', year:2024, price:129000, engine:'Tri-Motor EV', power:'1020 hp', img: 'https://i1-c.pinimg.com/736x/fd/81/5a/fd815a4b18dd8f0b56b36575cb6913c5.jpg' },
  { id:9, title:'Range Rover SV', type:'SUV', year:2024, price:189000, engine:'4.4L V8', power:'523 hp', img: 'https://i1-c.pinimg.com/736x/d3/70/a5/d370a5e995ee95e78da3bff283716f46.jpg' },
  { id:10, title:'Aston Martin DBX', type:'SUV', year:2023, price:195000, engine:'4.0L V8', power:'542 hp', img: 'https://i.pinimg.com/736x/a2/47/ac/a247acc7b805c47baed89cb549aea6a8.jpg' },
  { id:11, title:'Ferrari Portofino', type:'Convertible', year:2024, price:215000, engine:'3.9L V8', power:'612 hp', img: 'https://i1-c.pinimg.com/736x/64/dd/2b/64dd2b2bdd550afdd2652a1f19ed676e.jpg' },
  { id:12, title:'Ford F-150 Raptor R', type:'Pickup', year:2024, price:109000, engine:'5.2L V8', power:'700 hp', img: 'https://i1-c.pinimg.com/736x/ef/2c/e9/ef2ce948ac82ddd349ede0adff429f38.jpg' },
];

// ═══════════ STATE ═══════════
let currentUser = null;
let accounts = {};  // in-memory user store (no localStorage)
let favourites = new Set();
let cart = [];
let currentFilter = 'all';
let searchQuery = '';

// ═══════════ RENDER CARS ═══════════
function getFilteredCars(carsArr) {
  return carsArr.filter(c => {
    const matchCat = currentFilter === 'all' || c.type === currentFilter;
    const matchSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });
}

function renderCars() {
  const grid = document.getElementById('carsGrid');
  const filtered = getFilteredCars(CARS);
  document.getElementById('resultsCount').textContent =
    filtered.length === CARS.length
      ? 'Showing all vehicles'
      : `Showing ${filtered.length} of ${CARS.length} vehicles`;

  grid.innerHTML = filtered.length === 0
    ? emptyState('No vehicles match your search', 'Try a different model name or category.')
    : filtered.map((c,i) => carCardHTML(c, i * 0.05)).join('');

  updateCounts();
}

function renderFavourites(filter='all') {
  const grid = document.getElementById('favGrid');
  const favCars = CARS.filter(c => favourites.has(c.id));
  const filtered = filter === 'all' ? favCars : favCars.filter(c => c.type === filter);

  grid.innerHTML = filtered.length === 0
    ? emptyState('No saved vehicles', 'Browse our collection and click the heart icon to save your favourites.')
    : filtered.map((c,i) => carCardHTML(c, i * 0.05)).join('');
}

function emptyState(title, sub) {
  return `<div class="empty-state" style="grid-column:1/-1">
    <svg width="48" height="48" fill="none" stroke="currentColor" stroke-width="1" viewBox="0 0 24 24">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
    </svg>
    <h3>${title}</h3>
    <p>${sub}</p>
  </div>`;
}

function carCardHTML(c, delay=0) {
  const isFav = favourites.has(c.id);
  const inCart = cart.some(x => x.id === c.id);
  const priceStr = '$' + c.price.toLocaleString();
  return `
  <div class="car-card" style="animation-delay:${delay}s">
    <div class="car-img-wrap">
      <img src="${c.img}" alt="${c.title}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1485291571150-772bcfc10da5?w=600&q=80'">
      <span class="car-type-badge">${c.type}</span>
      <button class="fav-btn ${isFav?'active':''}" onclick="toggleFav(${c.id})" title="${isFav?'Remove from favourites':'Add to favourites'}">
        <svg width="15" height="15" fill="${isFav?'#e8475f':'none'}" stroke="${isFav?'#e8475f':'currentColor'}" stroke-width="2" viewBox="0 0 24 24">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
        </svg>
      </button>
    </div>
    <div class="car-body">
      <div class="car-title">${c.title}</div>
      <div class="car-meta">
        <span class="car-year">${c.year}</span>
        <span class="car-price">${priceStr}</span>
      </div>
      <div class="car-specs">
        <div class="spec"><strong>${c.engine}</strong>Engine</div>
        <div class="spec"><strong>${c.power}</strong>Power</div>
      </div>
      <div class="card-actions">
        <button class="btn-cart ${inCart?'added':''}" onclick="toggleCart(${c.id})">
          <svg width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
          </svg>
          ${inCart ? 'In Cart' : 'Add to Cart'}
        </button>
      </div>
    </div>
  </div>`;
}

// ═══════════ FILTERS ═══════════
function filterCars(cat, btn) {
  currentFilter = cat;
  document.querySelectorAll('#homePage .sidebar .cat-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderCars();
}

function filterFavCars(cat, btn) {
  document.querySelectorAll('#favouritesPage .sidebar .cat-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderFavourites(cat);
}

function updateCounts() {
  const cats = ['Sedan','SUV','Coupe','Convertible','Supercar','Electric','Pickup'];
  document.getElementById('cnt-all').textContent = CARS.length;
  cats.forEach(cat => {
    const el = document.getElementById('cnt-' + cat);
    if(el) el.textContent = CARS.filter(c => c.type === cat).length;
  });
}

// ═══════════ FAVOURITES ═══════════
function toggleFav(id) {
  if(favourites.has(id)) favourites.delete(id);
  else { favourites.add(id); showToast('Added to favourites ♥'); }
  updateBadges();
  renderCars();
  renderFavourites();
}

// ═══════════ CART ═══════════
function toggleCart(id) {
  const car = CARS.find(c => c.id === id);
  const idx = cart.findIndex(c => c.id === id);
  if(idx > -1) {
    cart.splice(idx, 1);
    showToast('Removed from cart');
  } else {
    cart.push(car);
    showToast('Added to cart ✦');
  }
  updateBadges();
  renderCars();
  renderFavourites();
}

function updateBadges() {
  const favBadge = document.getElementById('favBadge');
  const cartBadge = document.getElementById('cartBadge');
  favBadge.textContent = favourites.size;
  favBadge.classList.toggle('visible', favourites.size > 0);
  cartBadge.textContent = cart.length;
  cartBadge.classList.toggle('visible', cart.length > 0);
}

function openCartModal() {
  const overlay = document.getElementById('cartModal');
  const itemsEl = document.getElementById('cartItems');
  const totalEl = document.getElementById('cartTotal');

  if(cart.length === 0) {
    itemsEl.innerHTML = '<div class="empty-state" style="padding:40px 0"><p style="color:var(--text-muted)">Your cart is empty.</p></div>';
    totalEl.textContent = '$0';
  } else {
    itemsEl.innerHTML = cart.map(c => `
      <div class="cart-item">
        <img src="${c.img}" alt="${c.title}" onerror="this.src='https://images.unsplash.com/photo-1485291571150-772bcfc10da5?w=200&q=80'">
        <div class="cart-item-info">
          <div class="cart-item-title">${c.title}</div>
          <div class="cart-item-price">$${c.price.toLocaleString()}</div>
        </div>
        <button class="cart-remove" onclick="removeFromCart(${c.id})">×</button>
      </div>`).join('');
    const total = cart.reduce((s,c) => s + c.price, 0);
    totalEl.textContent = '$' + total.toLocaleString();
  }
  overlay.classList.add('open');
}

function removeFromCart(id) {
  cart = cart.filter(c => c.id !== id);
  updateBadges();
  openCartModal();
  renderCars();
  renderFavourites();
}

function closeCartModal() {
  document.getElementById('cartModal').classList.remove('open');
}

// ═══════════ AUTH ═══════════
function openModal() {
  document.getElementById('authModal').classList.add('open');
  clearErrors();
}

function closeModal() {
  document.getElementById('authModal').classList.remove('open');
  clearErrors();
}

function switchTab(tab) {
  document.getElementById('loginTab').classList.toggle('active', tab==='login');
  document.getElementById('signupTab').classList.toggle('active', tab==='signup');
  document.getElementById('loginPanel').classList.toggle('active', tab==='login');
  document.getElementById('signupPanel').classList.toggle('active', tab==='signup');
  clearErrors();
}

function clearErrors() {
  document.getElementById('loginError').style.display = 'none';
  document.getElementById('signupError').style.display = 'none';
}

function showError(id, msg) {
  const el = document.getElementById(id);
  el.textContent = msg;
  el.style.display = 'block';
}

function doLogin() {
  const email = document.getElementById('loginEmail').value.trim();
  const pass  = document.getElementById('loginPassword').value;
  if(!email || !pass) return showError('loginError','Please fill in all fields.');
  if(!accounts[email]) return showError('loginError','No account found. Please sign up.');
  if(accounts[email].password !== pass) return showError('loginError','Incorrect password.');
  setUser(accounts[email].name);
  closeModal();
  showToast('Welcome back, ' + accounts[email].name + '!');
}

function doSignup() {
  const first = document.getElementById('signupFirst').value.trim();
  const last  = document.getElementById('signupLast').value.trim();
  const email = document.getElementById('signupEmail').value.trim();
  const pass  = document.getElementById('signupPassword').value;
  if(!first || !last || !email || !pass) return showError('signupError','Please fill in all fields.');
  if(pass.length < 6) return showError('signupError','Password must be at least 6 characters.');
  if(accounts[email]) return showError('signupError','An account with this email already exists.');
  accounts[email] = { name: first + ' ' + last, password: pass };
  setUser(first + ' ' + last);
  closeModal();
  showToast('Welcome to Heritage Luxury, ' + first + '!');
}

function setUser(name) {
  currentUser = name;
  document.getElementById('usernameDisplay').textContent = name;
  document.getElementById('usernameDisplay').style.display = 'inline';
  document.getElementById('loginBtn').style.display = 'none';
  document.getElementById('logoutBtn').style.display = 'inline-flex';
}

function logout() {
  currentUser = null;
  document.getElementById('usernameDisplay').style.display = 'none';
  document.getElementById('loginBtn').style.display = 'inline-flex';
  document.getElementById('logoutBtn').style.display = 'none';
  showToast('You have been signed out.');
}

// ═══════════ PAGES ═══════════
function showPage(page) {
  document.getElementById('homePage').classList.toggle('active', page==='home');
  document.getElementById('favouritesPage').classList.toggle('active', page==='favourites');
  if(page==='favourites') renderFavourites();
  window.scrollTo(0,0);
}

function scrollToContent() {
  document.getElementById('mainLayout').scrollIntoView({ behavior:'smooth' });
}

// ═══════════ SEARCH ═══════════
document.getElementById('searchInput').addEventListener('input', e => {
  searchQuery = e.target.value;
  renderCars();
});

// ═══════════ TOAST ═══════════
let toastTimer;
function showToast(msg) {
  clearTimeout(toastTimer);
  document.getElementById('toastMsg').textContent = msg;
  document.getElementById('toast').classList.add('show');
  toastTimer = setTimeout(() => document.getElementById('toast').classList.remove('show'), 2800);
}

// ═══════════ CLOSE MODALS ON OVERLAY CLICK ═══════════
document.getElementById('authModal').addEventListener('click', e => {
  if(e.target === document.getElementById('authModal')) closeModal();
});
document.getElementById('cartModal').addEventListener('click', e => {
  if(e.target === document.getElementById('cartModal')) closeCartModal();
});

// ESC key
document.addEventListener('keydown', e => {
  if(e.key === 'Escape') { closeModal(); closeCartModal(); }
});

// ═══════════ INIT ═══════════
renderCars();