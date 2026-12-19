
// =====================================
// JAYTRACKS - WORKOUT TRACKER
// COMPLETE WORKOUT.JS
// =====================================

const STORAGE_KEY = "jaytracksWorkoutRecords";

// =====================================
// WORKOUT SCHEDULE
// =====================================

const workoutSchedule = {
    Monday: {
        name: "Upper Body A",
        exercises: [
            { name: "Chest Press Machine", reps: "8-12" },
            { name: "Lat Pulldown", reps: "8-12" },
            { name: "Seated Cable Row", reps: "8-12" },
            { name: "Biceps Curl", reps: "8-12" },
            { name: "Triceps Extension", reps: "8-12" }
        ]
    },

    Tuesday: {
        name: "Lower Body A",
        exercises: [
            { name: "Squat", reps: "8-12" },
            { name: "Leg Extension", reps: "8-12" },
            { name: "Seated Leg Curl", reps: "8-12" },
            { name: "Calf Raise", reps: "10-12" }
        ]
    },

    Thursday: {
        name: "Upper Body B",
        exercises: [
            { name: "Chest Press Machine", reps: "8-12" },
            { name: "Seated Cable Row", reps: "8-12" },
            { name: "Shoulder Press Machine", reps: "8-12" },
            { name: "Biceps Curl", reps: "8-12" },
            { name: "Triceps Pushdown", reps: "8-12" }
        ]
    },

    Saturday: {
        name: "Lower Body B",
        exercises: [
            { name: "Leg Press", reps: "8-12" },
            { name: "Seated Leg Curl", reps: "8-12" },
            { name: "Leg Extension", reps: "8-12" },
            { name: "Calf Raise", reps: "10-12" }
        ]
    }
};

// =====================================
// EXERCISE IMAGE DATABASE
// =====================================

const EXERCISE_DATABASE_URL =
    "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json";

let exerciseDatabase = [];

// =====================================
// ELEMENTS
// =====================================

const workoutDate = document.getElementById("workoutDate");
const workoutType = document.getElementById("workoutType");

const exerciseContainer = document.getElementById("exerciseContainer");

const progressText = document.getElementById("progressText");
const progressFill = document.getElementById("progressFill");
const setProgress = document.getElementById("setProgress");

const saveWorkoutButton = document.getElementById("saveWorkout");

const totalWorkoutsElement = document.getElementById("totalWorkouts");
const totalSetsElement = document.getElementById("totalSets");
const totalExercisesElement = document.getElementById("totalExercises");
const monthlyWorkoutsElement = document.getElementById("monthlyWorkouts");

const searchDate = document.getElementById("searchDate");
const clearSearchButton = document.getElementById("clearSearch");
const searchMessage = document.getElementById("searchMessage");
const historyList = document.getElementById("historyList");
const emptyMessage = document.getElementById("emptyMessage");

// =====================================
// LOAD AND SAVE RECORDS
// =====================================

function loadRecords() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "[]"
        );

        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        console.error("Unable to load workout records:", error);
        return [];
    }
}

function saveRecords(records) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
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

function getDayName(dateString) {
    const date = new Date(`${dateString}T12:00:00`);

    return date.toLocaleDateString("en-US", {
        weekday: "long"
    });
}

function formatDate(dateString) {
    const date = new Date(`${dateString}T12:00:00`);

    return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric"
    });
}

// =====================================
// INITIALIZE DATE
// =====================================

if (workoutDate) {
    workoutDate.value = getLocalDate();
}

// =====================================
// LOAD EXERCISE DATABASE
// =====================================

async function loadExerciseDatabase() {
    try {
        const response = await fetch(EXERCISE_DATABASE_URL);

        if (!response.ok) {
            throw new Error("Exercise database could not be loaded.");
        }

        exerciseDatabase = await response.json();

        renderWorkout();
    } catch (error) {
        console.error("Exercise database error:", error);

        exerciseDatabase = [];
        renderWorkout();
    }
}

// =====================================
// FIND EXERCISE IMAGE
// =====================================

function findExerciseImage(exerciseName) {
    if (!Array.isArray(exerciseDatabase)) {
        return null;
    }

    const searchName = exerciseName.toLowerCase();

    const match = exerciseDatabase.find(exercise => {
        const name = (exercise.name || "").toLowerCase();

        return name === searchName;
    }) || exerciseDatabase.find(exercise => {
        const name = (exercise.name || "").toLowerCase();

        return name.includes(searchName) ||
               searchName.includes(name);
    });

    if (!match || !Array.isArray(match.images) || !match.images.length) {
        return null;
    }

    return match.images[0];
}

// =====================================
// GET SELECTED WORKOUT
// =====================================

function getSelectedWorkout() {
    if (!workoutDate || !workoutDate.value) {
        return null;
    }

    const day = getDayName(workoutDate.value);

    return workoutSchedule[day] || null;
}

// =====================================
// RENDER WORKOUT
// =====================================

function renderWorkout() {
    if (!exerciseContainer || !workoutDate || !workoutType) {
        return;
    }

    const workout = getSelectedWorkout();

    exerciseContainer.innerHTML = "";

    if (!workout) {
        workoutType.textContent = "Rest Day";

        exerciseContainer.innerHTML = `
            <div class="empty-state">
                <h3>No scheduled workout</h3>
                <p>Your selected date is a rest day.</p>
            </div>
        `;

        updateProgress();
        return;
    }

    workoutType.textContent = workout.name;

    const records = loadRecords();

    const existingRecord = records.find(record =>
        record.date === workoutDate.value
    );

    workout.exercises.forEach((exercise, exerciseIndex) => {
        const savedExercise = existingRecord?.exercises?.find(item =>
            item.name === exercise.name
        );

        const image = findExerciseImage(exercise.name);

        const imageHTML = image
            ? `
                <img
                    src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${image}"
                    alt="${exercise.name}"
                    class="exercise-image"
                    loading="lazy"
                >
            `
            : `
                <div class="exercise-image-placeholder">
                    No image available
                </div>
            `;

        const exerciseCard = document.createElement("div");

        exerciseCard.className = "exercise-card";

        exerciseCard.innerHTML = `
            <div class="exercise-guide">
                ${imageHTML}
            </div>

            <div class="exercise-details">
                <h3>${exercise.name}</h3>
                <p>Target repetitions: ${exercise.reps}</p>

                <div class="set-list">
                    ${[1, 2].map(setNumber => {
                        const savedSet = savedExercise?.sets?.find(set =>
                            Number(set.setNumber) === setNumber
                        );

                        return `
                            <div class="set-row">
                                <span>Set ${setNumber}</span>

                                <label>
                                    Weight
                                    <input
                                        type="number"
                                        class="weight-input"
                                        min="0"
                                        step="0.5"
                                        placeholder="kg"
                                        value="${savedSet?.weight ?? ""}"
                                        data-exercise="${exerciseIndex}"
                                        data-set="${setNumber}"
                                        data-field="weight"
                                    >
                                </label>

                                <label>
                                    Reps
                                    <input
                                        type="number"
                                        class="reps-input"
                                        min="0"
                                        step="1"
                                        placeholder="Reps"
                                        value="${savedSet?.reps ?? ""}"
                                        data-exercise="${exerciseIndex}"
                                        data-set="${setNumber}"
                                        data-field="reps"
                                    >
                                </label>

                                <label class="set-complete">
                                    <input
                                        type="checkbox"
                                        class="set-checkbox"
                                        data-exercise="${exerciseIndex}"
                                        data-set="${setNumber}"
                                        ${savedSet?.completed ? "checked" : ""}
                                    >
                                    Done
                                </label>
                            </div>
                        `;
                    }).join("")}
                </div>
            </div>
        `;

        exerciseContainer.appendChild(exerciseCard);
    });

    exerciseContainer.querySelectorAll(
        "input"
    ).forEach(input => {
        input.addEventListener("input", updateProgress);
        input.addEventListener("change", updateProgress);
    });

    updateProgress();
}

// =====================================
// COLLECT CURRENT EXERCISES
// =====================================

function collectExercises() {
    const workout = getSelectedWorkout();

    if (!workout) {
        return [];
    }

    return workout.exercises.map((exercise, exerciseIndex) => {
        const sets = [1, 2].map(setNumber => {
            const weightInput = exerciseContainer.querySelector(
                `[data-exercise="${exerciseIndex}"][data-set="${setNumber}"][data-field="weight"]`
            );

            const repsInput = exerciseContainer.querySelector(
                `[data-exercise="${exerciseIndex}"][data-set="${setNumber}"][data-field="reps"]`
            );

            const checkbox = exerciseContainer.querySelector(
                `.set-checkbox[data-exercise="${exerciseIndex}"][data-set="${setNumber}"]`
            );

            return {
                setNumber,
                weight: weightInput?.value || "",
                reps: repsInput?.value || "",
                completed: checkbox?.checked || false
            };
        });

        return {
            name: exercise.name,
            targetReps: exercise.reps,
            sets
        };
    });
}

// =====================================
// UPDATE PROGRESS
// =====================================

function updateProgress() {
    if (!exerciseContainer) {
        return;
    }

    const checkboxes = exerciseContainer.querySelectorAll(
        ".set-checkbox"
    );

    const total = checkboxes.length;

    const completed = exerciseContainer.querySelectorAll(
        ".set-checkbox:checked"
    ).length;

    const percentage = total > 0
        ? Math.round((completed / total) * 100)
        : 0;

    if (progressText) {
        progressText.textContent = `${percentage}%`;
    }

    if (progressFill) {
        progressFill.style.width = `${percentage}%`;
    }

    if (setProgress) {
        setProgress.textContent = `${completed} / ${total} sets completed`;
    }
}

// =====================================
// SAVE WORKOUT
// =====================================

function saveWorkout() {
    if (!workoutDate || !workoutDate.value) {
        alert("Please select a workout date.");
        return;
    }

    const workout = getSelectedWorkout();

    if (!workout) {
        alert("There is no scheduled workout for this date.");
        return;
    }

    const exercises = collectExercises();

    const completedSets = exercises.reduce((total, exercise) => {
        return total + exercise.sets.filter(set => set.completed).length;
    }, 0);

    if (completedSets === 0) {
        alert("Please complete at least one set before saving.");
        return;
    }

    const records = loadRecords();

    const record = {
        date: workoutDate.value,
        workoutName: workout.name,
        day: getDayName(workoutDate.value),
        exercises,
        completedSets,
        updatedAt: new Date().toISOString()
    };

    const existingIndex = records.findIndex(item =>
        item.date === workoutDate.value
    );

    if (existingIndex >= 0) {
        records[existingIndex] = record;
    } else {
        records.push(record);
    }

    records.sort((a, b) => b.date.localeCompare(a.date));

    saveRecords(records);

    updateDashboard();
    renderHistory();

    alert("Workout saved successfully!");
}

// =====================================
// DASHBOARD SUMMARY
// =====================================

function updateDashboard() {
    const records = loadRecords();

    const totalWorkouts = records.length;

    const totalSets = records.reduce((total, record) => {
        return total + (record.completedSets || 0);
    }, 0);

    const totalExercises = records.reduce((total, record) => {
        return total + (record.exercises || []).filter(exercise =>
            exercise.sets?.some(set => set.completed)
        ).length;
    }, 0);

    const currentMonth = getLocalDate().slice(0, 7);

    const monthlyWorkouts = records.filter(record =>
        record.date?.startsWith(currentMonth)
    ).length;

    if (totalWorkoutsElement) {
        totalWorkoutsElement.textContent = totalWorkouts;
    }

    if (totalSetsElement) {
        totalSetsElement.textContent = totalSets;
    }

    if (totalExercisesElement) {
        totalExercisesElement.textContent = totalExercises;
    }

    if (monthlyWorkoutsElement) {
        monthlyWorkoutsElement.textContent = monthlyWorkouts;
    }
}

// =====================================
// RENDER WORKOUT HISTORY
// =====================================

function renderHistory() {
    if (!historyList) {
        return;
    }

    const records = loadRecords();

    const selectedSearchDate = searchDate?.value || "";

    const filteredRecords = selectedSearchDate
        ? records.filter(record => record.date === selectedSearchDate)
        : records;

    historyList.innerHTML = "";

    if (searchMessage) {
        searchMessage.textContent = selectedSearchDate
            ? `Showing workout records for ${formatDate(selectedSearchDate)}`
            : "Showing all workout records";
    }

    if (emptyMessage) {
        emptyMessage.style.display =
            filteredRecords.length === 0 ? "block" : "none";
    }

    filteredRecords.forEach(record => {
        const completedSets = record.completedSets || 0;

        const completedExercises = (record.exercises || []).filter(
            exercise => exercise.sets?.some(set => set.completed)
        ).length;

        const historyCard = document.createElement("div");

        historyCard.className = "history-card";

        historyCard.innerHTML = `
            <div class="history-details">
                <h3>${record.workoutName || "Workout"}</h3>
                <p>${formatDate(record.date)}</p>
                <p>${record.day || ""}</p>

                <div class="history-stats">
                    <span>${completedExercises} exercises</span>
                    <span>${completedSets} sets completed</span>
                </div>
            </div>

            <button
                class="delete-workout"
                data-date="${record.date}"
                type="button"
            >
                Delete
            </button>
        `;

        historyList.appendChild(historyCard);
    });

    historyList.querySelectorAll(".delete-workout").forEach(button => {
        button.addEventListener("click", () => {
            deleteWorkout(button.dataset.date);
        });
    });
}

// =====================================
// DELETE WORKOUT RECORD
// =====================================

function deleteWorkout(date) {
    const confirmed = confirm(
        `Delete the workout record for ${formatDate(date)}?`
    );

    if (!confirmed) {
        return;
    }

    const records = loadRecords();

    const updatedRecords = records.filter(record =>
        record.date !== date
    );

    saveRecords(updatedRecords);

    updateDashboard();
    renderHistory();

    if (workoutDate?.value === date) {
        renderWorkout();
    }

    alert("Workout record deleted.");
}

// =====================================
// SEARCH HISTORY
// =====================================

if (searchDate) {
    searchDate.addEventListener("change", renderHistory);
}

if (clearSearchButton) {
    clearSearchButton.addEventListener("click", () => {
        if (searchDate) {
            searchDate.value = "";
        }

        renderHistory();
    });
}

// =====================================
// DATE CHANGE
// =====================================

if (workoutDate) {
    workoutDate.addEventListener("change", renderWorkout);
}

// =====================================
// SAVE BUTTON
// =====================================

if (saveWorkoutButton) {
    saveWorkoutButton.addEventListener("click", saveWorkout);
}

// =====================================
// INITIALIZE WORKOUT TRACKER
// =====================================

updateDashboard();
renderHistory();
loadExerciseDatabase();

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
