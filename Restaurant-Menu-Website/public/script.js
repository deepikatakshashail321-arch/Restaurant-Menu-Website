let foods = [];
let cart = [];
let selectedCategory = "All";

const foodContainer = document.getElementById("food-container");
const adminList = document.getElementById("admin-list");
const foodForm = document.getElementById("food-form");
const formMessage = document.getElementById("form-message");

async function apiRequest(url, options = {}) {
  const response = await fetch(url, options);
  const result = await response.json();
  if (!response.ok) throw new Error(result.message || "Request failed");
  return result;
}

async function loadFoods() {
  try {
    foods = await apiRequest("/api/foods");
    displayFoods();
    displayAdminFoods();
  } catch (error) {
    foodContainer.textContent = "Unable to load the menu. Please refresh the page.";
  }
}

function displayFoods() {
  const search = document.getElementById("search").value.trim().toLowerCase();
  const filtered = foods.filter(food => {
    const matchesSearch = food.name.toLowerCase().includes(search) ||
      food.category.toLowerCase().includes(search);
    const matchesCategory = selectedCategory === "All" ||
      food.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  foodContainer.replaceChildren();
  if (!filtered.length) {
    const empty = document.createElement("p");
    empty.textContent = "No food items found.";
    foodContainer.appendChild(empty);
    return;
  }

  filtered.forEach(food => {
    const card = document.createElement("article");
    card.className = "food-card";

    const image = document.createElement("img");
    image.src = food.image || "https://placehold.co/600x400?text=Food";
    image.alt = food.name;
    image.loading = "lazy";
    image.onerror = () => { image.src = "https://placehold.co/600x400?text=Food"; };

    const info = document.createElement("div");
    info.className = "food-info";

    const offer = document.createElement("p");
    offer.className = "offer";
    offer.textContent = food.offer || "";

    const name = document.createElement("h3");
    name.textContent = food.name;

    const description = document.createElement("p");
    description.textContent = food.description || "";

    const price = document.createElement("h4");
    price.textContent = `₹${Number(food.price).toFixed(2)}`;

    const addButton = document.createElement("button");
    addButton.textContent = "Add to Cart";
    addButton.addEventListener("click", () => addToCart(food));

    info.append(offer, name, description, price, addButton);
    card.append(image, info);
    foodContainer.appendChild(card);
  });
}

document.getElementById("search").addEventListener("input", displayFoods);

document.querySelectorAll(".category-button").forEach(button => {
  button.addEventListener("click", () => {
    selectedCategory = button.dataset.category;
    document.querySelectorAll(".category-button").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    displayFoods();
  });
});

function addToCart(food) {
  const existing = cart.find(item => item.id === food.id);
  if (existing) existing.quantity += 1;
  else cart.push({ ...food, quantity: 1 });
  updateCartCount();
  alert(`${food.name} added to cart.`);
}

function updateCartCount() {
  const count = cart.reduce((total, item) => total + item.quantity, 0);
  document.getElementById("cart-count").textContent = count;
}

function showCart() {
  if (!cart.length) return alert("Your cart is empty.");
  const lines = cart.map(item =>
    `${item.name} x ${item.quantity} = ₹${(item.price * item.quantity).toFixed(2)}`
  );
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  alert(`YOUR CART\n\n${lines.join("\n")}\n\nTotal: ₹${total.toFixed(2)}`);
}

document.getElementById("cart-button").addEventListener("click", showCart);

foodForm.addEventListener("submit", async event => {
  event.preventDefault();
  formMessage.textContent = "";

  const editId = document.getElementById("edit-id").value;
  const food = {
    name: document.getElementById("name").value.trim(),
    category: document.getElementById("category").value,
    description: document.getElementById("description").value.trim(),
    price: Number(document.getElementById("price").value),
    image: document.getElementById("image").value.trim(),
    offer: document.getElementById("offer").value.trim()
  };

  try {
    const result = await apiRequest(editId ? `/api/foods/${editId}` : "/api/foods", {
      method: editId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(food)
    });
    formMessage.textContent = result.message;
    resetFoodForm();
    await loadFoods();
  } catch (error) {
    formMessage.textContent = error.message;
  }
});

function displayAdminFoods() {
  adminList.replaceChildren();
  foods.forEach(food => {
    const row = document.createElement("div");
    row.className = "admin-item";

    const details = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = food.name;
    const description = document.createElement("p");
    description.textContent = `${food.category} | ₹${Number(food.price).toFixed(2)}`;
    details.append(name, description);

    const actions = document.createElement("div");
    actions.className = "admin-actions";

    const edit = document.createElement("button");
    edit.className = "edit-btn";
    edit.textContent = "Edit";
    edit.addEventListener("click", () => editFood(food));

    const remove = document.createElement("button");
    remove.className = "delete-btn";
    remove.textContent = "Delete";
    remove.addEventListener("click", () => deleteFood(food.id));

    actions.append(edit, remove);
    row.append(details, actions);
    adminList.appendChild(row);
  });
}

function editFood(food) {
  document.getElementById("edit-id").value = food.id;
  document.getElementById("name").value = food.name;
  document.getElementById("category").value = food.category;
  document.getElementById("description").value = food.description || "";
  document.getElementById("price").value = food.price;
  document.getElementById("image").value = food.image || "";
  document.getElementById("offer").value = food.offer || "";
  document.getElementById("submit-btn").textContent = "Update Food Item";
  document.getElementById("cancel-edit").hidden = false;
  formMessage.textContent = "";
  document.getElementById("admin").scrollIntoView({ behavior: "smooth" });
}

function resetFoodForm() {
  foodForm.reset();
  document.getElementById("edit-id").value = "";
  document.getElementById("submit-btn").textContent = "Add Food Item";
  document.getElementById("cancel-edit").hidden = true;
}

document.getElementById("cancel-edit").addEventListener("click", resetFoodForm);

async function deleteFood(id) {
  if (!confirm("Are you sure you want to delete this food item?")) return;
  try {
    const result = await apiRequest(`/api/foods/${id}`, { method: "DELETE" });
    cart = cart.filter(item => item.id !== id);
    updateCartCount();
    formMessage.textContent = result.message;
    await loadFoods();
  } catch (error) {
    alert(error.message);
  }
}

loadFoods();