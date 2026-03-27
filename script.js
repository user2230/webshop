// Initialiseer data
let products = JSON.parse(localStorage.getItem('shop_products')) || [];
let cart = JSON.parse(localStorage.getItem('shop_cart')) || [];
let orders = JSON.parse(localStorage.getItem('shop_orders')) || [];

<<<<<<< HEAD
// Clear old data if it exists (invalid/missing product IDs)
if (products.length > 0 && products.some(p => !Number.isInteger(p.id) || p.id < 1)) {
=======
// Clear old data if it exists (fixes duplicate items from old product IDs)
if (products.length > 0 && products.some(p => !p.id || p.id > 11)) {
>>>>>>> 85faec1eba25387deba5e61ed250379b45a05e78
    localStorage.removeItem('shop_products');
    localStorage.removeItem('shop_cart');
    localStorage.removeItem('shop_orders');
    products = [];
    cart = [];
    orders = [];
}

// 1. Data Laden
fetch('products.json')
    .then(res => res.json())
    .then(defaultProducts => {
        if (products.length === 0) {
            products = defaultProducts;
        } else {
            const storedById = new Map(products.map(product => [product.id, product]));
            const syncedDefaults = defaultProducts.map(defaultProduct => ({
<<<<<<< HEAD
                ...storedById.get(defaultProduct.id),
                ...defaultProduct
=======
                ...defaultProduct,
                ...storedById.get(defaultProduct.id)
>>>>>>> 85faec1eba25387deba5e61ed250379b45a05e78
            }));
            const customProducts = products.filter(product =>
                !defaultProducts.some(defaultProduct => defaultProduct.id === product.id)
            );
            products = [...syncedDefaults, ...customProducts];
        }

        cart = cart
            .map(item => {
                const product = products.find(p => p.id === item.id);
                if (!product) return null;

                return {
                    ...item,
                    name: product.name,
                    price: product.price,
                    image: product.image,
                    qty: Math.max(1, Number(item.qty) || 1)
                };
            })
            .filter(Boolean);

        orders = orders.map(order => {
            const items = (order.items || []).map(item => {
                const product = products.find(p => p.id === item.id);
                if (!product) return item;

                return {
                    ...item,
                    name: product.name,
                    price: product.price,
                    image: product.image
                };
            });

            return {
                ...order,
                items,
                total: items.reduce((sum, item) => sum + (item.price * item.qty), 0)
            };
        }).filter(order => (order.items || []).length > 0);

        if (typeof renderAdmin === 'function' || !document.getElementById('admin-table')) {
            saveAndRender();
        } else {
            window.addEventListener('load', saveAndRender, { once: true });
        }
    })
    .catch(() => {
        saveAndRender();
    });

function saveAndRender() {
    localStorage.setItem('shop_products', JSON.stringify(products));
    localStorage.setItem('shop_cart', JSON.stringify(cart));
    localStorage.setItem('shop_orders', JSON.stringify(orders));
    if (document.getElementById('product-grid')) renderShop();
    if (document.getElementById('admin-table')) renderAdmin();
    if (document.getElementById('cart-content')) renderCart();
    if (document.getElementById('checkout-content')) renderCheckoutPage();
    if (document.getElementById('add-product-form')) initAddProductPage();
    if (document.getElementById('edit-product-form')) initEditProductPage();
}

function formatCurrency(value) {
    return `€${Number(value).toFixed(2)}`;
}

function generateOrderNumber() {
    const randomPart = Math.floor(100000 + Math.random() * 900000);
    return `WS-${randomPart}`;
}

function calculateDiscount(totalQty, total) {
    let discountPercent = 0;
    let discountLabel = '';

    if (totalQty >= 5) {
        discountPercent = 0.15;
        discountLabel = '15%';
    } else if (totalQty >= 3) {
        discountPercent = 0.10;
        discountLabel = '10%';
    } else if (totalQty >= 2) {
        discountPercent = 0.05;
        discountLabel = '5%';
    }

    const discountAmount = total * discountPercent;
    return { discountPercent, discountAmount, discountLabel };
}

function calculateShipping(subtotal) {
    if (subtotal >= 100) {
        return { shippingCost: 0, isFree: true };
    } else {
        return { shippingCost: 9.85, isFree: false };
    }
}

function normalizeProductIds() {
    const idMap = new Map();
    products = products.map((product, index) => {
        const newId = index + 1;
        idMap.set(product.id, newId);
        return {
            ...product,
            id: newId
        };
    });
    return idMap;
}

function getNextProductId() {
    const usedIds = new Set(products.map(product => product.id));
    let nextId = 1;
    while (usedIds.has(nextId)) {
        nextId += 1;
    }
    return nextId;
}

// 2. Winkelmandje Functies
function addToCart(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;
    const inCart = cart.find(item => item.id === id);
    if (inCart) {
        inCart.qty++;
    } else {
        cart.push({ ...product, qty: 1 });
    }
    saveAndRender();
}

function removeFromCart(id) {
    const cartItem = cart.find(item => item.id === id);
    if (!cartItem) return;

    if (cartItem.qty > 1) {
        cartItem.qty -= 1;
    } else {
        cart = cart.filter(item => item.id !== id);
    }

    saveAndRender();
}

function removeItemFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveAndRender();
}

function addOneFromCheckout(id) {
    addToCart(id);
}

function removeOneFromCheckout(id) {
    removeFromCart(id);
}

function checkout() {
    if (cart.length === 0) return alert("Mandje is leeg!");
    window.location.href = 'winkelwagen_ext.html';
}

function quickCheckout() {
    if (cart.length === 0) return alert("Mandje is leeg!");
    placeOrderFromCheckout();
}

function placeOrderFromCheckout() {
    if (cart.length === 0) {
        alert("Je winkelwagen is leeg!");
        window.location.href = 'index.html';
        return;
    }

    const orderNumber = generateOrderNumber();
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    const { discountAmount } = calculateDiscount(totalQty, subtotal);
    const { shippingCost } = calculateShipping(subtotal);
    const finalTotal = subtotal - discountAmount + shippingCost;

    const newOrder = {
        id: Date.now(),
        orderNumber,
        date: new Date().toLocaleString(),
        items: cart,
        total: finalTotal
    };

    localStorage.setItem('last_order_number', orderNumber);
    orders.push(newOrder);
    cart = [];
    saveAndRender();
    window.location.href = 'order-confirmation.html';
}

// 3. Admin Functies
function deleteProduct(id) {
    products = products.filter(p => p.id !== id);
    cart = cart.filter(item => item.id !== id);
    orders = orders
        .map(order => {
            const items = (order.items || []).filter(item => item.id !== id);
            return {
                ...order,
                items,
                total: items.reduce((sum, item) => sum + (item.price * item.qty), 0)
            };
        })
        .filter(order => (order.items || []).length > 0);
    saveAndRender();
}

function editProduct(id) {
    window.location.href = `edit-product.html?id=${id}`;
}

function resetProducts() {
    localStorage.removeItem('shop_products');
    location.reload();
}

// 4. Rendering (Shop)
function renderShop() {
    const grid = document.getElementById('product-grid');
    const productCount = document.getElementById('product-count');
    const collectionNote = document.getElementById('collection-note');

    const byPriceAsc = [...products].sort((a, b) => a.price - b.price);
    const popularId = byPriceAsc[0]?.id;
    const bestChoiceId = byPriceAsc[Math.floor(byPriceAsc.length / 2)]?.id;

    if (productCount) {
        productCount.textContent = `${products.length} producten beschikbaar`;
    }

    if (collectionNote) {
        if (products.length <= 4) {
            collectionNote.textContent = 'Kleine curated collectie: snelle keuze zonder eindeloos scrollen.';
        } else if (products.length <= 8) {
            collectionNote.textContent = 'Compact assortiment met een mix van essentials en premium picks.';
        } else {
            collectionNote.textContent = 'Grote collectie met veel variatie, ontdek je favoriet.';
        }
    }

    grid.innerHTML = products.map(p => {
        let badge = '';
        let badgeClass = '';
        let buttonLabel = 'Voeg toe aan winkelmand';

        if (p.id === popularId) {
            badge = 'Populair';
            badgeClass = 'badge-popular';
        } else if (p.id === bestChoiceId) {
            badge = 'Beste keuze';
            badgeClass = 'badge-best-choice';
            buttonLabel = 'Bestel nu';
        }

        return `
        <div class="card">
            <img src="${p.image}" alt="${p.name}" onerror="this.onerror=null;this.src='img/mystery_box.webp';">
            <h3>${p.name}</h3>
            ${badge ? `<span class="product-badge ${badgeClass}">${badge}</span>` : ''}
            <p>${p.description}</p>
            <span>€${p.price}</span>
            <button onclick="addToCart(${p.id})">${buttonLabel}</button>
        </div>
    `;
    }).join('');
}

function renderAdmin() {
    const table = document.getElementById('admin-table');
    if (!table) return;

    const adminProductCount = document.getElementById('admin-product-count');
    if (adminProductCount) {
        adminProductCount.textContent = `${products.length} producten in beheer`;
    }

    if (products.length === 0) {
        table.innerHTML = '<tr><td class="admin-empty" colspan="5">Geen producten gevonden.</td></tr>';
        return;
    }

    table.innerHTML = products.map(p => `
        <tr>
            <td>${p.id}</td>
            <td><img class="admin-thumb" src="${p.image}" alt="${p.name}" onerror="this.onerror=null;this.src='img/mystery_box.webp';"></td>
            <td>${p.name}</td>
            <td>${formatCurrency(p.price)}</td>
            <td>
                <button onclick="editProduct(${p.id})">Bewerk</button>
                <button onclick="deleteProduct(${p.id})">Verwijder</button>
            </td>
        </tr>
    `).join('');
}

function renderCart() {
    const cartContent = document.getElementById('cart-content');
    if (!cartContent) return;

    if (cart.length === 0) {
        cartContent.innerHTML = '<p>Je winkelwagen is nog leeg.</p>';
        return;
    }

    const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    const { discountPercent, discountAmount, discountLabel } = calculateDiscount(totalQty, total);
    const { shippingCost, isFree } = calculateShipping(total);
    const hasDiscount = discountPercent > 0;
    const finalTotal = total - discountAmount + shippingCost;

    const discountHtml = hasDiscount ? `<p style="color: #0f766e; font-weight: 600; margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--line);">Korting ${discountLabel}: -${formatCurrency(discountAmount)}</p>` : '';
    const shippingHtml = `<p style="color: #555; font-weight: 600; margin-top: 8px;">Verzending: ${isFree ? '<span style="color: #0f766e;">Gratis</span>' : formatCurrency(shippingCost)}</p>`;

    cartContent.innerHTML = `
        <ul>
            ${cart.map(item => `
                <li>
                    <div class="cart-item">
                        <img src="${item.image}" alt="${item.name}" onerror="this.onerror=null;this.src='img/mystery_box.webp';">
                        <div>
                            <strong class="cart-item-title">${item.name}</strong>
                            <span class="cart-item-subtotal">${item.qty} x ${formatCurrency(item.price)} = ${formatCurrency(item.price * item.qty)}</span>
                            <div class="cart-item-controls">
                                <button class="cart-mini-btn" onclick="removeFromCart(${item.id})" aria-label="Verminder aantal van ${item.name}">-</button>
                                <button class="cart-mini-btn" onclick="addToCart(${item.id})" aria-label="Verhoog aantal van ${item.name}">+</button>
                                <button class="cart-remove-btn" onclick="removeItemFromCart(${item.id})">Verwijder</button>
                            </div>
                        </div>
                    </div>
                </li>
            `).join('')}
        </ul>
        ${discountHtml}
        ${shippingHtml}
        <p><strong>Totaal: ${formatCurrency(finalTotal)}</strong></p>
    `;
}

function renderCheckoutPage() {
    const checkoutContent = document.getElementById('checkout-content');
    const checkoutItemCount = document.getElementById('checkout-item-count');
    const checkoutSubtotal = document.getElementById('checkout-subtotal');
    const checkoutTotal = document.getElementById('checkout-total');
    const checkoutDiscountRow = document.getElementById('checkout-discount-row');
    const checkoutDiscount = document.getElementById('checkout-discount');
    const checkoutAction = document.getElementById('checkout-action');

    if (!checkoutContent || !checkoutTotal || !checkoutAction) return;

    if (cart.length === 0) {
        checkoutContent.innerHTML = '<p>Je winkelwagen is leeg. Voeg eerst producten toe in de shop.</p>';
        if (checkoutItemCount) checkoutItemCount.textContent = '0 items';
        if (checkoutSubtotal) checkoutSubtotal.textContent = formatCurrency(0);
        checkoutTotal.textContent = formatCurrency(0);
        if (checkoutDiscountRow) checkoutDiscountRow.style.display = 'none';
        checkoutAction.disabled = true;
        return;
    }

    const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    const { discountPercent, discountAmount, discountLabel } = calculateDiscount(totalItems, total);
    const { shippingCost, isFree } = calculateShipping(total);
    const hasDiscount = discountPercent > 0;
    const finalTotal = total - discountAmount + shippingCost;

    if (checkoutItemCount) {
        checkoutItemCount.textContent = `${totalItems} item${totalItems === 1 ? '' : 's'}`;
    }
    if (checkoutSubtotal) checkoutSubtotal.textContent = formatCurrency(total);
    if (checkoutDiscountRow) {
        checkoutDiscountRow.style.display = hasDiscount ? 'flex' : 'none';
    }
    if (checkoutDiscount) checkoutDiscount.textContent = hasDiscount ? `-${formatCurrency(discountAmount)}` : formatCurrency(0);
    if (checkoutDiscount && hasDiscount) {
        checkoutDiscount.parentElement.querySelector('span').textContent = `Korting ${discountLabel}`;
    }

    const checkoutShippingRow = document.getElementById('checkout-shipping-row');
    const checkoutShipping = document.getElementById('checkout-shipping');
    if (checkoutShippingRow && checkoutShipping) {
        checkoutShippingRow.style.display = 'flex';
        checkoutShipping.textContent = isFree ? 'Gratis' : formatCurrency(shippingCost);
    }

    checkoutTotal.textContent = formatCurrency(finalTotal);

    checkoutContent.innerHTML = `
        <ul class="checkout-list">
            ${cart.map(item => `
                <li class="checkout-item">
                    <img src="${item.image}" alt="${item.name}" onerror="this.onerror=null;this.src='img/mystery_box.webp';">
                    <div>
                        <h3>${item.name}</h3>
                        <p>${formatCurrency(item.price)} per stuk</p>
                        <div class="qty-controls">
                            <button class="qty-btn" onclick="removeOneFromCheckout(${item.id})">-</button>
                            <span>${item.qty}</span>
                            <button class="qty-btn" onclick="addOneFromCheckout(${item.id})">+</button>
                        </div>
                    </div>
                    <strong>${formatCurrency(item.price * item.qty)}</strong>
                </li>
            `).join('')}
        </ul>
    `;

    checkoutAction.disabled = false;
}

function initAddProductPage() {
    const form = document.getElementById('add-product-form');
    if (!form) return;
    if (form.dataset.initialized === 'true') return;

    const status = document.getElementById('add-product-status');

    form.addEventListener('submit', event => {
        event.preventDefault();

        const name = (document.getElementById('product-name')?.value || '').trim();
        const priceValue = Number((document.getElementById('product-price')?.value || '').trim());
        const image = (document.getElementById('product-image')?.value || '').trim();
        const description = (document.getElementById('product-description')?.value || '').trim();

        if (!name || !image || !description || Number.isNaN(priceValue) || priceValue <= 0) {
            if (status) status.textContent = 'Vul alle velden correct in.';
            return;
        }

        const nextId = getNextProductId();

        products.push({
            id: nextId,
            name,
            price: Number(priceValue.toFixed(2)),
            image,
            description
        });

        saveAndRender();
        form.reset();

        if (status) {
            status.textContent = `Product "${name}" is toegevoegd.`;
        }
    });

    form.dataset.initialized = 'true';
}

function initEditProductPage() {
    const form = document.getElementById('edit-product-form');
    if (!form) return;
    if (form.dataset.initialized === 'true') return;

    const status = document.getElementById('edit-product-status');
    const imageInput = document.getElementById('edit-product-image');
    const previewImage = document.getElementById('edit-image-preview');
    const previewButton = document.getElementById('preview-image-btn');

    const params = new URLSearchParams(window.location.search);
    const productId = Number(params.get('id'));
    const product = products.find(p => p.id === productId);

    if (!product) {
        if (products.length === 0) {
            if (status) status.textContent = 'Producten laden...';
            return;
        }
        if (status) status.textContent = 'Product niet gevonden.';
        form.querySelectorAll('input, textarea, button').forEach(el => {
            el.disabled = true;
        });
        form.dataset.initialized = 'true';
        return;
    }

    document.getElementById('edit-product-name').value = product.name;
    document.getElementById('edit-product-price').value = Number(product.price).toFixed(2);
    document.getElementById('edit-product-image').value = product.image;
    document.getElementById('edit-product-description').value = product.description;

    const updatePreview = () => {
        if (!previewImage) return;
        previewImage.src = (imageInput?.value || '').trim() || 'img/mystery_box.webp';
        previewImage.alt = document.getElementById('edit-product-name').value || 'Preview afbeelding';
    };

    if (previewButton) {
        previewButton.addEventListener('click', event => {
            event.preventDefault();
            updatePreview();
        });
    }

    if (imageInput) {
        imageInput.addEventListener('input', updatePreview);
    }

    updatePreview();

    form.addEventListener('submit', event => {
        event.preventDefault();

        const name = (document.getElementById('edit-product-name')?.value || '').trim();
        const priceValue = Number((document.getElementById('edit-product-price')?.value || '').trim());
        const image = (document.getElementById('edit-product-image')?.value || '').trim();
        const description = (document.getElementById('edit-product-description')?.value || '').trim();

        if (!name || !image || !description || Number.isNaN(priceValue) || priceValue <= 0) {
            if (status) status.textContent = 'Vul alle velden correct in.';
            return;
        }

        const productIndex = products.findIndex(p => p.id === productId);
        if (productIndex === -1) {
            if (status) status.textContent = 'Product niet gevonden.';
            return;
        }

        products[productIndex] = {
            ...products[productIndex],
            name,
            price: Number(priceValue.toFixed(2)),
            image,
            description
        };

        cart = cart.map(item => item.id === productId ? {
            ...item,
            name,
            price: Number(priceValue.toFixed(2)),
            image
        } : item);

        orders = orders.map(order => ({
            ...order,
            items: (order.items || []).map(item => item.id === productId ? {
                ...item,
                name,
                price: Number(priceValue.toFixed(2)),
                image
            } : item)
        }));

        saveAndRender();
        if (status) status.textContent = `Product "${name}" is bijgewerkt.`;
    });

    form.dataset.initialized = 'true';
}

function initOrderConfirmationPage() {
    const orderNumberField = document.getElementById('order-number');
    if (!orderNumberField) return;

    const lastOrderNumber = localStorage.getItem('last_order_number');
    orderNumberField.textContent = lastOrderNumber || 'Onbekend';
}

<<<<<<< HEAD
function initFloatingHeader() {
    const primaryHeader = document.querySelector('.page-shell > header');
    if (!primaryHeader || document.querySelector('.floating-header')) return;

    const floatingHeader = primaryHeader.cloneNode(true);
    floatingHeader.classList.add('floating-header');
    floatingHeader.setAttribute('aria-hidden', 'true');
    document.body.appendChild(floatingHeader);

    const toggleFloatingHeader = () => {
        const showAfter = primaryHeader.offsetTop + primaryHeader.offsetHeight + 20;
        floatingHeader.classList.toggle('is-visible', window.scrollY > showAfter);
    };

    window.addEventListener('scroll', toggleFloatingHeader, { passive: true });
    window.addEventListener('resize', toggleFloatingHeader);
    toggleFloatingHeader();
}

// Initial Run
window.onload = () => {
    initFloatingHeader();
=======
// Initial Run
window.onload = () => {
>>>>>>> 85faec1eba25387deba5e61ed250379b45a05e78
    if (document.getElementById('product-grid')) renderShop();
    if (document.getElementById('admin-table')) renderAdmin();
    if (document.getElementById('cart-content')) renderCart();
    if (document.getElementById('checkout-content')) renderCheckoutPage();
    if (document.getElementById('add-product-form')) initAddProductPage();
    if (document.getElementById('edit-product-form')) initEditProductPage();
    if (document.getElementById('order-number')) initOrderConfirmationPage();
};