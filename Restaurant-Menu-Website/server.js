const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

const publicDir = path.join(__dirname, "public");
const dataDir = path.join(__dirname, "data");
const dataFile = path.join(dataDir, "foods.json");

app.use(express.json());
app.use(express.static(publicDir));

if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
if (!fs.existsSync(dataFile)) fs.writeFileSync(dataFile, "[]", "utf8");

function getFoods() {
  try {
    return JSON.parse(fs.readFileSync(dataFile, "utf8"));
  } catch {
    return [];
  }
}

function saveFoods(foods) {
  fs.writeFileSync(dataFile, JSON.stringify(foods, null, 2), "utf8");
}

app.get("/api/foods", (req, res) => {
  res.json(getFoods());
});

app.post("/api/foods", (req, res) => {
  const { name, category, description = "", price, image = "", offer = "" } = req.body;
  if (typeof name !== "string" || !name.trim() ||
      typeof category !== "string" || !category.trim() ||
      typeof price !== "number" || !Number.isFinite(price) || price < 0) {
    return res.status(400).json({ message: "Enter a valid name, category and price." });
  }

  const foods = getFoods();
  const newFood = {
    id: Date.now(),
    name: name.trim(),
    category: category.trim(),
    description: String(description),
    price,
    image: String(image),
    offer: String(offer)
  };
  foods.push(newFood);
  saveFoods(foods);
  res.status(201).json({ message: "Food item added successfully.", food: newFood });
});

app.put("/api/foods/:id", (req, res) => {
  const foods = getFoods();
  const id = Number(req.params.id);
  const index = foods.findIndex(food => food.id === id);
  if (index === -1) return res.status(404).json({ message: "Food item not found." });

  const { name, category, description = "", price, image = "", offer = "" } = req.body;
  if (typeof name !== "string" || !name.trim() ||
      typeof category !== "string" || !category.trim() ||
      typeof price !== "number" || !Number.isFinite(price) || price < 0) {
    return res.status(400).json({ message: "Enter a valid name, category and price." });
  }

  foods[index] = {
    id,
    name: name.trim(),
    category: category.trim(),
    description: String(description),
    price,
    image: String(image),
    offer: String(offer)
  };
  saveFoods(foods);
  res.json({ message: "Food item updated successfully." });
});

app.delete("/api/foods/:id", (req, res) => {
  const foods = getFoods();
  const updatedFoods = foods.filter(food => food.id !== Number(req.params.id));
  if (updatedFoods.length === foods.length) {
    return res.status(404).json({ message: "Food item not found." });
  }
  saveFoods(updatedFoods);
  res.json({ message: "Food item deleted successfully." });
});

app.listen(PORT, () => {
  console.log(`Restaurant Menu Website running at http://localhost:${PORT}`);
});