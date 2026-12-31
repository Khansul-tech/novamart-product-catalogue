const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const sortSelect = document.getElementById("sortSelect");
const productCount = document.getElementById("productCount");
const noProducts = document.getElementById("noProducts");

const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const cartCount = document.getElementById("cartCount");
const cartItemsCount = document.getElementById("cartItemsCount");
const clearCartBtn = document.getElementById("clearCartBtn");

let products = [];
let cart = JSON.parse(localStorage.getItem("novamartCart")) || [];

// LOAD PRODUCTS FROM JSON
async function loadProducts() {
    try {
        const response = await fetch("products.json");

        if (!response.ok) {
            throw new Error("Products file could not be loaded");
        }

        products = await response.json();

        loadCategories();
        displayProducts();

    } catch (error) {
        productGrid.innerHTML = `
            <div class="empty-message">
                <h3>⚠️ Unable to load products</h3>
                <p>Please check products.json and use Live Server.</p>
            </div>
        `;

        console.error(error);
    }
}

// LOAD CATEGORY OPTIONS
function loadCategories() {
    const categories = [...new Set(products.map(product => product.category))];

    categories.forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;

        categoryFilter.appendChild(option);
    });
}

// DISPLAY PRODUCTS
function displayProducts() {
    let filteredProducts = [...products];

    const searchText = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;
    const sortValue = sortSelect.value;

    // SEARCH
    filteredProducts = filteredProducts.filter(product =>
        product.name.toLowerCase().includes(searchText)
    );

    // CATEGORY FILTER
    if (selectedCategory !== "all") {
        filteredProducts = filteredProducts.filter(product =>
            product.category === selectedCategory
        );
    }

    // SORT
    if (sortValue === "low") {
        filteredProducts.sort((a, b) => a.price - b.price);
    }

    if (sortValue === "high") {
        filteredProducts.sort((a, b) => b.price - a.price);
    }

    if (sortValue === "rating") {
        filteredProducts.sort((a, b) => b.rating - a.rating);
    }

    // UPDATE PRODUCT COUNT
    productCount.textContent = `${filteredProducts.length} products found`;

    // EMPTY MESSAGE
    if (filteredProducts.length === 0) {
        productGrid.innerHTML = "";
        noProducts.classList.remove("hidden");
        return;
    }

    noProducts.classList.add("hidden");

    // CREATE PRODUCT CARDS
    productGrid.innerHTML = filteredProducts.map(product => `
        <div class="product-card">

            <div class="product-image">
                <img
                    src="${product.image}"
                    alt="${product.name}"
                    loading="lazy"
                    onerror="this.onerror=null;this.src='https://placehold.co/400x300/e9e4f5/7c3aed?text=NovaMart';"
                >

                <span class="category-tag">
                    ${product.category}
                </span>
            </div>

            <div class="product-info">

                <h3>${product.name}</h3>

                <div class="rating">
                    ⭐ ${product.rating}
                    <span>/ 5</span>
                </div>

                <div class="product-bottom">

                    <span class="price">
                        ₹${product.price.toLocaleString("en-IN")}
                    </span>

                    <button
                        class="add-btn"
                        onclick="addToCart(${product.id})"
                    >
                        + Add
                    </button>

                </div>

            </div>
        </div>
    `).join("");
}

// ADD TO CART
function addToCart(productId) {
    const product = products.find(item => item.id === productId);

    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }

    saveCart();
    displayCart();
}

// CHANGE QUANTITY
function changeQuantity(productId, amount) {
    const item = cart.find(item => item.id === productId);

    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        cart = cart.filter(item => item.id !== productId);
    }

    saveCart();
    displayCart();
}

// REMOVE ITEM
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);

    saveCart();
    displayCart();
}

// SAVE CART TO LOCAL STORAGE
function saveCart() {
    localStorage.setItem("novamartCart", JSON.stringify(cart));
}

// DISPLAY CART
function displayCart() {
    let total = 0;
    let totalItems = 0;

    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="cart-empty">
                <span>🛍️</span>
                <h3>Your cart is empty</h3>
                <p>Add some products to start shopping!</p>
            </div>
        `;
    } else {
        cartItems.innerHTML = cart.map(item => {

            const itemTotal = item.price * item.quantity;

            total += itemTotal;
            totalItems += item.quantity;

            return `
                <div class="cart-item">

                    <img
                        src="${item.image}"
                        alt="${item.name}"
                        onerror="this.onerror=null;this.src='https://placehold.co/100x100/e9e4f5/7c3aed?text=Product';"
                    >

                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <p>₹${item.price.toLocaleString("en-IN")}</p>
                    </div>

                    <div class="quantity-controls">

                        <button onclick="changeQuantity(${item.id}, -1)">
                            −
                        </button>

                        <span>${item.quantity}</span>

                        <button onclick="changeQuantity(${item.id}, 1)">
                            +
                        </button>

                    </div>

                    <button
                        class="remove-btn"
                        onclick="removeFromCart(${item.id})"
                    >
                        Remove
                    </button>

                </div>
            `;
        }).join("");
    }

    cartTotal.textContent = `₹${total.toLocaleString("en-IN")}`;
    cartCount.textContent = totalItems;
    cartItemsCount.textContent = `${totalItems} Items`;
}

// CLEAR CART
clearCartBtn.addEventListener("click", () => {
    if (cart.length === 0) return;

    cart = [];

    saveCart();
    displayCart();
});

// SEARCH EVENT
searchInput.addEventListener("input", displayProducts);

// FILTER EVENT
categoryFilter.addEventListener("change", displayProducts);

// SORT EVENT
sortSelect.addEventListener("change", displayProducts);

// INITIALIZE
loadProducts();
displayCart();