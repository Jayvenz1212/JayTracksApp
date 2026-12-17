
// =====================================
// JAYTRACKS - SMOKING TRACKER
// ACCUMULATING DAILY COUNTER
// =====================================

const STORAGE_KEY = "jaytracksSmokingRecords";

// LOAD RECORDS
function loadRecords() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        return [];
    }
}

let smokingRecords = loadRecords();

// ELEMENTS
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

// TODAY'S DATE
function getToday() {
    const now = new Date();

    return now.getFullYear() + "-" +
        String(now.getMonth() + 1).padStart(2, "0") + "-" +
        String(now.getDate()).padStart(2, "0");
}

recordDate.value = getToday();

// MONEY INPUT BEHAVIOR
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

// GET TOTAL FOR SELECTED DATE
function getDailyTotal(date) {
    return smokingRecords
        .filter(record => record.date === date)
        .reduce((total, record) => total + Number(record.count || 0), 0);
}

// GET TOTAL MONEY FOR SELECTED DATE
function getDailyCost(date) {
    return smokingRecords
        .filter(record => record.date === date)
        .reduce((total, record) => total + Number(record.cost || 0), 0);
}

// MONEY FORMAT
function formatMoney(amount) {
    return Number(amount || 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP"
    });
}

// FEEDBACK BASED ON DAILY TOTAL
function getSmokingRating(count) {
    if (count === 0) {
        return {
            title: "No Cigarettes Recorded",
            message: "No cigarettes have been recorded for this date.",
            className: "neutral"
        };
    }

    if (count <= 5) {
        return {
            title: "Lower Recorded Amount",
            message: "You have recorded " + count + " cigarettes today. Even a small amount carries health risks. Stopping is the healthiest option.",
            className: "warning"
        };
    }

    if (count <= 9) {
        return {
            title: "Moderate Recorded Amount",
            message: "You have recorded " + count + " cigarettes today. Consider seeking support to stop smoking.",
            className: "warning"
        };
    }

    return {
        title: "High Recorded Amount",
        message: "You have recorded " + count + " cigarettes today. This represents substantial exposure to harmful substances. Consider seeking support from a healthcare professional to stop smoking.",
        className: "high"
    };
}

// SHOW FEEDBACK
function updateSmokingFeedback() {
    const date = recordDate.value;
    const total = getDailyTotal(date);
    const rating = getSmokingRating(total);

    smokingFeedback.className = "feedback " + rating.className;
    smokingFeedback.replaceChildren();

    const title = document.createElement("strong");
    title.textContent = rating.title;

    const message = document.createElement("span");
    message.textContent = rating.message;

    smokingFeedback.append(title, message);
}

// UPDATE SUMMARY
function updateSummary() {
    const totalCigarettes = smokingRecords.reduce(
        (total, record) => total + Number(record.count || 0),
        0
    );

    const totalSpent = smokingRecords.reduce(
        (total, record) => total + Number(record.cost || 0),
        0
    );

    const currentMonth = getToday().slice(0, 7);

    const monthlySpent = smokingRecords
        .filter(record => record.date.startsWith(currentMonth))
        .reduce(
            (total, record) => total + Number(record.cost || 0),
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

// SAVE TO LOCAL STORAGE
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

// CHANGE DATE
recordDate.addEventListener("change", function() {
    recordCount.value = "";
    recordCost.value = "0";

    updateSmokingFeedback();
});

// UPDATE FEEDBACK WHEN COUNT CHANGES
recordCount.addEventListener("input", updateSmokingFeedback);

// SAVE DAILY ENTRY
smokingForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const date = recordDate.value;
    const count = Number(recordCount.value);
    const cost = Number(recordCost.value);

    if (!date) {
        alert("Please select a date.");
        return;
    }

    if (
        recordCount.value.trim() === "" ||
        !Number.isSafeInteger(count) ||
        count < 1
    ) {
        alert("Please enter a whole number greater than zero.");
        return;
    }

    if (
        recordCost.value.trim() === "" ||
        !Number.isFinite(cost) ||
        cost < 0
    ) {
        alert("Please enter a valid amount.");
        return;
    }

    const newRecord = {
        id: Date.now().toString() + Math.random().toString(16).slice(2),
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
        "Entry saved! Your total for " + date +
        " is now " + getDailyTotal(date) + " cigarettes."
    );
});

// DISPLAY HISTORY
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

        return b.id.localeCompare(a.id);
    });

    emptyMessage.style.display =
        records.length === 0 ? "block" : "none";

    const groupedRecords = {};

    records.forEach(record => {
        if (!groupedRecords[record.date]) {
            groupedRecords[record.date] = [];
        }

        groupedRecords[record.date].push(record);
    });

    Object.keys(groupedRecords).forEach(date => {
        const dailyRecords = groupedRecords[date];

        const dailyTotal = dailyRecords.reduce(
            (total, record) => total + Number(record.count || 0),
            0
        );

        const dailyCost = dailyRecords.reduce(
            (total, record) => total + Number(record.cost || 0),
            0
        );

        const dailyCard = document.createElement("div");
        dailyCard.className = "history-card";

        const heading = document.createElement("h3");
        heading.textContent = "Daily Record - " + date;

        const total = document.createElement("p");
        total.textContent = "Total Cigarettes: " + dailyTotal;

        const totalCost = document.createElement("p");
        totalCost.className = "cost";
        totalCost.textContent =
            "Total Money Spent: " + formatMoney(dailyCost);

        const rating = getSmokingRating(dailyTotal);

        const feedback = document.createElement("div");
        feedback.className = "history-feedback " + rating.className;

        const ratingTitle = document.createElement("strong");
        ratingTitle.textContent = rating.title;

        const ratingMessage = document.createElement("p");
        ratingMessage.textContent = rating.message;

        feedback.append(ratingTitle, ratingMessage);

        dailyCard.append(heading, total, totalCost, feedback);

        const entryHeading = document.createElement("p");
        entryHeading.textContent = "Individual Entries:";
        dailyCard.appendChild(entryHeading);

        dailyRecords.forEach((record, index) => {
            const entry = document.createElement("div");
            entry.style.padding = "10px";
            entry.style.marginTop = "8px";
            entry.style.background = "#1f2937";
            entry.style.borderRadius = "7px";

            const entryText = document.createElement("p");
            entryText.textContent =
                "Entry " + (index + 1) +
                ": +" + record.count + " cigarettes | " +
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

// DELETE INDIVIDUAL ENTRY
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

// SEARCH HISTORY BY DATE
searchDate.addEventListener("change", displayHistory);

// CLEAR SEARCH
clearSearch.addEventListener("click", function() {
    searchDate.value = "";
    displayHistory();
});

// INITIALIZE
updateSummary();
updateSmokingFeedback();
displayHistory();
