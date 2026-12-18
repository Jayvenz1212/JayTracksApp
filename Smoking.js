
// =====================================
// JAYTRACKS - SMOKING TRACKER
// ACCUMULATING DAILY COUNTER
// =====================================

const STORAGE_KEY = "jaytracksSmokingRecords";

// =====================================
// LOAD RECORDS
// =====================================

function loadRecords() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "[]"
        );

        if (!Array.isArray(saved)) {
            return [];
        }

        return saved.filter(record =>
            record &&
            typeof record.date === "string" &&
            Number.isFinite(Number(record.count)) &&
            Number.isFinite(Number(record.cost))
        );
    } catch (error) {
        return [];
    }
}

let smokingRecords = loadRecords();

// =====================================
// ELEMENTS
// =====================================

const smokingForm = document.getElementById("smokingForm");
const recordDate = document.getElementById("recordDate");
const recordCount = document.getElementById("recordCount");
const recordCost = document.getElementById("recordCost");

const smokingFeedback = document.getElementById("smokingFeedback");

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

recordDate.value = getToday();

// =====================================
// MONEY FORMAT
// =====================================

function formatMoney(amount) {
    return Number(amount || 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP"
    });
}

// =====================================
// SAVE TO LOCAL STORAGE
// =====================================

function saveRecords() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(smokingRecords)
        );

        return true;
    } catch (error) {
        alert("Unable to save records. Browser storage may be full.");
        return false;
    }
}

// =====================================
// DAILY TOTALS
// =====================================

function getDailyTotal(date) {
    return smokingRecords
        .filter(record => record.date === date)
        .reduce(
            (total, record) => total + Number(record.count || 0),
            0
        );
}

function getDailyCost(date) {
    return smokingRecords
        .filter(record => record.date === date)
        .reduce(
            (total, record) => total + Number(record.cost || 0),
            0
        );
}

// =====================================
// FEEDBACK
// =====================================

function getSmokingFeedback(count) {
    if (count === 0) {
        return {
            title: "No Cigarettes Recorded",
            message:
                "You have no cigarettes recorded for this date. " +
                "Keeping track of smoke-free days can help you monitor your progress.",
            className: "neutral"
        };
    }

    return {
        title: "Smoking Recorded",
        message:
            "Your recorded total for this date is " + count +
            " cigarettes. Any amount of smoking carries health risks. " +
            "Stopping is the healthiest choice. If you want help, " +
            "consider talking with a healthcare professional or a trusted adult.",
        className: "warning"
    };
}

// =====================================
// UPDATE LIVE FEEDBACK
// =====================================

function updateSmokingFeedback() {
    const date = recordDate.value;

    if (!date) {
        smokingFeedback.className = "feedback neutral";
        smokingFeedback.textContent = "Select a date first.";
        return;
    }

    const savedTotal = getDailyTotal(date);

    const enteredValue = recordCount.value.trim();

    const enteredCount = enteredValue === ""
        ? 0
        : Number(enteredValue);

    const validEnteredCount =
        Number.isSafeInteger(enteredCount) &&
        enteredCount >= 0;

    const total = validEnteredCount
        ? savedTotal + enteredCount
        : savedTotal;

    const feedback = getSmokingFeedback(total);

    smokingFeedback.className =
        "feedback " + feedback.className;

    smokingFeedback.replaceChildren();

    const title = document.createElement("strong");
    title.textContent = feedback.title;

    const message = document.createElement("span");
    message.textContent = feedback.message;

    smokingFeedback.append(title, message);
}

// =====================================
// UPDATE SUMMARY
// =====================================

function updateSummary() {
    const totalCigarettes = smokingRecords.reduce(
        (total, record) =>
            total + Number(record.count || 0),
        0
    );

    const totalSpent = smokingRecords.reduce(
        (total, record) =>
            total + Number(record.cost || 0),
        0
    );

    const currentMonth = getToday().slice(0, 7);

    const monthlySpent = smokingRecords
        .filter(record =>
            record.date.startsWith(currentMonth)
        )
        .reduce(
            (total, record) =>
                total + Number(record.cost || 0),
            0
        );

    const daysRecorded = new Set(
        smokingRecords.map(record => record.date)
    ).size;

    document.getElementById("totalCigarettes").textContent =
        totalCigarettes;

    document.getElementById("totalSpent").textContent =
        formatMoney(totalSpent);

    document.getElementById("monthlySpent").textContent =
        formatMoney(monthlySpent);

    document.getElementById("totalRecords").textContent =
        daysRecorded;
}

// =====================================
// DATE CHANGE
// =====================================

recordDate.addEventListener("change", function() {
    recordCount.value = "";
    recordCost.value = "0";

    updateSmokingFeedback();
});

// =====================================
// LIVE INPUT FEEDBACK
// =====================================

recordCount.addEventListener(
    "input",
    updateSmokingFeedback
);

// =====================================
// MONEY INPUT BEHAVIOR
// =====================================

recordCost.addEventListener("focus", function() {
    if (this.value === "0") {
        this.value = "";
    }
});

recordCost.addEventListener("blur", function() {
    if (this.value.trim() === "") {
        this.value = "0";
    }
});

// =====================================
// SAVE DAILY ENTRY
// =====================================

smokingForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const date = recordDate.value;
    const countValue = recordCount.value.trim();
    const costValue = recordCost.value.trim();

    const count = Number(countValue);
    const cost = Number(costValue);

    if (!date) {
        alert("Please select a date.");
        return;
    }

    if (
        countValue === "" ||
        !Number.isSafeInteger(count) ||
        count < 0
    ) {
        alert("Please enter a valid whole number of cigarettes (0 or more).");
        return;
    }

    if (
        costValue === "" ||
        !Number.isFinite(cost) ||
        cost < 0
    ) {
        alert("Please enter a valid amount spent.");
        return;
    }

    const newRecord = {
        id: Date.now().toString() +
            Math.random().toString(16).slice(2),

        date: date,
        count: count,
        cost: cost
    };

    smokingRecords.push(newRecord);

    if (!saveRecords()) {
        smokingRecords.pop();
        return;
    }

    updateSummary();
    updateSmokingFeedback();
    displayHistory();

    recordCount.value = "";
    recordCost.value = "0";

    updateSmokingFeedback();

    alert(
        "Record saved successfully!\n\n" +
        "Date: " + date + "\n" +
        "Daily cigarette total: " +
        getDailyTotal(date) + "\n" +
        "Daily money spent: " +
        formatMoney(getDailyCost(date))
    );
});

// =====================================
// DISPLAY HISTORY
// =====================================

function displayHistory() {
    historyList.replaceChildren();

    let records = [...smokingRecords];

    const selectedDate = searchDate.value;

    if (selectedDate) {
        records = records.filter(
            record => record.date === selectedDate
        );

        searchMessage.textContent =
            "Search results for: " + selectedDate;
    } else {
        searchMessage.textContent = "";
    }

    records.sort((a, b) => {
        if (a.date !== b.date) {
            return b.date.localeCompare(a.date);
        }

        return String(b.id).localeCompare(String(a.id));
    });

    emptyMessage.style.display =
        records.length === 0 ? "block" : "none";

    // GROUP RECORDS BY DATE

    const groupedRecords = {};

    records.forEach(record => {
        if (!groupedRecords[record.date]) {
            groupedRecords[record.date] = [];
        }

        groupedRecords[record.date].push(record);
    });

    // CREATE DAILY HISTORY CARDS

    Object.keys(groupedRecords)
        .sort((a, b) => b.localeCompare(a))
        .forEach(date => {

            const dailyRecords = groupedRecords[date];

            const dailyTotal = dailyRecords.reduce(
                (total, record) =>
                    total + Number(record.count || 0),
                0
            );

            const dailyCost = dailyRecords.reduce(
                (total, record) =>
                    total + Number(record.cost || 0),
                0
            );

            const dailyCard = document.createElement("div");
            dailyCard.className = "history-card";

            const heading = document.createElement("h3");
            heading.textContent = "Daily Record - " + date;

            const total = document.createElement("p");
            total.textContent =
                "Total Cigarettes: " + dailyTotal;

            const totalCost = document.createElement("p");
            totalCost.className = "cost";
            totalCost.textContent =
                "Total Money Spent: " + formatMoney(dailyCost);

            const feedbackData = getSmokingFeedback(dailyTotal);

            const feedback = document.createElement("div");
            feedback.className =
                "history-feedback " + feedbackData.className;

            const feedbackTitle = document.createElement("strong");
            feedbackTitle.textContent = feedbackData.title;

            const feedbackMessage = document.createElement("p");
            feedbackMessage.textContent = feedbackData.message;

            feedback.append(feedbackTitle, feedbackMessage);

            dailyCard.append(
                heading,
                total,
                totalCost,
                feedback
            );

            const entryHeading = document.createElement("p");
            entryHeading.textContent = "Individual Entries:";

            dailyCard.appendChild(entryHeading);

            // INDIVIDUAL ENTRIES

            dailyRecords.forEach((record, index) => {
                const entry = document.createElement("div");
                entry.className = "entry-card";

                const entryText = document.createElement("p");

                entryText.textContent =
                    "Entry " + (index + 1) +
                    ": +" + record.count +
                    " cigarettes | " +
                    formatMoney(record.cost);

                const deleteButton = document.createElement("button");
                deleteButton.className = "delete-btn";
                deleteButton.textContent = "Delete Entry";

                deleteButton.addEventListener("click", function() {
                    deleteRecord(record.id);
                });

                entry.append(entryText, deleteButton);
                dailyCard.appendChild(entry);
            });

            historyList.appendChild(dailyCard);
        });
}

// =====================================
// DELETE INDIVIDUAL ENTRY
// =====================================

function deleteRecord(id) {
    if (!confirm("Are you sure you want to delete this entry?")) {
        return;
    }

    const oldRecords = smokingRecords;

    smokingRecords = smokingRecords.filter(
        record => record.id !== id
    );

    if (!saveRecords()) {
        smokingRecords = oldRecords;
        return;
    }

    updateSummary();
    updateSmokingFeedback();
    displayHistory();

    alert("Entry deleted successfully!");
}

// =====================================
// SEARCH HISTORY
// =====================================

searchDate.addEventListener("change", displayHistory);

// =====================================
// CLEAR SEARCH
// =====================================

clearSearch.addEventListener("click", function() {
    searchDate.value = "";
    displayHistory();
});

// =====================================
// INITIALIZE
// =====================================

updateSummary();
updateSmokingFeedback();
displayHistory();

// =====================================
// SERVICE WORKER
// =====================================

if ("serviceWorker" in navigator) {
    window.addEventListener("load", function() {
        navigator.serviceWorker.register("./sw.js")
            .catch(error => {
                console.error(
                    "Service Worker registration failed:",
                    error
                );
            });
    });
}
