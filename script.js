
/* =====================================
   KILTA - SUPABASE CONNECTED WEBSITE
   Updated Version
===================================== */

// 1. SUPABASE CONNECTION

const db = window.kiltaSupabase;


// 2. IMAGE FALLBACKS

const RESTAURANT_FALLBACK =
    "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=900";

const FOOD_FALLBACK =
    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600";

function setImageFallback(img, fallback) {
    img.onerror = function () {
        this.onerror = null;
        this.src = fallback;
    };
}


// 3. HOMEPAGE ELEMENTS

const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");
const restaurantGrid = document.getElementById("restaurantGrid");
const categoryButtons = document.querySelectorAll(".category");
const noResults = document.getElementById("noResults");

const hero = document.querySelector(".hero");
const categoriesSection = document.getElementById("categoriesSection");
const restaurantsSection = document.getElementById("restaurants");
const footer = document.querySelector(".footer");


// 4. MENU ELEMENTS

const menuPage = document.getElementById("restaurantMenu");
const menuBanner = document.getElementById("menuBanner");
const menuName = document.getElementById("menuRestaurantName");
const menuDescription = document.getElementById("menuRestaurantDescription");
const menuRating = document.getElementById("menuRating");
const menuTime = document.getElementById("menuTime");
const foodGrid = document.getElementById("foodGrid");

const menuTabs = document.querySelectorAll(".menu-tab");
const emptyFoodMessage = document.getElementById("emptyFoodMessage");


// 5. CART ELEMENTS

const cartBar = document.getElementById("cartBar");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");
const cartModal = document.getElementById("cartModal");
const cartItems = document.getElementById("cartItems");
const finalCartTotal = document.getElementById("finalCartTotal");


// 6. VARIABLES

let restaurants = [];
let currentRestaurant = null;
let currentFoods = [];

let selectedCategory = "all";
let selectedMenuCategory = "all";

let cart = [];


// 7. HELPER FUNCTIONS

function normalize(value) {
    return String(value || "").toLowerCase().trim();
}

function formatPrice(value) {
    return "₹" + Number(value || 0).toFixed(0);
}

function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;

    return element;
}

// Supports both capitalized and lowercase database columns
function getRestaurantName(restaurant) {
    return restaurant.Name || restaurant.name || "";
}

function getRestaurantCategory(restaurant) {
    return restaurant.Category || restaurant.category || "";
}


// 8. LOAD RESTAURANTS FROM SUPABASE

async function loadRestaurants() {

    restaurantGrid.innerHTML = "<p>Loading Restaurants...</p>";

    try {

        const { data, error } = await db
            .from("restaurants")
            .select("*")
            .eq("is_active", true)
            .order("created_at", { ascending: false });

        if (error) throw error;

        restaurants = data || [];

        renderRestaurants();

    } catch (error) {

        console.error("Restaurant Loading Error:", error);

        restaurantGrid.innerHTML =
            "<p>Unable To Load Restaurants. Please Refresh.</p>";
    }
}


// 9. DISPLAY RESTAURANTS

function renderRestaurants() {

    restaurantGrid.innerHTML = "";

    const searchText = normalize(searchInput.value);

    const filteredRestaurants = restaurants.filter(restaurant => {

        const restaurantName = getRestaurantName(restaurant);
        const restaurantCategory = getRestaurantCategory(restaurant);

        const searchableText = normalize(
            restaurantName + " " +
            restaurant.description + " " +
            restaurantCategory
        );

        const matchesSearch = searchableText.includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            normalize(restaurantCategory) === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    filteredRestaurants.forEach(restaurant => {

        const restaurantName = getRestaurantName(restaurant);
        const restaurantCategory = getRestaurantCategory(restaurant);

        const card = createElement("div", "restaurant-card");

        card.dataset.category = normalize(restaurantCategory);
        card.style.cursor = "pointer";

        const img = createElement("img");

        img.src = restaurant.image_url || RESTAURANT_FALLBACK;
        img.alt = restaurantName || "Restaurant";
        img.loading = "lazy";

        setImageFallback(img, RESTAURANT_FALLBACK);

        const content = createElement("div", "card-content");

        const category = createElement(
            "small",
            "",
            String(restaurantCategory || "LOCAL FOOD").toUpperCase()
        );

        const name = createElement("h3", "", restaurantName || "Restaurant");

        const description = createElement(
            "p",
            "",
            restaurant.description || "Fresh food, made with love."
        );

        const cardFooter = createElement("div", "card-footer");

        const location = createElement(
            "span",
            "",
            restaurant.address || "Theog"
        );

        const timing = createElement("span", "", "Local Partner");

        cardFooter.append(location, timing);

        content.append(category, name, description, cardFooter);

        card.append(img, content);

        card.addEventListener("click", () => {
            openRestaurant(restaurant);
        });

        restaurantGrid.appendChild(card);
    });

    noResults.hidden = filteredRestaurants.length !== 0;
}


// 10. SEARCH

function filterRestaurants() {
    renderRestaurants();
}

searchButton.addEventListener("click", filterRestaurants);

searchInput.addEventListener("input", filterRestaurants);


// 11. HOMEPAGE CATEGORY FILTER

categoryButtons.forEach(button => {

    button.addEventListener("click", () => {

        categoryButtons.forEach(btn =>
            btn.classList.remove("active")
        );

        button.classList.add("active");

        selectedCategory = normalize(button.dataset.category);

        renderRestaurants();
    });
});


// 12. OPEN RESTAURANT

async function openRestaurant(restaurant) {

    currentRestaurant = restaurant;

    selectedMenuCategory = "all";

    cart = [];
    updateCart();

    menuName.textContent = getRestaurantName(restaurant) || "Restaurant";

    menuBanner.src = restaurant.image_url || RESTAURANT_FALLBACK;
    menuBanner.alt = getRestaurantName(restaurant) || "Restaurant Banner";

    setImageFallback(menuBanner, RESTAURANT_FALLBACK);

    menuDescription.textContent =
        restaurant.description || "Fresh food, made with love.";

    menuRating.textContent = "KILTA LOCAL PARTNER";

    menuTime.textContent = restaurant.address || "Theog";

    hero.hidden = true;
    categoriesSection.hidden = true;
    restaurantsSection.hidden = true;
    footer.hidden = true;

    menuPage.hidden = false;

    menuTabs.forEach(tab => {
        tab.classList.toggle(
            "active",
            tab.dataset.category === "all"
        );
    });

    await loadMenuItems(restaurant.id);

    window.scrollTo({ top: 0, behavior: "smooth" });
}


// 13. LOAD FOOD FROM SUPABASE

async function loadMenuItems(restaurantId) {

    foodGrid.innerHTML = "<p>Loading Menu...</p>";
    emptyFoodMessage.hidden = true;

    try {

        const { data, error } = await db
            .from("menu_items")
            .select("*")
            .eq("restaurant_id", restaurantId)
            .eq("is_available", true)
            .order("created_at", { ascending: true });

        if (error) throw error;

        currentFoods = data || [];

        renderFood();

    } catch (error) {

        console.error("Menu Loading Error:", error);

        foodGrid.innerHTML =
            "<p>Unable To Load Menu. Please Try Again.</p>";
    }
}


// 14. DISPLAY FOOD ITEMS

function renderFood() {

    foodGrid.innerHTML = "";

    const filteredFoods = currentFoods.filter(food => {

        return selectedMenuCategory === "all" ||
            normalize(food.category) === selectedMenuCategory;
    });

    filteredFoods.forEach(food => {

        const card = createElement("div", "food-card");

        const img = createElement("img");

        img.src = food.image_url || FOOD_FALLBACK;
        img.alt = food.name || "Food Item";
        img.loading = "lazy";

        setImageFallback(img, FOOD_FALLBACK);

        const details = createElement("div", "food-details");

        const name = createElement("h3", "", food.name || "Food Item");

        const description = createElement(
            "p",
            "",
            food.description || ""
        );

        const bottom = createElement("div", "food-bottom");

        const price = createElement(
            "span",
            "food-price",
            formatPrice(food.price)
        );

        const addButton = createElement(
            "button",
            "add-food-button",
            "ADD +"
        );

        addButton.addEventListener("click", () => {
            addToCart(food);
        });

        bottom.append(price, addButton);

        details.append(name, description, bottom);

        card.append(img, details);

        foodGrid.appendChild(card);
    });

    emptyFoodMessage.hidden = filteredFoods.length !== 0;
}


// 15. MENU CATEGORY FILTER

menuTabs.forEach(tab => {

    tab.addEventListener("click", () => {

        menuTabs.forEach(button =>
            button.classList.remove("active")
        );

        tab.classList.add("active");

        selectedMenuCategory = normalize(tab.dataset.category);

        renderFood();
    });
});


// 16. ADD TO CART

function addToCart(food) {

    const existingItem = cart.find(
        item => item.id === food.id
    );

    if (existingItem) {

        existingItem.quantity++;

    } else {

        cart.push({
            id: food.id,
            name: food.name,
            price: Number(food.price),
            image_url: food.image_url,
            quantity: 1
        });
    }

    updateCart();
}


// 17. UPDATE CART

function updateCart() {

    const totalItems = cart.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    const totalPrice = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    cartCount.textContent = `${totalItems} Items`;

    cartTotal.textContent = formatPrice(totalPrice);

    finalCartTotal.textContent = formatPrice(totalPrice);

    cartBar.hidden = totalItems === 0;

    renderCartItems();
}


// 18. DISPLAY CART ITEMS

function renderCartItems() {

    cartItems.innerHTML = "";

    if (cart.length === 0) {

        cartItems.textContent = "Your cart is empty.";
        return;
    }

    cart.forEach(item => {

        const row = createElement("div", "cart-item");

        const details = createElement("div");

        const name = createElement("h4", "", item.name);

        const price = createElement(
            "small",
            "",
            formatPrice(item.price) + " each"
        );

        details.append(name, price);

        const controls = createElement("div", "quantity-controls");

        const minus = createElement("button", "minus", "−");

        const quantity = createElement(
            "strong",
            "",
            String(item.quantity)
        );

        const plus = createElement("button", "plus", "+");

        minus.addEventListener("click", () => {
            changeQuantity(item.id, -1);
        });

        plus.addEventListener("click", () => {
            changeQuantity(item.id, 1);
        });

        controls.append(minus, quantity, plus);

        row.append(details, controls);

        cartItems.appendChild(row);
    });
}


// 19. CHANGE QUANTITY

function changeQuantity(id, change) {

    const item = cart.find(food => food.id === id);

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {

        cart = cart.filter(food => food.id !== id);
    }

    updateCart();
}


// 20. OPEN CART

document.getElementById("viewCartButton")
    .addEventListener("click", () => {

        cartModal.hidden = false;
    });


// 21. CLOSE CART

document.getElementById("closeCart")
    .addEventListener("click", () => {

        cartModal.hidden = true;
    });


// 22. CONTINUE SHOPPING

document.getElementById("continueShopping")
    .addEventListener("click", () => {

        cartModal.hidden = true;
    });


// 23. BACK TO RESTAURANTS

document.getElementById("backToRestaurants")
    .addEventListener("click", () => {

        menuPage.hidden = true;

        hero.hidden = false;
        categoriesSection.hidden = false;
        restaurantsSection.hidden = false;
        footer.hidden = false;

        window.scrollTo({ top: 0, behavior: "smooth" });
    });


// 24. LOGIN BUTTON

// 24. CUSTOMER LOGIN / ACCOUNT BUTTON

const loginButton = document.querySelector(".login-btn");

async function checkCustomerSession() {
    const { data: { session } } = await db.auth.getSession();

    loginButton.textContent = session ? "My Account" : "Login";
}

checkCustomerSession();

db.auth.onAuthStateChange((event, session) => {
    loginButton.textContent = session ? "My Account" : "Login";
});

loginButton.addEventListener("click", async () => {
    const { data: { session } } = await db.auth.getSession();

    if (session) {
        window.location.href = "customer-dashboard.html";
    } else {
        window.location.href = "customer-login.html";
    }
});

// 25. START WEBSITE

loadRestaurants();

console.log("KILTA Supabase System Loaded!");
const checkoutButton = document.getElementById("checkoutButton");

if (checkoutButton) {
    checkoutButton.addEventListener("click", () => {
        if (!cart.length) {
            alert("Your cart is empty!");
            return;
        }

        sessionStorage.setItem("kiltaCart", JSON.stringify(cart));

        sessionStorage.setItem("kiltaRestaurant", JSON.stringify({
            id: currentRestaurant.id,
            name: getRestaurantName(currentRestaurant)
        }));

        window.location.href = "checkout.html";
    });
}