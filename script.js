// Store data in localStorage
const STORAGE_KEY = 'williamFoodBeverages';
const CART_KEY = 'williamCart';

// Initialize app
let menuItems = [];
let cart = [];
let currentMode = 'customer';

// Default menu items
const defaultMenuItems = [
    {
        id: 1,
        name: 'Classic Hamburger',
        category: 'Food',
        price: 8.99,
        description: 'Juicy beef patty with lettuce, tomato, and onion',
        emoji: '🍔'
    },
    {
        id: 2,
        name: 'Cheese Pizza',
        category: 'Food',
        price: 12.99,
        description: 'Delicious pizza with melted cheese and tomato sauce',
        emoji: '🍕'
    },
    {
        id: 3,
        name: 'Coca-Cola',
        category: 'Beverage',
        price: 2.99,
        description: 'Ice-cold refreshing soda',
        emoji: '🥤'
    },
    {
        id: 4,
        name: 'Fresh Salad',
        category: 'Food',
        price: 7.99,
        description: 'Crisp vegetables with our special dressing',
        emoji: '🥗'
    },
    {
        id: 5,
        name: 'Iced Tea',
        category: 'Beverage',
        price: 2.49,
        description: 'Refreshing iced tea with lemon',
        emoji: '🧋'
    },
    {
        id: 6,
        name: 'Chocolate Cake',
        category: 'Dessert',
        price: 5.99,
        description: 'Rich and moist chocolate cake',
        emoji: '🍰'
    }
];

// Initialize app on page load
document.addEventListener('DOMContentLoaded', function() {
    loadData();
    renderMenu();
    renderAdminTable();
});

// Load data from localStorage
function loadData() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
        menuItems = JSON.parse(stored);
    } else {
        menuItems = JSON.parse(JSON.stringify(defaultMenuItems));
        saveData();
    }

    const storedCart = localStorage.getItem(CART_KEY);
    if (storedCart) {
        cart = JSON.parse(storedCart);
    }
}

// Save data to localStorage
function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(menuItems));
}

// Save cart to localStorage
function saveCart() {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

// Switch between customer and admin modes
function switchMode(mode) {
    currentMode = mode;
    const customerMode = document.getElementById('customerMode');
    const adminMode = document.getElementById('adminMode');
    const customerBtn = document.getElementById('customerBtn');
    const adminBtn = document.getElementById('adminBtn');

    if (mode === 'customer') {
        customerMode.classList.add('active');
        adminMode.classList.remove('active');
        customerBtn.classList.add('active');
        adminBtn.classList.remove('active');
        renderMenu();
    } else {
        customerMode.classList.remove('active');
        adminMode.classList.add('active');
        customerBtn.classList.remove('active');
        adminBtn.classList.add('active');
        renderAdminTable();
    }
}

// Render menu items for customer
function renderMenu() {
    const menuGrid = document.getElementById('menuGrid');
    menuGrid.innerHTML = '';

    menuItems.forEach(item => {
        const menuItem = document.createElement('div');
        menuItem.className = 'menu-item';
        menuItem.innerHTML = `
            <div class="item-image">${item.emoji || '🍽️'}</div>
            <div class="item-info">
                <div class="item-name">${item.name}</div>
                <div class="item-category">${item.category}</div>
                <div class="item-description">${item.description}</div>
                <div class="item-price">$${item.price.toFixed(2)}</div>
                <button class="add-to-cart-btn" onclick="addToCart(${item.id})">Add to Cart</button>
            </div>
        `;
        menuGrid.appendChild(menuItem);
    });

    updateCartUI();
}

// Add item to cart
function addToCart(itemId) {
    const item = menuItems.find(i => i.id === itemId);
    if (!item) return;

    const cartItem = cart.find(i => i.id === itemId);
    
    if (cartItem) {
        cartItem.quantity += 1;
    } else {
        cart.push({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: 1
        });
    }

    saveCart();
    updateCartUI();
}

// Remove item from cart
function removeFromCart(itemId) {
    cart = cart.filter(item => item.id !== itemId);
    saveCart();
    updateCartUI();
}

// Update cart UI
function updateCartUI() {
    const cartCount = document.getElementById('cartCount');
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    const checkoutBtn = document.getElementById('checkoutBtn');

    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;

    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        checkoutBtn.disabled = true;
    } else {
        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-qty">Qty: ${item.quantity}</div>
                </div>
                <div class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
                <button class="cart-item-remove" onclick="removeFromCart(${item.id})">Remove</button>
            </div>
        `).join('');
        checkoutBtn.disabled = false;
    }

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotal.textContent = total.toFixed(2);
}

// Checkout
function checkout() {
    if (cart.length === 0) return;

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const itemsList = cart.map(item => `${item.quantity}x ${item.name}`).join(', ');

    const confirmMessage = document.getElementById('confirmMessage');
    confirmMessage.innerHTML = `
        <strong>Thank you for your order!</strong><br><br>
        Items: ${itemsList}<br>
        Total: $${total.toFixed(2)}<br><br>
        Your order will be prepared shortly.
    `;

    document.getElementById('confirmModal').classList.add('active');
    cart = [];
    saveCart();
    updateCartUI();
}

// Close confirmation modal
function closeConfirmModal() {
    document.getElementById('confirmModal').classList.remove('active');
}

// Render admin table
function renderAdminTable() {
    const itemsTable = document.getElementById('itemsTable');
    itemsTable.innerHTML = '';

    menuItems.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.name}</td>
            <td>${item.category}</td>
            <td>$${item.price.toFixed(2)}</td>
            <td>${item.description}</td>
            <td>
                <button class="edit-btn" onclick="editItem(${item.id})">Edit</button>
                <button class="delete-btn" onclick="deleteItem(${item.id})">Delete</button>
            </td>
        `;
        itemsTable.appendChild(row);
    });
}

// Open add item modal
function openAddItemModal() {
    document.getElementById('itemId').value = '';
    document.getElementById('itemForm').reset();
    document.getElementById('modalTitle').textContent = 'Add New Item';
    document.getElementById('itemModal').classList.add('active');
}

// Close item modal
function closeItemModal() {
    document.getElementById('itemModal').classList.remove('active');
    document.getElementById('itemForm').reset();
}

// Edit item
function editItem(itemId) {
    const item = menuItems.find(i => i.id === itemId);
    if (!item) return;

    document.getElementById('itemId').value = item.id;
    document.getElementById('itemName').value = item.name;
    document.getElementById('itemCategory').value = item.category;
    document.getElementById('itemPrice').value = item.price;
    document.getElementById('itemDescription').value = item.description;
    document.getElementById('modalTitle').textContent = 'Edit Item';
    document.getElementById('itemModal').classList.add('active');
}

// Save item (add or edit)
function saveItem(event) {
    event.preventDefault();

    const itemId = document.getElementById('itemId').value;
    const name = document.getElementById('itemName').value;
    const category = document.getElementById('itemCategory').value;
    const price = parseFloat(document.getElementById('itemPrice').value);
    const description = document.getElementById('itemDescription').value;

    if (itemId) {
        // Edit existing item
        const item = menuItems.find(i => i.id === parseInt(itemId));
        if (item) {
            item.name = name;
            item.category = category;
            item.price = price;
            item.description = description;
        }
    } else {
        // Add new item
        const newId = Math.max(...menuItems.map(i => i.id), 0) + 1;
        menuItems.push({
            id: newId,
            name: name,
            category: category,
            price: price,
            description: description,
            emoji: '🍽️'
        });
    }

    saveData();
    closeItemModal();
    renderAdminTable();
    renderMenu();
}

// Delete item
function deleteItem(itemId) {
    if (confirm('Are you sure you want to delete this item?')) {
        menuItems = menuItems.filter(i => i.id !== itemId);
        saveData();
        renderAdminTable();
        renderMenu();
    }
}

// Close modal when clicking outside of it
window.onclick = function(event) {
    const itemModal = document.getElementById('itemModal');
    const confirmModal = document.getElementById('confirmModal');
    
    if (event.target === itemModal) {
        closeItemModal();
    }
    if (event.target === confirmModal) {
        closeConfirmModal();
    }
}
