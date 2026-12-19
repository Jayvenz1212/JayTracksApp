
// =====================================
// JAYTRACKS - WORKOUT TRACKER
// 4 DAYS PER WEEK
// 2 SETS PER EXERCISE
// =====================================

const STORAGE_KEY = "jaytracksWorkoutRecords";

const IMAGE_DATA_URL =
    "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json";

const IMAGE_BASE_URL =
    "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/";

// =====================================
// WORKOUT SCHEDULE
// =====================================

const workouts = {

    // MONDAY - UPPER BODY A

    upperA: {
        name: "Monday - Upper Body A",
        exercises: [
            {
                name: "Chest Press Machine",
                sets: 2,
                reps: "8-12",
                description: "Push the handles forward with controlled movement.",
                searchTerms: ["machine bench press", "chest press"]
            },
            {
                name: "Lat Pulldown",
                sets: 2,
                reps: "8-12",
                description: "Pull the bar toward your upper chest without swinging.",
                searchTerms: ["lat pulldown", "wide grip pulldown"]
            },
            {
                name: "Seated Cable Row",
                sets: 2,
                reps: "8-12",
                description: "Pull the handle toward your torso while keeping your back steady.",
                searchTerms: ["seated cable row", "seated row"]
            },
            {
                name: "Biceps Curl",
                sets: 2,
                reps: "8-12",
                description: "Curl the handles or dumbbells without swinging your body.",
                searchTerms: ["dumbbell curl", "cable biceps curl", "barbell curl"]
            },
            {
                name: "Triceps Extension",
                sets: 2,
                reps: "8-12",
                description: "Extend your arms using controlled movement while keeping your elbows steady.",
                searchTerms: ["triceps extension", "cable triceps extension", "overhead triceps extension"]
            }
        ]
    },

    // TUESDAY - LOWER BODY A

    lowerA: {
        name: "Tuesday - Lower Body A",
        exercises: [
            {
                name: "Squat",
                sets: 2,
                reps: "8-12",
                description: "Lower your hips with control while keeping your feet stable.",
                searchTerms: ["barbell squat", "bodyweight squat", "squat"]
            },
            {
                name: "Leg Extension",
                sets: 2,
                reps: "8-12",
                description: "Extend your knees smoothly using the machine.",
                searchTerms: ["leg extension"]
            },
            {
                name: "Seated Leg Curl",
                sets: 2,
                reps: "8-12",
                description: "Bring the padded lever down using a controlled movement.",
                searchTerms: ["seated leg curl", "leg curl"]
            },
            {
                name: "Calf Raise",
                sets: 2,
                reps: "10-12",
                description: "Raise your heels slowly, then lower them with control.",
                searchTerms: ["standing calf raise", "seated calf raise", "calf raise"]
            }
        ]
    },

    // THURSDAY - UPPER BODY B

    upperB: {
        name: "Thursday - Upper Body B",
        exercises: [
            {
                name: "Chest Press Machine",
                sets: 2,
                reps: "8-12",
                description: "Push the handles forward with controlled movement.",
                searchTerms: ["machine bench press", "chest press"]
            },
            {
                name: "Seated Cable Row",
                sets: 2,
                reps: "8-12",
                description: "Pull the handle toward your torso while keeping your back steady.",
                searchTerms: ["seated cable row", "seated row"]
            },
            {
                name: "Shoulder Press Machine",
                sets: 2,
                reps: "8-12",
                description: "Press the handles upward without forcing your shoulders.",
                searchTerms: ["machine shoulder press", "shoulder press"]
            },
            {
                name: "Biceps Curl",
                sets: 2,
                reps: "8-12",
                description: "Curl the handles or dumbbells without swinging your body.",
                searchTerms: ["dumbbell curl", "cable biceps curl", "barbell curl"]
            },
            {
                name: "Triceps Pushdown",
                sets: 2,
                reps: "8-12",
                description: "Push the cable handle down while keeping your elbows close to your sides.",
                searchTerms: ["triceps pushdown", "cable pushdown"]
            }
        ]
    },

    // SATURDAY - LOWER BODY B

    lowerB: {
        name: "Saturday - Lower Body B",
        exercises: [
            {
                name: "Leg Press",
                sets: 2,
                reps: "8-12",
                description: "Press the platform smoothly. Avoid locking your knees.",
                searchTerms: ["leg press"]
            },
            {
                name: "Seated Leg Curl",
                sets: 2,
                reps: "8-12",
                description: "Bring the padded lever down using a controlled movement.",
                searchTerms: ["seated leg curl", "leg curl"]
            },
            {
                name: "Leg Extension",
                sets: 2,
                reps: "8-12",
                description: "Extend your knees smoothly using the machine.",
                searchTerms: ["leg extension"]
            },
            {
                name: "Calf Raise",
                sets: 2,
                reps: "10-12",
                description: "Raise your heels slowly, then lower them with control.",
                searchTerms: ["standing calf raise", "seated calf raise", "calf raise"]
            }
        ]
    }

};

// =====================================
// ELEMENTS
// =====================================

const workoutDate = document.getElementById("workoutDate");
const workoutType = document.getElementById("workoutType");
const exerciseContainer = document.getElementById("exerciseContainer");
const saveWorkoutButton = document.getElementById("saveWorkout");

const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");
const setProgress = document.getElementById("setProgress");

const searchDate = document.getElementById("searchDate");
const historyList = document.getElementById("historyList");
const emptyMessage = document.getElementById("emptyMessage");
const searchMessage = document.getElementById("searchMessage");
const clearSearch = document.getElementById("clearSearch");

// =====================================
// DATE
// =====================================

function getToday() {
    const now = new Date();

    return now.getFullYear() + "-" +
        String(now.getMonth() + 1).padStart(2, "0") + "-" +
        String(now.getDate()).padStart(2, "0");
}

workoutDate.value = getToday();

// Automatically select the scheduled workout day
function getWorkoutDay(dateString) {
    const date = new Date(dateString + "T12:00:00");

    const days = {
        1: "upperA",
        2: "lowerA",
        4: "upperB",
        6: "lowerB"
    };

    return days[date.getDay()] || "upperA";
}

// =====================================
// LOAD RECORDS
// =====================================

function loadRecords() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "[]"
        );

        return Array.isArray(saved) ? saved : [];

    } catch (error) {
        return [];
    }
}

let workoutRecords = loadRecords();

// =====================================
// SAVE RECORDS
// =====================================

function saveRecords() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(workoutRecords)
        );

        return true;

    } catch (error) {
        alert("Unable to save workout records. Browser storage may be full.");
        return false;
    }
}

// =====================================
// FIND EXISTING WORKOUT
// =====================================

function findWorkout(date, day) {
    return workoutRecords.find(record =>
        record.date === date &&
        record.day === day
    );
}

// =====================================
// EXERCISE GUIDE IMAGES
// =====================================

let exerciseDatabase = null;

async function loadExerciseDatabase() {

    if (exerciseDatabase) {
        return exerciseDatabase;
    }

    try {
        const response = await fetch(IMAGE_DATA_URL);

        if (!response.ok) {
            throw new Error("Exercise database unavailable.");
        }

        exerciseDatabase = await response.json();

        return exerciseDatabase;

    } catch (error) {
        console.warn("Exercise guide images could not load:", error);
        return null;
    }
}

function normalizeName(value) {
    return String(value || "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
}

async function findExerciseImage(exercise) {

    const database = await loadExerciseDatabase();

    if (!database || !Array.isArray(database)) {
        return null;
    }

    const terms = [
        exercise.name,
        ...(exercise.searchTerms || [])
    ].map(normalizeName);

    let bestMatch = null;
    let bestScore = 0;

    database.forEach(item => {

        if (!item.name || !Array.isArray(item.images) || !item.images.length) {
            return;
        }

        const candidate = normalizeName(item.name);

        let score = 0;

        terms.forEach(term => {

            if (!term) return;

            if (candidate === term) {
                score += 100;
            } else if (
                candidate.includes(term) ||
                term.includes(candidate)
            ) {
                score += 20;
            }
        });

        if (score > bestScore) {
            bestScore = score;
            bestMatch = item;
        }
    });

    if (!bestMatch || bestScore < 20) {
        return null;
    }

    return IMAGE_BASE_URL + bestMatch.images[0];
}

// =====================================
// RENDER WORKOUT
// =====================================

function renderWorkout() {

    const date = workoutDate.value;
    const day = workoutType.value;
    const workout = workouts[day];

    if (!workout) return;

    const savedWorkout = findWorkout(date, day);

    exerciseContainer.replaceChildren();

    workout.exercises.forEach((exercise, exerciseIndex) => {

        const savedExercise = savedWorkout?.exercises?.find(
            item => item.name === exercise.name
        );

        const exerciseCard = document.createElement("div");
        exerciseCard.className = "exercise-card";

        const heading = document.createElement("h3");
        heading.textContent = exercise.name;

        // IMAGE

        const imageWrapper = document.createElement("div");
        imageWrapper.className = "exercise-image-wrapper";

        const image = document.createElement("img");
        image.className = "exercise-image";
        image.alt = exercise.name + " exercise demonstration";
        image.loading = "lazy";

        const imageStatus = document.createElement("p");
        imageStatus.className = "image-status";
        imageStatus.textContent = "Loading exercise guide...";

        imageWrapper.append(image, imageStatus);

        findExerciseImage(exercise).then(imageUrl => {

            if (!imageWrapper.isConnected) return;

            if (imageUrl) {

                image.src = imageUrl;

                image.onload = () => {
                    imageStatus.textContent = "";
                };

                image.onerror = () => {
                    imageStatus.textContent = "Guide picture unavailable.";
                    image.style.display = "none";
                };

            } else {

                imageStatus.textContent =
                    "Guide picture unavailable. Check your internet connection.";

                image.style.display = "none";
            }
        });

        // EXERCISE INFORMATION

        const info = document.createElement("p");
        info.className = "exercise-info";

        info.textContent =
            exercise.sets + " Sets | Suggested reps: " + exercise.reps;

        const description = document.createElement("p");
        description.className = "exercise-description";
        description.textContent = exercise.description;

        // SET HEADINGS

        const setHeading = document.createElement("div");
        setHeading.className = "set-heading";

        ["Set", "Weight (kg)", "Reps", "Done"].forEach(text => {

            const item = document.createElement("span");
            item.textContent = text;

            setHeading.appendChild(item);
        });

        exerciseCard.append(
            heading,
            imageWrapper,
            info,
            description,
            setHeading
        );

        // SET ROWS

        for (let i = 0; i < exercise.sets; i++) {

            const savedSet = savedExercise?.sets?.[i] || {};

            const row = document.createElement("div");
            row.className = "set-row";

            const number = document.createElement("span");
            number.className = "set-number";
            number.textContent = "Set " + (i + 1);

            const weight = document.createElement("input");
            weight.type = "number";
            weight.min = "0";
            weight.step = "0.5";
            weight.placeholder = "kg";
            weight.className = "weight-input";
            weight.value = savedSet.weight ?? "";

            const reps = document.createElement("input");
            reps.type = "number";
            reps.min = "0";
            reps.step = "1";
            reps.placeholder = "Reps";
            reps.className = "reps-input";
            reps.value = savedSet.reps ?? "";

            const checkWrapper = document.createElement("label");
            checkWrapper.className = "set-check";

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.className = "done-input";
            checkbox.checked = savedSet.done === true;

            checkWrapper.appendChild(checkbox);

            row.append(number, weight, reps, checkWrapper);
            exerciseCard.appendChild(row);

            checkbox.addEventListener("change", updateProgress);
        }

        exerciseContainer.appendChild(exerciseCard);
    });

    updateProgress();
}

// =====================================
// UPDATE PROGRESS
// =====================================

function updateProgress() {

    const checkboxes =
        exerciseContainer.querySelectorAll(".done-input");

    const total = checkboxes.length;

    const completed = Array.from(checkboxes)
        .filter(checkbox => checkbox.checked).length;

    const percentage = total > 0
        ? Math.round((completed / total) * 100)
        : 0;

    progressFill.style.width = percentage + "%";
    progressText.textContent = percentage + "%";

    setProgress.textContent =
        completed + " of " + total + " sets completed";
}

// =====================================
// COLLECT WORKOUT DATA
// =====================================

function collectWorkout() {

    const date = workoutDate.value;
    const day = workoutType.value;
    const workout = workouts[day];

    const exerciseCards =
        exerciseContainer.querySelectorAll(".exercise-card");

    let completedSets = 0;
    let totalSets = 0;

    const exercises = [];

    exerciseCards.forEach((card, exerciseIndex) => {

        const exercise = workout.exercises[exerciseIndex];

        const rows = card.querySelectorAll(".set-row");

        const sets = [];

        rows.forEach(row => {

            const weightInput = row.querySelector(".weight-input");
            const repsInput = row.querySelector(".reps-input");
            const doneInput = row.querySelector(".done-input");

            const weight = weightInput.value.trim();
            const reps = repsInput.value.trim();
            const done = doneInput.checked;

            if (
                (weight !== "" &&
                    (!Number.isFinite(Number(weight)) ||
                    Number(weight) < 0)) ||
                (reps !== "" &&
                    (!Number.isSafeInteger(Number(reps)) ||
                    Number(reps) < 0))
            ) {
                throw new Error("Please enter valid weight and reps.");
            }

            if (done && (weight === "" || reps === "")) {
                throw new Error(
                    "Enter weight and reps before checking a completed set."
                );
            }

            sets.push({ weight, reps, done });

            totalSets++;

            if (done) completedSets++;
        });

        exercises.push({
            name: exercise.name,
            sets
        });
    });

    return {
        id: date + "_" + day,
        date,
        day,
        workoutName: workout.name,
        exercises,
        completedSets,
        totalSets,
        updatedAt: new Date().toISOString()
    };
}

// =====================================
// SAVE WORKOUT
// =====================================

function saveWorkout() {

    if (!workoutDate.value) {
        alert("Please select a workout date.");
        return;
    }

    let newRecord;

    try {
        newRecord = collectWorkout();
    } catch (error) {
        alert(error.message);
        return;
    }

    const existingIndex = workoutRecords.findIndex(record =>
        record.date === newRecord.date &&
        record.day === newRecord.day
    );

    const oldRecords = [...workoutRecords];

    if (existingIndex !== -1) {
        workoutRecords[existingIndex] = newRecord;
    } else {
        workoutRecords.push(newRecord);
    }

    if (!saveRecords()) {
        workoutRecords = oldRecords;
        return;
    }

    updateSummary();
    displayHistory();

    alert(
        "Workout saved successfully!\n\n" +
        "Workout: " + newRecord.workoutName + "\n" +
        "Date: " + newRecord.date + "\n" +
        "Completed sets: " + newRecord.completedSets +
        " / " + newRecord.totalSets
    );
}

// =====================================
// SUMMARY
// =====================================

function updateSummary() {

    const totalWorkouts = workoutRecords.length;

    const totalSets = workoutRecords.reduce(
        (total, record) =>
            total + Number(record.completedSets || 0),
        0
    );

    const totalExercises = workoutRecords.reduce(
        (total, record) =>
            total + (record.exercises || []).filter(exercise =>
                exercise.sets?.some(set => set.done)
            ).length,
        0
    );

    const currentMonth = getToday().slice(0, 7);

    const monthlyWorkouts = workoutRecords.filter(record =>
        record.date?.startsWith(currentMonth)
    ).length;

    document.getElementById("totalWorkouts").textContent =
        totalWorkouts;

    document.getElementById("totalSets").textContent =
        totalSets;

    document.getElementById("totalExercises").textContent =
        totalExercises;

    document.getElementById("monthlyWorkouts").textContent =
        monthlyWorkouts;
}

// =====================================
// DISPLAY HISTORY
// =====================================

function displayHistory() {

    historyList.replaceChildren();

    let records = [...workoutRecords];

    const selectedDate = searchDate.value;

    if (selectedDate) {

        records = records.filter(record =>
            record.date === selectedDate
        );

        searchMessage.textContent =
            "Search results for: " + selectedDate;

    } else {

        searchMessage.textContent = "";
    }

    records.sort((a, b) =>
        b.date.localeCompare(a.date)
    );

    emptyMessage.style.display =
        records.length === 0 ? "block" : "none";

    records.forEach(record => {

        const card = document.createElement("div");
        card.className = "history-card";

        const heading = document.createElement("h3");

        heading.textContent =
            record.workoutName + " - " + record.date;

        const completed = document.createElement("p");
        completed.className = "history-completed";

        completed.textContent =
            "Completed Sets: " +
            record.completedSets + " / " + record.totalSets;

        card.append(heading, completed);

        (record.exercises || []).forEach(exercise => {

            const exerciseCard = document.createElement("div");
            exerciseCard.className = "history-exercise";

            const exerciseHeading = document.createElement("h4");
            exerciseHeading.textContent = exercise.name;

            exerciseCard.appendChild(exerciseHeading);

            (exercise.sets || []).forEach((set, index) => {

                const detail = document.createElement("p");

                detail.textContent =
                    "Set " + (index + 1) +
                    " | Weight: " + (set.weight || "Not entered") + " kg" +
                    " | Reps: " + (set.reps || "Not entered") +
                    " | " + (set.done ? "Completed" : "Not completed");

                exerciseCard.appendChild(detail);
            });

            card.appendChild(exerciseCard);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete Workout";

        deleteButton.addEventListener("click", () => {
            deleteWorkout(record.id);
        });

        card.appendChild(deleteButton);

        historyList.appendChild(card);
    });
}

// =====================================
// DELETE WORKOUT
// =====================================

function deleteWorkout(id) {

    if (!confirm("Are you sure you want to delete this workout?")) {
        return;
    }

    const oldRecords = workoutRecords;

    workoutRecords = workoutRecords.filter(
        record => record.id !== id
    );

    if (!saveRecords()) {
        workoutRecords = oldRecords;
        return;
    }

    updateSummary();
    displayHistory();
    renderWorkout();

    alert("Workout deleted successfully!");
}

// =====================================
// EVENTS
// =====================================

workoutDate.addEventListener("change", () => {

    if (!workoutDate.value) return;

    workoutType.value = getWorkoutDay(workoutDate.value);

    renderWorkout();
});

workoutType.addEventListener("change", renderWorkout);

saveWorkoutButton.addEventListener("click", saveWorkout);

searchDate.addEventListener("change", displayHistory);

clearSearch.addEventListener("click", () => {

    searchDate.value = "";

    displayHistory();
});

// =====================================
// INITIALIZE
// =====================================

workoutType.value = getWorkoutDay(workoutDate.value);

renderWorkout();
updateSummary();
displayHistory();

// =====================================
// SERVICE WORKER
// =====================================

if ("serviceWorker" in navigator) {

    window.addEventListener("load", () => {

        navigator.serviceWorker.register("./sw.js")
            .catch(error => {

                console.error(
                    "Service Worker registration failed:",
                    error
                );

            });

    });
}
