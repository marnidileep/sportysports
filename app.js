const products = [
  { id: 1, name: 'Heirloom tomatoes', detail: '1 lb · Green Valley Farm', price: 4.99, oldPrice: 6.49, category: 'produce', emoji: '🍅', sale: true },
  { id: 2, name: 'Grass-fed ribeye', detail: '12 oz · Pine Street Butchers', price: 15.99, oldPrice: 19.99, category: 'meat', emoji: '🥩', sale: true },
  { id: 3, name: 'Baby spinach', detail: '5 oz · Sunrise Organics', price: 3.49, category: 'produce', emoji: '🥬' },
  { id: 4, name: 'Free-range eggs', detail: '12 count · Common Ground', price: 5.99, category: 'pantry', emoji: '🥚' },
  { id: 5, name: 'Chicken thighs', detail: '2 lb · Pine Street Butchers', price: 11.49, category: 'meat', emoji: '🍗' },
  { id: 6, name: 'Sourdough loaf', detail: '1 loaf · Daily Crumb Bakery', price: 6.25, category: 'pantry', emoji: '🍞' },
  { id: 7, name: 'Rainbow carrots', detail: '1 bunch · Green Valley Farm', price: 3.99, category: 'produce', emoji: '🥕' },
  { id: 8, name: 'Wild salmon fillet', detail: '8 oz · Harbor & Hook', price: 13.99, oldPrice: 16.99, category: 'meat', emoji: '🐟', sale: true }
];

const state = { cart: {}, category: 'all', search: '', role: 'customer' };
const $ = (selector) => document.querySelector(selector);
const productGrid = $('#productGrid');

function money(value) { return `$${value.toFixed(2)}`; }
function visibleProducts() {
  return products.filter((product) => {
    const categoryMatch = state.category === 'all' || product.category === state.category;
    const searchMatch = `${product.name} ${product.detail}`.toLowerCase().includes(state.search.toLowerCase());
    return categoryMatch && searchMatch;
  });
}
function renderProducts() {
  const visible = visibleProducts();
  productGrid.innerHTML = visible.map((product) => `<article class="product-card"><div class="product-image"><span>${product.emoji}</span>${product.sale ? '<span class="sale-badge">On sale</span>' : ''}</div><div class="product-info"><h3>${product.name}</h3><p>${product.detail}</p><div class="product-bottom"><span class="price">${money(product.price)}${product.oldPrice ? `<del>${money(product.oldPrice)}</del>` : ''}</span><button class="add-button" type="button" data-add="${product.id}" aria-label="Add ${product.name} to cart">+</button></div></div></article>`).join('');
  $('#emptyState').hidden = visible.length > 0;
}
function cartEntries() { return Object.entries(state.cart).map(([id, quantity]) => ({ product: products.find((product) => product.id === Number(id)), quantity })); }
function renderCart() {
  const entries = cartEntries();
  const itemCount = entries.reduce((sum, entry) => sum + entry.quantity, 0);
  const subtotal = entries.reduce((sum, entry) => sum + entry.product.price * entry.quantity, 0);
  $('#cartCount').textContent = itemCount;
  $('#drawerItemCount').textContent = `${itemCount} ${itemCount === 1 ? 'item' : 'items'}`;
  $('#cartItems').innerHTML = entries.map(({ product, quantity }) => `<div class="cart-line"><div class="cart-line-image">${product.emoji}</div><div class="cart-line-info"><h3>${product.name}</h3><p>${money(product.price)} · ${product.detail.split(' · ')[0]}</p></div><div class="quantity"><button type="button" data-decrease="${product.id}" aria-label="Decrease quantity">−</button><span>${quantity}</span><button type="button" data-increase="${product.id}" aria-label="Increase quantity">+</button></div></div>`).join('');
  $('#cartEmpty').hidden = entries.length > 0;
  $('#cartSummary').hidden = entries.length === 0;
  $('#subtotal').textContent = money(subtotal);
  $('#total').textContent = money(subtotal);
}
function showToast(message) { const toast = $('#toast'); toast.textContent = message; toast.classList.add('show'); window.clearTimeout(showToast.timeout); showToast.timeout = window.setTimeout(() => toast.classList.remove('show'), 2400); }
function openCart() { $('#cartDrawer').classList.add('open'); $('#cartDrawer').setAttribute('aria-hidden', 'false'); $('#scrim').classList.add('visible'); }
function closeCart() { $('#cartDrawer').classList.remove('open'); $('#cartDrawer').setAttribute('aria-hidden', 'true'); $('#scrim').classList.remove('visible'); }
function addToCart(id) { state.cart[id] = (state.cart[id] || 0) + 1; const product = products.find((item) => item.id === id); renderCart(); showToast(`${product.name} added to your bag`); }
function changeQuantity(id, amount) { state.cart[id] = (state.cart[id] || 0) + amount; if (state.cart[id] <= 0) delete state.cart[id]; renderCart(); }
function openLogin() { $('#loginModal').hidden = false; }
function closeLogin() { $('#loginModal').hidden = true; }

productGrid.addEventListener('click', (event) => { const button = event.target.closest('[data-add]'); if (button) addToCart(Number(button.dataset.add)); });
$('#cartItems').addEventListener('click', (event) => { const increase = event.target.closest('[data-increase]'); const decrease = event.target.closest('[data-decrease]'); if (increase) changeQuantity(Number(increase.dataset.increase), 1); if (decrease) changeQuantity(Number(decrease.dataset.decrease), -1); });
document.querySelectorAll('.category-tab').forEach((tab) => tab.addEventListener('click', () => { document.querySelector('.category-tab.active').classList.remove('active'); tab.classList.add('active'); state.category = tab.dataset.category; renderProducts(); }));
$('#searchInput').addEventListener('input', (event) => { state.search = event.target.value; renderProducts(); });
$('#searchButton').addEventListener('click', () => { $('#searchBox').scrollIntoView({ behavior: 'smooth', block: 'center' }); $('#searchInput').focus(); });
$('#cartButton').addEventListener('click', openCart); $('#closeCart').addEventListener('click', closeCart); $('#scrim').addEventListener('click', closeCart); $('#startShopping').addEventListener('click', closeCart);
$('#checkoutButton').addEventListener('click', () => showToast('Checkout is ready for your order')); $('#loginButton').addEventListener('click', openLogin); $('#closeLogin').addEventListener('click', closeLogin);
document.querySelectorAll('.role-option').forEach((option) => option.addEventListener('click', () => { document.querySelector('.role-option.active').classList.remove('active'); option.classList.add('active'); state.role = option.dataset.role; $('#roleLabel').textContent = state.role === 'delivery' ? 'delivery partner' : state.role; }));
$('#togglePassword').addEventListener('click', () => { const input = $('#passwordInput'); input.type = input.type === 'password' ? 'text' : 'password'; });
$('#loginForm').addEventListener('submit', (event) => { event.preventDefault(); closeLogin(); showToast(`Signed in as ${state.role === 'delivery' ? 'delivery partner' : state.role}`); });
$('#filterButton').addEventListener('click', () => showToast('Use the category tabs to filter the market'));
$('#locationButton').addEventListener('click', () => showToast('Delivery location: Brooklyn, NY'));
$('#mobileMenu').addEventListener('click', () => { document.querySelector('.main-nav').style.display = document.querySelector('.main-nav').style.display === 'flex' ? '' : 'flex'; });
renderProducts(); renderCart();
