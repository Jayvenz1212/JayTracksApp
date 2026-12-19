
/* =====================================
   JAYTRACKS - MACRO TRACKER
   MEAL HISTORY + SHARED DATE SYNC
   ===================================== */

const STORAGE_KEY = "jaytracksMacroMeals";

/* =====================================
   FOOD DATABASE
   Nutrition estimates per 100 grams
   ===================================== */

const foodDatabase = [
    { name: "Cooked White Rice", protein: 2.7, carbs: 28, fat: 0.3, calories: 130 },
    { name: "Brown Rice, Cooked", protein: 2.6, carbs: 23, fat: 0.9, calories: 111 },
    { name: "Fried Rice", protein: 4, carbs: 28, fat: 5, calories: 175 },
    { name: "Oatmeal, Cooked", protein: 2.5, carbs: 12, fat: 1.4, calories: 71 },

    { name: "Chicken Breast, Cooked", protein: 31, carbs: 0, fat: 3.6, calories: 165 },
    { name: "Chicken Thigh, Cooked", protein: 26, carbs: 0, fat: 10.9, calories: 209 },
    { name: "Chicken Drumstick, Cooked", protein: 28, carbs: 0, fat: 5, calories: 172 },
    { name: "Fried Chicken", protein: 25, carbs: 8, fat: 14, calories: 260 },

    { name: "Whole Egg, Boiled", protein: 12.6, carbs: 1.1, fat: 10.6, calories: 155 },
    { name: "Fried Egg", protein: 13, carbs: 1, fat: 14, calories: 196 },
    { name: "Scrambled Egg", protein: 10, carbs: 2, fat: 15, calories: 180 },

    { name: "Tilapia, Cooked", protein: 26, carbs: 0, fat: 2.7, calories: 128 },
    { name: "Tuna, Canned in Water", protein: 25.5, carbs: 0, fat: 0.8, calories: 116 },
    { name: "Salmon, Cooked", protein: 25, carbs: 0, fat: 13, calories: 206 },
    { name: "Bangus, Cooked", protein: 23, carbs: 0, fat: 12, calories: 200 },
    { name: "Shrimp, Cooked", protein: 24, carbs: 0.2, fat: 0.3, calories: 99 },

    { name: "Pork, Lean, Cooked", protein: 27, carbs: 0, fat: 14, calories: 242 },
    { name: "Ground Beef, Cooked", protein: 26, carbs: 0, fat: 15, calories: 250 },
    { name: "Beef Steak, Cooked", protein: 27, carbs: 0, fat: 12, calories: 217 },
    { name: "Pork Belly, Cooked", protein: 9, carbs: 0, fat: 53, calories: 518 },

    { name: "Banana", protein: 1.1, carbs: 22.8, fat: 0.3, calories: 89 },
    { name: "Apple", protein: 0.3, carbs: 13.8, fat: 0.2, calories: 52 },
    { name: "Mango", protein: 0.8, carbs: 15, fat: 0.4, calories: 60 },
    { name: "Orange", protein: 0.9, carbs: 11.8, fat: 0.1, calories: 47 },
    { name: "Watermelon", protein: 0.6, carbs: 7.6, fat: 0.2, calories: 30 },
    { name: "Pineapple", protein: 0.5, carbs: 13.1, fat: 0.1, calories: 50 },
    { name: "Papaya", protein: 0.5, carbs: 10.8, fat: 0.3, calories: 43 },

    { name: "Broccoli, Cooked", protein: 2.4, carbs: 7.2, fat: 0.4, calories: 35 },
    { name: "Carrots", protein: 0.9, carbs: 9.6, fat: 0.2, calories: 41 },
    { name: "Cucumber", protein: 0.7, carbs: 3.6, fat: 0.1, calories: 15 },
    { name: "Tomato", protein: 0.9, carbs: 3.9, fat: 0.2, calories: 18 },
    { name: "Lettuce", protein: 1.4, carbs: 2.9, fat: 0.2, calories: 15 },
    { name: "Potato, Boiled", protein: 1.9, carbs: 20.1, fat: 0.1, calories: 87 },
    { name: "Sweet Potato, Cooked", protein: 2, carbs: 20.7, fat: 0.2, calories: 90 },

    { name: "Tofu", protein: 8, carbs: 2, fat: 4.8, calories: 76 },
    { name: "White Bread", protein: 9, carbs: 49, fat: 3.2, calories: 265 },
    { name: "Whole Wheat Bread", protein: 13, carbs: 43, fat: 4.2, calories: 247 },
    { name: "Fresh Milk", protein: 3.3, carbs: 4.8, fat: 3.3, calories: 61 },
    { name: "Cheddar Cheese", protein: 25, carbs: 1.3, fat: 33, calories: 403 },
    { name: "Peanut Butter", protein: 25, carbs: 20, fat: 50, calories: 588 },

    { name: "Pancit, Cooked", protein: 5, carbs: 25, fat: 5, calories: 165 },
    { name: "Spaghetti with Meat Sauce", protein: 6, carbs: 18, fat: 5, calories: 145 },
    { name: "Lumpia, Fried", protein: 7, carbs: 20, fat: 8, calories: 180 },
    { name: "Adobo Chicken", protein: 25, carbs: 2, fat: 9, calories: 189 },
    { name: "Sinigang Pork", protein: 18, carbs: 3, fat: 12, calories: 192 }
];


/* =====================================
   HTML ELEMENTS
   ===================================== */

const selectedDate = document.getElementById("selectedDate");

const foodSearch = document.getElementById("foodSearch");
const foodResults = document.getElementById("foodResults");

const foodSelection = document.getElementById("foodSelection");
const selectedFoodName = document.getElementById("selectedFoodName");
const selectedFoodInfo = document.getElementById("selectedFoodInfo");

const servingSize = document.getElementById("servingSize");
const addFoodBtn = document.getElementById("addFoodBtn");

const mealItemsContainer = document.getElementById("mealItems");
const itemCount = document.getElementById("itemCount");

const totalWeight = document.getElementById("totalWeight");

const mealCalories = document.getElementById("mealCalories");
const mealProtein = document.getElementById("mealProtein");
const mealCarbs = document.getElementById("mealCarbs");
const mealFat = document.getElementById("mealFat");

const saveMealBtn = document.getElementById("saveMealBtn");
const statusMessage = document.getElementById("statusMessage");

const mealHistory = document.getElementById("mealHistory");

const historyDate = document.getElementById("historyDate");
const clearHistorySearch = document.getElementById("clearHistorySearch");
const historyResultCount = document.getElementById("historyResultCount");

const totalCalories = document.getElementById("totalCalories");
const totalProtein = document.getElementById("totalProtein");
const totalCarbs = document.getElementById("totalCarbs");
const totalFat = document.getElementById("totalFat");


/* =====================================
   VARIABLES
   ===================================== */

let meals = loadMeals();
let selectedFood = null;
let currentMealItems = [];

let lastSelectedDate = "";


/* =====================================
   STORAGE
   ===================================== */

function loadMeals() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(STORAGE_KEY)
        );

        return Array.isArray(saved) ? saved : [];

    } catch (error) {
        console.error("Loading error:", error);
        return [];
    }
}

function saveMealsToStorage() {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(meals)
    );
}


/* =====================================
   DATE
   ===================================== */

function getLocalDate() {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

selectedDate.value = getLocalDate();

lastSelectedDate = selectedDate.value;


/* =====================================
   SAFE HTML
   ===================================== */

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const replacements = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return replacements[character];
    });
}


/* =====================================
   FOOD SEARCH
   ===================================== */

foodSearch.addEventListener("input", function () {
    const query = foodSearch.value.trim().toLowerCase();

    foodResults.innerHTML = "";

    if (!query) return;

    const results = foodDatabase.filter(food =>
        food.name.toLowerCase().includes(query)
    );

    if (results.length === 0) {
        foodResults.innerHTML = `
            <p class="empty">Food not found. Try another search.</p>
        `;

        return;
    }

    results.forEach(food => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "food-result-button";

        button.innerHTML = `
            <strong>${escapeHTML(food.name)}</strong>

            <small>
                ${food.calories} kcal per 100g
                | Protein ${food.protein}g
            </small>
        `;

        button.addEventListener("click", function () {
            chooseFood(food);
        });

        foodResults.appendChild(button);
    });
});


/* =====================================
   CHOOSE FOOD
   ===================================== */

function chooseFood(food) {
    selectedFood = food;

    selectedFoodName.textContent = food.name;

    selectedFoodInfo.textContent =
        `Estimated nutrition per 100g: ${food.calories} kcal.`;

    servingSize.value = 100;

    foodSelection.hidden = false;

    foodResults.innerHTML = "";
    foodSearch.value = food.name;

    servingSize.focus();
}


/* =====================================
   GENERATE ID
   ===================================== */

function createId() {
    return Date.now().toString() +
        Math.random().toString(16).slice(2);
}


/* =====================================
   CALCULATE FOOD NUTRITION
   ===================================== */

function calculateFoodNutrition(food, grams) {
    const multiplier = grams / 100;

    return {
        id: createId(),
        foodName: food.name,
        servingSize: grams,
        protein: Number((food.protein * multiplier).toFixed(1)),
        carbs: Number((food.carbs * multiplier).toFixed(1)),
        fat: Number((food.fat * multiplier).toFixed(1)),
        calories: Math.round(food.calories * multiplier)
    };
}


/* =====================================
   ADD FOOD TO CURRENT MEAL
   ===================================== */

addFoodBtn.addEventListener("click", function () {
    if (!selectedFood) {
        statusMessage.textContent =
            "Please select a food first.";

        return;
    }

    const grams = Number(servingSize.value);

    if (!Number.isFinite(grams) || grams <= 0) {
        statusMessage.textContent =
            "Please enter a valid food weight.";

        return;
    }

    currentMealItems.push(
        calculateFoodNutrition(selectedFood, grams)
    );

    renderCurrentMeal();

    foodSearch.value = "";
    foodResults.innerHTML = "";

    foodSelection.hidden = true;
    selectedFood = null;

    statusMessage.textContent =
        "Food added to your meal.";
});


/* =====================================
   GET CURRENT MEAL TOTALS
   ===================================== */

function getMealTotals() {
    return currentMealItems.reduce((total, item) => {
        total.weight += Number(item.servingSize) || 0;
        total.calories += Number(item.calories) || 0;
        total.protein += Number(item.protein) || 0;
        total.carbs += Number(item.carbs) || 0;
        total.fat += Number(item.fat) || 0;

        return total;

    }, {
        weight: 0,
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0
    });
}


/* =====================================
   RENDER CURRENT MEAL
   ===================================== */

function renderCurrentMeal() {
    itemCount.textContent =
        `${currentMealItems.length} item${currentMealItems.length === 1 ? "" : "s"}`;

    if (currentMealItems.length === 0) {
        mealItemsContainer.innerHTML = `
            <p class="empty">No food added yet.</p>
        `;

    } else {
        mealItemsContainer.innerHTML =
            currentMealItems.map(item => `
                <article class="meal-item">

                    <div class="meal-item-info">
                        <h4>${escapeHTML(item.foodName)}</h4>

                        <p>
                            Calories: ${item.calories} kcal<br>
                            Protein: ${item.protein}g<br>
                            Carbs: ${item.carbs}g<br>
                            Fat: ${item.fat}g
                        </p>
                    </div>

                    <div class="meal-item-controls">

                        <label for="grams-${escapeHTML(item.id)}">
                            Weight (g)
                        </label>

                        <input
                            type="number"
                            min="1"
                            step="1"
                            value="${Number(item.servingSize)}"
                            data-item-id="${escapeHTML(item.id)}"
                            class="item-weight-input"
                            id="grams-${escapeHTML(item.id)}"
                        >

                        <button
                            type="button"
                            class="remove-food-button"
                            data-remove-id="${escapeHTML(item.id)}"
                        >
                            Remove
                        </button>

                    </div>

                </article>
            `).join("");
    }

    updateMealTotals();
}


/* =====================================
   EDIT FOOD WEIGHT
   ===================================== */

mealItemsContainer.addEventListener("change", function (event) {
    if (!event.target.classList.contains("item-weight-input")) {
        return;
    }

    const itemId = event.target.dataset.itemId;
    const grams = Number(event.target.value);

    if (!Number.isFinite(grams) || grams <= 0) {
        statusMessage.textContent =
            "Please enter a valid weight.";

        renderCurrentMeal();
        return;
    }

    const item = currentMealItems.find(
        food => food.id === itemId
    );

    if (!item) return;

    const databaseFood = foodDatabase.find(
        food => food.name === item.foodName
    );

    if (!databaseFood) return;

    const updatedItem = calculateFoodNutrition(
        databaseFood,
        grams
    );

    item.servingSize = updatedItem.servingSize;
    item.protein = updatedItem.protein;
    item.carbs = updatedItem.carbs;
    item.fat = updatedItem.fat;
    item.calories = updatedItem.calories;

    renderCurrentMeal();

    statusMessage.textContent =
        "Food weight updated.";
});


/* =====================================
   REMOVE FOOD FROM CURRENT MEAL
   ===================================== */

mealItemsContainer.addEventListener("click", function (event) {
    const button = event.target.closest("[data-remove-id]");

    if (!button) return;

    const itemId = button.dataset.removeId;

    currentMealItems = currentMealItems.filter(
        item => item.id !== itemId
    );

    renderCurrentMeal();

    statusMessage.textContent =
        "Food removed from your meal.";
});


/* =====================================
   UPDATE MEAL TOTALS
   ===================================== */

function updateMealTotals() {
    const totals = getMealTotals();

    totalWeight.textContent =
        `${totals.weight.toFixed(0)} g`;

    mealCalories.textContent =
        Math.round(totals.calories);

    mealProtein.textContent =
        totals.protein.toFixed(1);

    mealCarbs.textContent =
        totals.carbs.toFixed(1);

    mealFat.textContent =
        totals.fat.toFixed(1);
}


/* =====================================
   SAVE COMPLETE MEAL
   ===================================== */

saveMealBtn.addEventListener("click", function () {
    if (currentMealItems.length === 0) {
        statusMessage.textContent =
            "Please add at least one food item.";

        return;
    }

    if (!selectedDate.value) {
        statusMessage.textContent =
            "Please select a date first.";

        return;
    }

    const totals = getMealTotals();

    const meal = {
        id: createId(),
        date: selectedDate.value,
        foodName: `Meal (${currentMealItems.length} items)`,
        servingSize: totals.weight,
        calories: Math.round(totals.calories),
        protein: Number(totals.protein.toFixed(1)),
        carbs: Number(totals.carbs.toFixed(1)),
        fat: Number(totals.fat.toFixed(1)),
        items: currentMealItems.map(item => ({ ...item })),
        createdAt: new Date().toISOString()
    };

    meals.push(meal);

    try {
        saveMealsToStorage();

    } catch (error) {
        meals.pop();

        statusMessage.textContent =
            "Could not save your meal. Check your browser storage.";

        return;
    }

    clearMealForm();
    updateDisplay();

    statusMessage.textContent =
        "Your complete meal was saved successfully!";
});


/* =====================================
   CLEAR MEAL FORM
   ===================================== */

function clearMealForm() {
    currentMealItems = [];
    selectedFood = null;

    foodSearch.value = "";
    foodResults.innerHTML = "";

    foodSelection.hidden = true;
    servingSize.value = 100;

    renderCurrentMeal();
}


/* =====================================
   DAILY SUMMARY
   ===================================== */

function updateSummary() {
    const date = selectedDate.value;

    const dailyMeals = meals.filter(
        meal => meal.date === date
    );

    const totals = dailyMeals.reduce((sum, meal) => {
        sum.calories += Number(meal.calories) || 0;
        sum.protein += Number(meal.protein) || 0;
        sum.carbs += Number(meal.carbs) || 0;
        sum.fat += Number(meal.fat) || 0;

        return sum;

    }, {
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0
    });

    totalCalories.textContent =
        Math.round(totals.calories);

    totalProtein.textContent =
        totals.protein.toFixed(1);

    totalCarbs.textContent =
        totals.carbs.toFixed(1);

    totalFat.textContent =
        totals.fat.toFixed(1);
}


/* =====================================
   MEAL HISTORY
   DATE-ONLY FILTER
   ===================================== */

function updateHistory() {
    const selectedHistoryDate = historyDate.value;

    let displayedMeals = [...meals];

    if (selectedHistoryDate) {
        displayedMeals = displayedMeals.filter(
            meal => meal.date === selectedHistoryDate
        );
    }

    displayedMeals.sort((a, b) => {
        return new Date(b.createdAt || b.date) -
            new Date(a.createdAt || a.date);
    });

    historyResultCount.textContent =
        `${displayedMeals.length} meal(s) found`;

    if (displayedMeals.length === 0) {
        mealHistory.innerHTML = `
            <p class="empty">
                ${selectedHistoryDate
                    ? "No meals found for this date."
                    : "No meals recorded yet."
                }
            </p>
        `;

        return;
    }

    mealHistory.innerHTML = displayedMeals.map(meal => {
        const items = Array.isArray(meal.items)
            ? meal.items
            : [{
                foodName: meal.foodName,
                servingSize: meal.servingSize,
                calories: meal.calories,
                protein: meal.protein,
                carbs: meal.carbs,
                fat: meal.fat
            }];

        const itemHTML = items.map(item => `
            <p>
                <strong>${escapeHTML(item.foodName)}</strong>
                — ${Number(item.servingSize) || 0}g
                | ${Math.round(Number(item.calories) || 0)} kcal
            </p>
        `).join("");

        return `
            <article class="meal-record">

                <h3>${escapeHTML(meal.foodName || "Saved Meal")}</h3>

                <p>
                    Date: ${escapeHTML(meal.date || "Unknown")}
                </p>

                <p>
                    Total Weight: ${Number(meal.servingSize) || 0}g
                </p>

                <div class="history-items">
                    <strong>Food Items</strong>
                    ${itemHTML}
                </div>

                <div class="history-items">
                    <strong>Nutrition Total</strong>

                    <p>
                        Calories: ${Math.round(Number(meal.calories) || 0)} kcal
                    </p>

                    <p>
                        Protein: ${(Number(meal.protein) || 0).toFixed(1)}g
                    </p>

                    <p>
                        Carbs: ${(Number(meal.carbs) || 0).toFixed(1)}g
                    </p>

                    <p>
                        Fat: ${(Number(meal.fat) || 0).toFixed(1)}g
                    </p>
                </div>

                <button
                    type="button"
                    class="delete-meal-button"
                    data-delete-id="${escapeHTML(meal.id)}"
                >
                    Delete Complete Meal
                </button>

            </article>
        `;
    }).join("");
}


/* =====================================
   HISTORY DATE SEARCH
   ===================================== */

historyDate.addEventListener("change", function () {
    updateHistory();
});


/* =====================================
   SHOW ALL HISTORY
   ===================================== */

clearHistorySearch.addEventListener("click", function () {
    historyDate.value = "";
    updateHistory();
});


/* =====================================
   DELETE SAVED MEAL
   ===================================== */

mealHistory.addEventListener("click", function (event) {
    const button = event.target.closest("[data-delete-id]");

    if (!button) return;

    const mealId = button.dataset.deleteId;

    const previousMeals = meals;

    meals = meals.filter(
        meal => String(meal.id) !== String(mealId)
    );

    try {
        saveMealsToStorage();

    } catch (error) {
        meals = previousMeals;

        statusMessage.textContent =
            "Could not delete the meal. Please try again.";

        return;
    }

    updateDisplay();

    statusMessage.textContent =
        "Meal deleted successfully.";
});


/* =====================================
   DAILY DATE CHANGE
   ===================================== */

selectedDate.addEventListener("change", function () {
    const newDate = selectedDate.value;

    if (!newDate) return;

    // Clear unfinished food when changing dates.
    // This prevents accidentally saving a meal
    // under a different date.

    if (
        lastSelectedDate &&
        newDate !== lastSelectedDate &&
        currentMealItems.length > 0
    ) {
        clearMealForm();

        statusMessage.textContent =
            "Date changed. Your unfinished meal was cleared.";
    }

    lastSelectedDate = newDate;

    updateSummary();
});


/* =====================================
   UPDATE PAGE
   ===================================== */

function updateDisplay() {
    updateSummary();
    updateHistory();
}


/* =====================================
   INITIALIZE
   ===================================== */

renderCurrentMeal();
updateDisplay();


/* =====================================
   SERVICE WORKER
   ===================================== */

if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
        navigator.serviceWorker.register("./sw.js")
            .catch(error => {
                console.log(
                    "Service worker registration failed:",
                    error
                );
            });
    });
}
