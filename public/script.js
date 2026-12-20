document.addEventListener('DOMContentLoaded', () => {
    updateNavCounts();

    // Figure out which page we're on and set it up
    if (document.querySelector('.products-grid')) setupShopPage();
    if (document.getElementById('cart-items'))     renderCart();
    if (document.getElementById('wishlist-items')) renderWishlist();
    if (document.getElementById('custom-form'))    setupCustomPage();
});
// ─── API HELPER ─────────────────────────────────────────────
// Makes a fetch call to our Express server.
// Returns the JSON response or null if something went wrong.
async function apiCall(url, method = 'GET', body = null) {
    const options = { method, headers: { 'Content-Type': 'application/json' } };
    if (body) options.body = JSON.stringify(body);
    const res = await fetch(url, options);
    return res.ok ? res.json() : null;
}
// ─── SHOP PAGE ──────────────────────────────────────────────
function setupShopPage() {
    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            // Deactivate all buttons, activate the clicked one
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.dataset.filter;

            // Show/hide cards based on their data-type attribute
            document.querySelectorAll('.product-card').forEach(card => {
                const show = filter === 'all' || card.dataset.type === filter;
                card.style.display = show ? 'block' : 'none';
            });
        });
    });
    // Add to Cart / Wishlist buttons on each product card
    document.querySelectorAll('.product-card').forEach(card => {
        const product = {
            id:    card.dataset.id,
            name:  card.dataset.name,
            price: card.dataset.price
        };
        card.querySelector('.btn-add-cart').addEventListener('click',     () => addToCart(product));
        card.querySelector('.btn-add-wishlist').addEventListener('click', () => addToWishlist(product));
    });
}
// ─── CUSTOM PERFUME BUILDER ─────────────────────────────────
function setupCustomPage() {
    // When an option tile is clicked, mark it selected and refresh the summary
    document.querySelectorAll('.option').forEach(option => {
        option.addEventListener('click', () => {
            // Deselect siblings in the same group
            option.closest('.option-group').querySelectorAll('.option').forEach(o => o.classList.remove('selected'));
            option.classList.add('selected');
            updateSummary();
        });
    });

    // Live-update summary as the user types the perfume name
    document.getElementById('custom-name').addEventListener('input', updateSummary);

    // Form submit = save custom perfume to DB, then go to cart
    document.getElementById('custom-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = getCustomData();
        if (!data) return alert('Please fill in all options!');

        const result = await apiCall('/api/custom', 'POST', data);
        if (result) window.location.href = 'cart.html';
    });

    // Wishlist button for the custom perfume
    document.getElementById('add-custom-to-wishlist')?.addEventListener('click', async () => {
        const data = getCustomData();
        if (!data) return alert('Please finish your build first!');
        await addToWishlist({ id: 0, name: 'Custom: ' + data.name, price: data.price });
    });
}
// Reads the current selections and returns an object, or null if incomplete
function getCustomData() {
    const getSelected = (groupId) => document.querySelector(`#${groupId} .selected`);

    const size  = getSelected('size-options');
    const top   = getSelected('top-options');
    const heart = getSelected('heart-options');
    const base  = getSelected('base-options');

    // All four must be selected to proceed
    if (!size || !top || !heart || !base) return null;

    const totalPrice = [size, top, heart, base].reduce((sum, el) => sum + Number(el.dataset.price), 0);

    return {
        name:       document.getElementById('custom-name').value || 'Unnamed',
        size:       size.dataset.value,
        top_note:   top.dataset.value,
        heart_note: heart.dataset.value,
        base_note:  base.dataset.value,
        price:      totalPrice
    };
}
// Updates the summary box on the right side of the builder
function updateSummary() {
    const getLabelText = (groupId) => {
        const el = document.querySelector(`#${groupId} .selected .option-label`);
        return el ? el.textContent : '—';
    };

    document.getElementById('sum-name').textContent  = document.getElementById('custom-name').value || '—';
    document.getElementById('sum-size').textContent  = getLabelText('size-options');
    document.getElementById('sum-top').textContent   = getLabelText('top-options');
    document.getElementById('sum-heart').textContent = getLabelText('heart-options');
    document.getElementById('sum-base').textContent  = getLabelText('base-options');

    const data = getCustomData();
    document.getElementById('sum-total').textContent = data ? `$${data.price}` : '$0';
}
// ─── BUY 2 GET 1 FREE PROMO ─────────────────────────────────
function applyPromo(items) {
    const freeCount = Math.floor(items.length / 3);

    // Sort cheapest → most expensive
    const sorted = [...items].sort((a, b) => Number(a.price) - Number(b.price));

    // Tag the cheapest N items as free
    sorted.forEach((item, i) => {
        item.freeDiscount = i < freeCount ? Number(item.price) : 0;
    });

    // Re-sort most expensive first for display
    sorted.sort((a, b) => Number(b.price) - Number(a.price));

    const totalSavings = sorted.reduce((sum, item) => sum + item.freeDiscount, 0);

    return { items: sorted, totalSavings };
}
// ─── RENDER CART ────────────────────────────────────────────
async function renderCart() {
    const container = document.getElementById('cart-items');

    // Fetch regular cart items and custom perfumes separately
    let items   = await apiCall('/api/cart')   || [];
    const customs = await apiCall('/api/custom') || [];

    // Merge customs into the cart list with a flag so we know to delete from the right table
    customs.forEach(c => {
        items.push({ id: c.id, product_name: 'Custom: ' + c.name, price: c.price, isCustom: true });
    });

    if (items.length === 0) {
        container.innerHTML = '<p style="padding:24px; color:rgba(232,238,255,.4)">Your cart is empty.</p>';
        return;
    }

    // Apply the promo deal and hide the default reminder strip
    const { items: promoItems, totalSavings } = applyPromo(items);
    document.querySelector('.cart-sale-reminder')?.remove();

    // Render each item card
    container.innerHTML = promoItems.map(item => {
        const isFree  = item.freeDiscount > 0;
        const price   = Number(item.price);
        const deleteType = item.isCustom ? 'custom' : 'cart';

        return `
        <div class="item-card" style="${isFree ? 'border-color: rgba(0,255,170,.25); background: rgba(0,255,170,.04);' : ''}">
            <div>
                <h4>
                    ${item.product_name}
                    ${isFree ? '<span class="free-badge">🎉 FREE</span>' : ''}
                </h4>
                <p class="item-price">
                    ${isFree
                        ? `<span style="text-decoration:line-through; color:rgba(232,238,255,.3);">$${price}</span>
                           <span style="color:var(--neon-green); margin-left:8px;">$0</span>`
                        : `$${price}`
                    }
                </p>
            </div>
            <div class="item-actions">
                <button class="btn-remove" onclick="removeItem('${deleteType}', ${item.id}, '${item.isCustom}')">
                    Remove
                </button>
            </div>
        </div>`;
    }).join('');

    // Totals section
    const fullTotal      = promoItems.reduce((sum, i) => sum + Number(i.price), 0);
    const discountedTotal = fullTotal - totalSavings;
    const freeCount      = promoItems.filter(i => i.freeDiscount > 0).length;
    const itemsNeeded    = 3 - (items.length % 3 === 0 ? 3 : items.length % 3);

    const promoLine = freeCount > 0
        ? `<p class="savings">🎉 You got <strong>${freeCount}</strong> item${freeCount > 1 ? 's' : ''} free!</p>
           <p class="was">Was: $${fullTotal}</p>`
        : `<p class="hint">Add ${itemsNeeded} more item${itemsNeeded > 1 ? 's' : ''} to unlock a free one!</p>`;

    container.innerHTML += `
    <div class="cart-summary">
        ${promoLine}
        <p class="total">Total: $${discountedTotal}</p>
        <button onclick="checkout()">Checkout →</button>
    </div>`;
}
// ─── RENDER WISHLIST ─────────────────────────────────────────
async function renderWishlist() {
    const container = document.getElementById('wishlist-items');
    const items = await apiCall('/api/wishlist') || [];

    if (items.length === 0) {
        container.innerHTML = '<p style="padding:24px; color:rgba(232,238,255,.4)">Your wishlist is empty.</p>';
        return;
    }

    container.innerHTML = items.map(item => `
        <div class="item-card">
            <div>
                <h4>${item.product_name}</h4>
                <p class="item-price">$${item.price}</p>
            </div>
            <div class="item-actions">
                <button class="btn-move-cart"
                    onclick="moveToCart(${item.id}, '${item.product_name}', ${item.price})">
                    Move to Cart
                </button>
                <button class="btn-remove" onclick="removeItem('wishlist', ${item.id})">
                    Remove
                </button>
            </div>
        </div>
    `).join('');
}
// ─── CART & WISHLIST ACTIONS ─────────────────────────────────
async function addToCart(product) {
    const result = await apiCall('/api/cart', 'POST', product);
    if (result) {
        updateNavCounts();
    }
}

async function addToWishlist(product) {
    const result = await apiCall('/api/wishlist', 'POST', product);
    if (result) {
        updateNavCounts();
    }
}

async function moveToCart(wishlistId, name, price) {
    // Add to cart first
    await apiCall('/api/cart', 'POST', { id: 0, name, price });
    // Then remove from wishlist
    await apiCall('/api/wishlist/' + wishlistId, 'DELETE');
    renderWishlist();
    updateNavCounts();
}

async function removeItem(type, id) {
    await apiCall(`/api/${type}/${id}`, 'DELETE');
    // Re-render whichever page we're on
    if (type === 'wishlist') renderWishlist();
    else renderCart(); // 'cart' or 'custom' both trigger cart re-render
    updateNavCounts();
}

async function checkout() {
    await apiCall('/api/cart/clear', 'DELETE');
    alert('Order placed! Thank you 🎉');
    location.reload();
}
// ─── NAV BADGE COUNTS ──────────────────────────────────────── 
async function updateNavCounts() {
    const [cart, customs, wishlist] = await Promise.all([
        apiCall('/api/cart'),
        apiCall('/api/custom'),
        apiCall('/api/wishlist')
    ]);

    const cartCount     = (cart?.length     || 0) + (customs?.length  || 0);
    const wishlistCount =  wishlist?.length  || 0;

    const cartBadge     = document.getElementById('cart-count');
    const wishlistBadge = document.getElementById('wishlist-count');

    if (cartBadge)     cartBadge.textContent     = cartCount;
    if (wishlistBadge) wishlistBadge.textContent = wishlistCount;
}