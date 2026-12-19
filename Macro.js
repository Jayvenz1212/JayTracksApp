
// =====================================
// JAYTRACKS - MACRO TRACKER
// COMPLETE MACRO.JS
// =====================================

const STORAGE_KEY = "jaytracksMacroMeals";

const AI_API_URL =
    "https://rapid-dream-462d.jayjunio4.workers.dev/";

// =====================================
// HTML ELEMENTS
// =====================================

const foodImage = document.getElementById("foodImage");
const imagePreview = document.getElementById("imagePreview");
const analyzeButton = document.getElementById("analyzeButton");
const analysisStatus = document.getElementById("analysisStatus");

const foodName = document.getElementById("foodName");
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

// Optional date field for the meal being saved.
// Supports common IDs if your HTML uses one of them.
const mealDate =
    document.getElementById("mealDate") ||
    document.getElementById("recordDate");

// =====================================
// SELECTED IMAGE
// =====================================

let selectedImage = null;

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

if (mealDate && !mealDate.value) {
    mealDate.value = getLocalDate();
}

// =====================================
// IMAGE PREVIEW
// =====================================

if (foodImage) {
    foodImage.addEventListener("change", () => {

        const file = foodImage.files?.[0];

        selectedImage = null;

        if (!file) {
            if (imagePreview) {
                imagePreview.removeAttribute("src");
                imagePreview.style.display = "none";
            }

            return;
        }

        if (!file.type.startsWith("image/")) {
            showStatus("Please select a valid image.", "error");
            foodImage.value = "";
            return;
        }

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif"
        ];

        if (!allowedTypes.includes(file.type)) {
            showStatus(
                "Please upload a JPG, PNG, WEBP, or GIF image.",
                "error"
            );

            foodImage.value = "";
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            showStatus(
                "The image must be smaller than 10 MB.",
                "error"
            );

            foodImage.value = "";
            return;
        }

        selectedImage = file;

        if (imagePreview) {
            const reader = new FileReader();

            reader.onload = event => {
                imagePreview.src = event.target.result;
                imagePreview.style.display = "block";
            };

            reader.readAsDataURL(file);
        }

        showStatus("Picture selected. Ready to analyze.", "success");
    });
}

// =====================================
// STATUS MESSAGE
// =====================================

function showStatus(message, type = "info") {
    if (!analysisStatus) {
        return;
    }

    analysisStatus.textContent = message;
    analysisStatus.dataset.type = type;
}

// =====================================
// ANALYZE FOOD IMAGE
// =====================================

async function analyzeFood() {

    if (!selectedImage) {
        showStatus("Please select a food picture first.", "error");
        return;
    }

    if (!AI_API_URL) {
        showStatus("AI service is not connected.", "error");
        return;
    }

    const formData = new FormData();

    formData.append("image", selectedImage);

    analyzeButton.disabled = true;
    analyzeButton.textContent = "Analyzing...";
    showStatus("Analyzing your food picture. Please wait...", "info");

    try {

        const response = await fetch(AI_API_URL, {
            method: "POST",
            body: formData
        });

        let data;

        try {
            data = await response.json();
        } catch {
            throw new Error("The server returned an invalid response.");
        }

        if (!response.ok) {
            throw new Error(
                data.error || "Food analysis failed."
            );
        }

        const nutrition = {
            foodName: String(data.foodName || ""),
            servingSize: String(data.servingSize || ""),
            protein: Number(data.protein),
            carbs: Number(data.carbs),
            fat: Number(data.fat),
            calories: Number(data.calories)
        };

        const values = [
            nutrition.protein,
            nutrition.carbs,
            nutrition.fat,
            nutrition.calories
        ];

        if (
            !nutrition.foodName ||
            values.some(value =>
                !Number.isFinite(value) || value < 0
            )
        ) {
            throw new Error("The AI returned invalid nutrition information.");
        }

        // Fill nutrition form

        foodName.value = nutrition.foodName;
        servingSize.value = nutrition.servingSize;
        protein.value = nutrition.protein;
        carbs.value = nutrition.carbs;
        fat.value = nutrition.fat;
        calories.value = nutrition.calories;

        showStatus(
            "Analysis complete! Review and correct the nutrition estimates before saving.",
            "success"
        );

    } catch (error) {

        console.error("Food analysis error:", error);

        showStatus(
            error.message || "Unable to analyze the food picture.",
            "error"
        );

    } finally {

        analyzeButton.disabled = false;
        analyzeButton.textContent = "Analyze Food";
    }
}

if (analyzeButton) {
    analyzeButton.addEventListener("click", analyzeFood);
}

// =====================================
// GET MEAL DATE
// =====================================

function getMealDate() {
    return mealDate?.value ||
        historyDate?.value ||
        getLocalDate();
}

// =====================================
// SAVE MEAL
// =====================================

function saveMeal() {

    const name = foodName?.value.trim();
    const serving = servingSize?.value.trim();

    const proteinValue = Number(protein?.value);
    const carbsValue = Number(carbs?.value);
    const fatValue = Number(fat?.value);
    const caloriesValue = Number(calories?.value);

    if (!name || !serving) {
        alert("Please enter the food name and serving size.");
        return;
    }

    const nutritionValues = [
        proteinValue,
        carbsValue,
        fatValue,
        caloriesValue
    ];

    if (
        nutritionValues.some(value =>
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

    if (foodName) foodName.value = "";
    if (servingSize) servingSize.value = "";
    if (protein) protein.value = "";
    if (carbs) carbs.value = "";
    if (fat) fat.value = "";
    if (calories) calories.value = "";

    if (foodImage) {
        foodImage.value = "";
    }

    selectedImage = null;

    if (imagePreview) {
        imagePreview.removeAttribute("src");
        imagePreview.style.display = "none";
    }

    showStatus("Meal saved. You can analyze another picture.", "success");
}

// =====================================
// UPDATE DAILY NUTRITION
// =====================================

function updateDashboard() {

    const meals = loadMeals();

    const selectedDate =
        mealDate?.value ||
        historyDate?.value ||
        getLocalDate();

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

    if (totalProtein) {
        totalProtein.textContent = totals.protein.toFixed(1);
    }

    if (totalCarbs) {
        totalCarbs.textContent = totals.carbs.toFixed(1);
    }

    if (totalFat) {
        totalFat.textContent = totals.fat.toFixed(1);
    }

    if (totalCalories) {
        totalCalories.textContent = Math.round(totals.calories);
    }
}

// =====================================
// RENDER MEAL HISTORY
// =====================================

function renderHistory() {

    if (!mealHistory) {
        return;
    }

    const meals = loadMeals();

    const selectedDate = historyDate?.value || "";

    const filteredMeals = selectedDate
        ? meals.filter(meal => meal.date === selectedDate)
        : meals;

    mealHistory.innerHTML = "";

    if (searchMessage) {
        searchMessage.textContent = selectedDate
            ? `Showing meals for ${formatDate(selectedDate)}`
            : "Showing all meal records";
    }

    if (emptyMessage) {
        emptyMessage.style.display =
            filteredMeals.length === 0 ? "block" : "none";
    }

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

        details.append(
            title,
            date,
            serving,
            nutrition
        );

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

    const updatedMeals = meals.filter(meal =>
        meal.id !== id
    );

    saveMeals(updatedMeals);

    updateDashboard();
    renderHistory();
}

// =====================================
// SEARCH HISTORY
// =====================================

if (historyDate) {

    historyDate.addEventListener("change", () => {
        updateDashboard();
        renderHistory();
    });
}

// =====================================
// SHOW ALL RECORDS
// =====================================

if (clearSearchButton) {

    clearSearchButton.addEventListener("click", () => {

        if (historyDate) {
            historyDate.value = "";
        }

        renderHistory();
    });
}

// =====================================
// UPDATE WHEN MEAL DATE CHANGES
// =====================================

if (mealDate) {

    mealDate.addEventListener("change", () => {
        updateDashboard();
    });
}

// =====================================
// INITIALIZE MACRO TRACKER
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
