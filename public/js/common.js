// ─── NexaBuy Common Utilities ───
const API_BASE = '';
let currentUser = null;

// API helper
async function api(url, options = {}) {
    const token = localStorage.getItem('token');
    const headers = { 'Content-Type': 'application/json', ...options.headers };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(API_BASE + url, { ...options, headers });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
}

// Toast notifications
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `${type === 'success' ? '<i class="bx bx-check-circle"></i>' : type === 'error' ? '<i class="bx bx-x-circle"></i>' : '<i class="bx bx-info-circle"></i>'} ${message}`;
    container.appendChild(toast);
    setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateX(100px)'; setTimeout(() => toast.remove(), 300); }, 3000);
}

// Auth init
function initAuth() {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    if (token && user) {
        currentUser = JSON.parse(user);
        renderAuthNav(true);
    } else {
        renderAuthNav(false);
    }
    updateCartCount();
    // Navbar scroll effect
    window.addEventListener('scroll', () => {
        document.getElementById('navbar')?.classList.toggle('scrolled', window.scrollY > 50);
    });
}

function renderAuthNav(loggedIn) {
    const nav = document.getElementById('authNav');
    if (!nav) return;
    if (loggedIn) {
        nav.innerHTML = `<span style="color:var(--text-secondary);font-size:.85rem;margin-right:.5rem">Hi, ${currentUser.name.split(' ')[0]}</span>
            <button class="auth-btn btn-outline" onclick="logout()">Logout</button>`;
        const ol = document.getElementById('ordersLink');
        if (ol) ol.style.display = '';
        if (currentUser.role === 'admin') {
            const al = document.getElementById('adminLink');
            if (al) al.style.display = '';
        }
    } else {
        nav.innerHTML = `<a href="/auth.html" class="auth-btn btn-primary">Sign In</a>`;
    }
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    currentUser = null;
    showToast('Logged out successfully', 'success');
    setTimeout(() => window.location.href = '/', 500);
}

async function updateCartCount() {
    const badge = document.getElementById('cartCount');
    if (!badge) return;
    const token = localStorage.getItem('token');
    if (!token) { badge.textContent = '0'; return; }
    try {
        const items = await api('/api/cart');
        badge.textContent = items.reduce((sum, i) => sum + i.quantity, 0);
    } catch { badge.textContent = '0'; }
}

// Product card HTML generator
function productCard(p) {
    const discount = p.compare_price ? Math.round((1 - p.price / p.compare_price) * 100) : 0;
    const stars = '★'.repeat(Math.round(p.rating)) + '☆'.repeat(5 - Math.round(p.rating));
    return `<div class="product-card" id="product-${p.id}">
        ${discount > 0 ? `<span class="badge">-${discount}%</span>` : ''}
        <a href="/product.html?id=${p.id}" class="img-wrap"><img src="${p.image_url}" alt="${p.name}" loading="lazy" onerror="this.src='https://via.placeholder.com/400x300/1a1a2e/8b5cf6?text=NexaBuy'"></a>
        <div class="info">
            <div class="category-tag">${p.category_name || ''}</div>
            <a href="/product.html?id=${p.id}" style="color:inherit"><div class="name">${p.name}</div></a>
            <div class="rating">${stars} <span>(${p.total_reviews})</span></div>
            <div class="price-row">
                <div><span class="price">$${parseFloat(p.price).toFixed(2)}</span>${p.compare_price ? `<span class="old-price">$${parseFloat(p.compare_price).toFixed(2)}</span>` : ''}</div>
                <button class="add-btn" onclick="addToCart(${p.id})" title="Add to Cart">+</button>
            </div>
        </div>
    </div>`;
}

async function addToCart(productId) {
    if (!localStorage.getItem('token')) {
        showToast('Please sign in to add items to cart', 'error');
        setTimeout(() => window.location.href = '/auth.html', 1000);
        return;
    }
    try {
        await api('/api/cart', { method: 'POST', body: JSON.stringify({ product_id: productId, quantity: 1 }) });
        showToast('Added to cart!', 'success');
        updateCartCount();
    } catch (e) { showToast(e.message, 'error'); }
}

function requireAuth() {
    if (!localStorage.getItem('token')) {
        window.location.href = '/auth.html';
        return false;
    }
    return true;
}

function formatDate(d) {
    return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}
