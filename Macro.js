
/* =====================================
   JAYTRACKS - FREE MACRO TRACKER
   Open Food Facts API
   ===================================== */

const STORAGE_KEY = "jaytracksMacroMeals";

const API_URL =
    "https://world.openfoodfacts.org/cgi/search.pl";

// =====================================
// HTML ELEMENTS
// =====================================

const foodImage = document.getElementById("foodImage");
const imagePreview = document.getElementById("imagePreview");

const foodSearch = document.getElementById("foodSearch");
const searchFoodButton = document.getElementById("searchFoodButton");
const foodSearchMessage = document.getElementById("foodSearchMessage");
const foodSearchResults = document.getElementById("foodSearchResults");

const foodName = document.getElementById("foodName");
const servingGrams = document.getElementById("servingGrams");
const servingSize = document.getElementById("servingSize");

const protein = document.getElementById("protein");
const carbs = document.getElementById("carbs");
const fat = document.getElementById("fat");
const calories = document.getElementById("calories");

const saveMealButton = document.getElementById("saveMeal");

const totalProtein = document.getElementById("totalProtein");
const totalCarbs = document.getElementById("totalCarbs");
const totalFat = document.getElementById("totalFat");
const totalCalories = document.getElementById("totalCalories");

const historyDate = document.getElementById("historyDate");
const clearSearchButton = document.getElementById("clearSearch");
const searchMessage = document.getElementById("searchMessage");

const mealHistory = document.getElementById("mealHistory");
const emptyMessage = document.getElementById("emptyMessage");

const mealDate = document.getElementById("mealDate");

let currentPreviewURL = null;
let selectedFoodNutrition = null;

// =====================================
// DATE HELPERS
// =====================================

function getLocalDate(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatDate(dateString) {
    const date = new Date(`${dateString}T12:00:00`);

    return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric"
    });
}

if (mealDate) {
    mealDate.value = getLocalDate();
}

// =====================================
// LOAD AND SAVE MEALS
// =====================================

function loadMeals() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "[]"
        );

        return Array.isArray(saved) ? saved : [];

    } catch (error) {
        console.error("Unable to load meals:", error);
        return [];
    }
}

function saveMeals(meals) {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(meals)
    );
}

// =====================================
// IMAGE PREVIEW
// =====================================

function clearImagePreview() {
    if (currentPreviewURL) {
        URL.revokeObjectURL(currentPreviewURL);
        currentPreviewURL = null;
    }

    imagePreview.removeAttribute("src");
    imagePreview.hidden = true;
}

if (foodImage) {
    foodImage.addEventListener("change", function () {

        const file = this.files?.[0];

        clearImagePreview();

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            alert("Please choose a JPG, PNG, or WEBP picture.");
            this.value = "";
            return;
        }

        if (file.size > 8 * 1024 * 1024) {
            alert("Please choose a picture smaller than 8 MB.");
            this.value = "";
            return;
        }

        currentPreviewURL = URL.createObjectURL(file);

        imagePreview.onload = () => {
            imagePreview.hidden = false;
        };

        imagePreview.src = currentPreviewURL;
    });
}

// =====================================
// FOOD SEARCH
// =====================================

function showSearchMessage(message) {
    foodSearchMessage.textContent = message;
}

async function searchFood() {

    const query = foodSearch.value.trim();

    if (!query) {
        showSearchMessage("Please enter a food name.");
        return;
    }

    searchFoodButton.disabled = true;
    searchFoodButton.textContent = "Searching...";

    foodSearchResults.innerHTML = "";

    showSearchMessage("Searching the food database...");

    try {

        const params = new URLSearchParams({
            search_terms: query,
            search_simple: "1",
            action: "process",
            json: "1",
            page_size: "20",
            fields: "product_name,brands,quantity,nutriments,code"
        });

        const response = await fetch(
            `${API_URL}?${params.toString()}`
        );

        if (!response.ok) {
            throw new Error("Unable to connect to the food database.");
        }

        const data = await response.json();

        const products = Array.isArray(data.products)
            ? data.products
            : [];

        const validProducts = products.filter(product => {

            const nutrients = product.nutriments || {};

            return (
                product.product_name &&
                hasNutrient(nutrients, "proteins") &&
                hasNutrient(nutrients, "carbohydrates") &&
                hasNutrient(nutrients, "fat")
            );
        });

        if (validProducts.length === 0) {
            showSearchMessage(
                "No matching foods with complete nutrition information. Try another search."
            );

            return;
        }

        showSearchMessage(
            `Found ${validProducts.length} matching foods. Select one below.`
        );

        validProducts.forEach(product => {
            createFoodResult(product);
        });

    } catch (error) {

        console.error("Food search error:", error);

        showSearchMessage(
            "Food search failed. Check your internet connection and try again."
        );

    } finally {

        searchFoodButton.disabled = false;
        searchFoodButton.textContent = "Search Food";
    }
}

if (searchFoodButton) {
    searchFoodButton.addEventListener("click", searchFood);
}

if (foodSearch) {
    foodSearch.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            searchFood();
        }
    });
}

// =====================================
// NUTRITION HELPERS
// =====================================

function hasNutrient(nutrients, name) {

    const value = nutrients[`${name}_100g`];

    return (
        value !== undefined &&
        value !== null &&
        Number.isFinite(Number(value))
    );
}

function getCalories(nutrients) {

    const kcal = Number(nutrients["energy-kcal_100g"]);

    if (Number.isFinite(kcal) && kcal >= 0) {
        return kcal;
    }

    const energy = Number(nutrients["energy_100g"]);

    if (Number.isFinite(energy) && energy >= 0) {
        return energy / 4.184;
    }

    return 0;
}

function getProductNutrition(product) {

    const nutrients = product.nutriments || {};

    return {
        protein: Number(nutrients.proteins_100g),
        carbs: Number(nutrients.carbohydrates_100g),
        fat: Number(nutrients.fat_100g),
        calories: getCalories(nutrients)
    };
}

// =====================================
// DISPLAY FOOD RESULTS
// =====================================

function createFoodResult(product) {

    const card = document.createElement("div");
    card.className = "food-result";

    const info = document.createElement("div");
    info.className = "food-result-info";

    const title = document.createElement("strong");
    title.textContent = product.product_name;

    const brand = document.createElement("small");

    brand.textContent =
        product.brands || "Food database entry";

    info.append(title, brand);

    const selectButton = document.createElement("button");

    selectButton.type = "button";
    selectButton.textContent = "Select";

    selectButton.addEventListener("click", () => {
        selectFood(product);
    });

    card.append(info, selectButton);

    foodSearchResults.appendChild(card);
}

// =====================================
// SELECT FOOD
// =====================================

function selectFood(product) {

    selectedFoodNutrition = getProductNutrition(product);

    foodName.value = product.product_name;

    servingGrams.value = 100;

    servingSize.value = "100 g";

    calculateNutrition();

    showSearchMessage(
        `Selected: ${product.product_name}. Adjust your serving size below.`
    );

    document.querySelector(".meal-form")?.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// =====================================
// CALCULATE NUTRITION
// =====================================

function calculateNutrition() {

    if (!selectedFoodNutrition) return;

    const grams = Number(servingGrams.value);

    if (!Number.isFinite(grams) || grams <= 0) {
        return;
    }

    const multiplier = grams / 100;

    protein.value = (
        selectedFoodNutrition.protein * multiplier
    ).toFixed(1);

    carbs.value = (
        selectedFoodNutrition.carbs * multiplier
    ).toFixed(1);

    fat.value = (
        selectedFoodNutrition.fat * multiplier
    ).toFixed(1);

    calories.value = Math.round(
        selectedFoodNutrition.calories * multiplier
    );

    servingSize.value = `${grams} g`;
}

if (servingGrams) {

    servingGrams.addEventListener("input", calculateNutrition);
}

// =====================================
// GET MEAL DATE
// =====================================

function getMealDate() {
    return mealDate?.value || getLocalDate();
}

// =====================================
// SAVE MEAL
// =====================================

function saveMeal() {

    const name = foodName.value.trim();
    const serving = servingSize.value.trim();

    const proteinValue = Number(protein.value);
    const carbsValue = Number(carbs.value);
    const fatValue = Number(fat.value);
    const caloriesValue = Number(calories.value);

    if (!name || !serving) {
        alert("Please enter the food name and serving size.");
        return;
    }

    const values = [
        proteinValue,
        carbsValue,
        fatValue,
        caloriesValue
    ];

    if (
        values.some(value =>
            !Number.isFinite(value) || value < 0
        )
    ) {
        alert("Please enter valid nutrition values.");
        return;
    }

    const meal = {
        id: Date.now().toString(),
        date: getMealDate(),
        foodName: name,
        servingSize: serving,
        protein: proteinValue,
        carbs: carbsValue,
        fat: fatValue,
        calories: caloriesValue,
        createdAt: new Date().toISOString()
    };

    const meals = loadMeals();

    meals.push(meal);

    meals.sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt)
    );

    saveMeals(meals);

    clearMealForm();

    updateDashboard();
    renderHistory();

    alert("Meal saved successfully!");
}

if (saveMealButton) {
    saveMealButton.addEventListener("click", saveMeal);
}

// =====================================
// CLEAR FORM
// =====================================

function clearMealForm() {

    foodName.value = "";
    servingGrams.value = "100";
    servingSize.value = "";

    protein.value = "";
    carbs.value = "";
    fat.value = "";
    calories.value = "";

    foodSearch.value = "";
    foodSearchResults.innerHTML = "";

    if (foodImage) {
        foodImage.value = "";
    }

    clearImagePreview();

    selectedFoodNutrition = null;

    showSearchMessage("");
}

// =====================================
// UPDATE DAILY NUTRITION
// =====================================

function updateDashboard() {

    const meals = loadMeals();
    const selectedDate = getMealDate();

    const dailyMeals = meals.filter(meal =>
        meal.date === selectedDate
    );

    const totals = dailyMeals.reduce((result, meal) => {

        result.protein += Number(meal.protein) || 0;
        result.carbs += Number(meal.carbs) || 0;
        result.fat += Number(meal.fat) || 0;
        result.calories += Number(meal.calories) || 0;

        return result;

    }, {
        protein: 0,
        carbs: 0,
        fat: 0,
        calories: 0
    });

    totalProtein.textContent = totals.protein.toFixed(1);
    totalCarbs.textContent = totals.carbs.toFixed(1);
    totalFat.textContent = totals.fat.toFixed(1);
    totalCalories.textContent = Math.round(totals.calories);
}

// =====================================
// RENDER MEAL HISTORY
// =====================================

function renderHistory() {

    const meals = loadMeals();

    const selectedDate = historyDate.value;

    const filteredMeals = selectedDate
        ? meals.filter(meal => meal.date === selectedDate)
        : meals;

    mealHistory.innerHTML = "";

    searchMessage.textContent = selectedDate
        ? `Showing meals for ${formatDate(selectedDate)}`
        : "Showing all meal records";

    emptyMessage.style.display =
        filteredMeals.length === 0 ? "block" : "none";

    filteredMeals.forEach(meal => {

        const card = document.createElement("div");
        card.className = "meal-history-card";

        const details = document.createElement("div");
        details.className = "meal-details";

        const title = document.createElement("h3");
        title.textContent = meal.foodName;

        const date = document.createElement("p");
        date.textContent = formatDate(meal.date);

        const serving = document.createElement("p");
        serving.textContent = `Serving: ${meal.servingSize}`;

        const nutrition = document.createElement("p");

        nutrition.textContent =
            `Protein: ${meal.protein}g | ` +
            `Carbs: ${meal.carbs}g | ` +
            `Fat: ${meal.fat}g | ` +
            `Calories: ${meal.calories} kcal`;

        details.append(title, date, serving, nutrition);

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.className = "delete-meal";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            deleteMeal(meal.id);
        });

        card.append(details, deleteButton);

        mealHistory.appendChild(card);
    });
}

// =====================================
// DELETE MEAL
// =====================================

function deleteMeal(id) {

    if (!confirm("Are you sure you want to delete this meal?")) {
        return;
    }

    const meals = loadMeals();

    saveMeals(
        meals.filter(meal => meal.id !== id)
    );

    updateDashboard();
    renderHistory();
}

// =====================================
// SEARCH HISTORY
// =====================================

if (historyDate) {
    historyDate.addEventListener("change", renderHistory);
}

// =====================================
// SHOW ALL RECORDS
// =====================================

if (clearSearchButton) {

    clearSearchButton.addEventListener("click", () => {

        historyDate.value = "";

        renderHistory();
    });
}

// =====================================
// UPDATE WHEN DATE CHANGES
// =====================================

if (mealDate) {
    mealDate.addEventListener("change", updateDashboard);
}

// =====================================
// INITIALIZE
// =====================================

updateDashboard();
renderHistory();

// =====================================
// SERVICE WORKER
// =====================================

if ("serviceWorker" in navigator) {

    window.addEventListener("load", () => {

        navigator.serviceWorker.register("./sw.js")
            .then(registration => {
                console.log(
                    "JayTracks service worker registered:",
                    registration.scope
                );
            })
            .catch(error => {
                console.error(
                    "Service worker registration failed:",
                    error
                );
            });
    });
}
