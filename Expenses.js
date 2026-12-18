
/* =====================================
   JAYTRACKS - EXPENSE TRACKER
   ===================================== */

const STORAGE_KEY = "jayTracksDailyHistory";

let history = {};

try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");

    if (saved && typeof saved === "object" && !Array.isArray(saved)) {
        history = saved;
    }
} catch (error) {
    console.error("Could not load expense history:", error);
}

let selectedDate = getToday();
let historySearchDate = "";

/* =====================================
   ELEMENTS
   ===================================== */

const datePicker = document.getElementById("selectedDate");

const budgetForm = document.getElementById("dailyBudgetForm");
const expenseForm = document.getElementById("expenseForm");
const savingsForm = document.getElementById("savingsForm");

const expenseList = document.getElementById("expenseList");
const savingsList = document.getElementById("todaySavingsList");
const historyList = document.getElementById("historyList");

/* =====================================
   DATE
   ===================================== */

function getToday() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatDate(dateValue) {
    if (!dateValue) return "";

    const [year, month, day] = dateValue.split("-");

    return new Date(
        Number(year),
        Number(month) - 1,
        Number(day)
    ).toLocaleDateString("en-PH", {
        weekday: "short",
        year: "numeric",
        month: "short",
        day: "numeric"
    });
}

datePicker.value = selectedDate;

datePicker.addEventListener("change", function () {
    if (!this.value) return;

    selectedDate = this.value;
    updateDisplay();
});

/* =====================================
   MONEY
   ===================================== */

function formatMoney(amount) {
    return Number(amount || 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP"
    });
}

/* =====================================
   STORAGE
   ===================================== */

function saveHistory() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(history)
        );

        return true;

    } catch (error) {
        console.error("Storage error:", error);
        alert("Unable to save data. Browser storage may be full.");
        return false;
    }
}

/* =====================================
   DAILY RECORD
   ===================================== */

function createDayRecord(date) {
    if (!history[date] || typeof history[date] !== "object") {
        history[date] = {
            budget: 0,
            expenses: [],
            savings: []
        };
    }

    const record = history[date];

    record.budget = Number(record.budget) || 0;
    record.expenses = Array.isArray(record.expenses)
        ? record.expenses
        : [];
    record.savings = Array.isArray(record.savings)
        ? record.savings
        : [];

    return record;
}

function getSelectedRecord() {
    return createDayRecord(selectedDate);
}

/* =====================================
   CALCULATIONS
   ===================================== */

function getExpenseTotal(record) {
    return record.expenses.reduce(
        (total, item) => total + Number(item.amount || 0),
        0
    );
}

function getSavingsTotal(record) {
    return record.savings.reduce(
        (total, item) => total + Number(item.amount || 0),
        0
    );
}

function getRemaining(record) {
    return record.budget -
        getExpenseTotal(record) -
        getSavingsTotal(record);
}

/* =====================================
   ID GENERATOR
   ===================================== */

function createID() {
    if (window.crypto && crypto.randomUUID) {
        return crypto.randomUUID();
    }

    return String(Date.now()) + Math.random().toString(16).slice(2);
}

/* =====================================
   SAVE ALLOWANCE
   ===================================== */

budgetForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const input = document.getElementById("dailyBudgetInput");
    const amount = Number(input.value);

    if (!Number.isFinite(amount) || amount < 0) {
        alert("Please enter a valid allowance.");
        return;
    }

    const record = getSelectedRecord();

    const alreadyUsed =
        getExpenseTotal(record) + getSavingsTotal(record);

    if (amount < alreadyUsed) {
        alert("Your allowance cannot be lower than your existing expenses and savings.");
        return;
    }

    const oldBudget = record.budget;

    record.budget = amount;

    if (!saveHistory()) {
        record.budget = oldBudget;
        return;
    }

    this.reset();
    updateDisplay();

    alert("Allowance saved successfully!");
});

/* =====================================
   ADD EXPENSE
   ===================================== */

expenseForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const record = getSelectedRecord();

    const name = document.getElementById("expenseName").value.trim();
    const category = document.getElementById("expenseCategory").value;
    const amount = Number(
        document.getElementById("expenseAmount").value
    );

    if (record.budget <= 0) {
        alert("Please enter your allowance first.");
        return;
    }

    if (
        !name ||
        !category ||
        !Number.isFinite(amount) ||
        amount <= 0
    ) {
        alert("Please enter valid expense details.");
        return;
    }

    if (amount > getRemaining(record)) {
        alert("Expense cannot exceed your remaining balance.");
        return;
    }

    const expense = {
        id: createID(),
        name,
        category,
        amount
    };

    record.expenses.push(expense);

    if (!saveHistory()) {
        record.expenses.pop();
        return;
    }

    this.reset();
    updateDisplay();
});

/* =====================================
   ADD SAVINGS
   ===================================== */

savingsForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const record = getSelectedRecord();

    const amount = Number(
        document.getElementById("savingsAmount").value
    );

    if (record.budget <= 0) {
        alert("Please enter your allowance first.");
        return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid savings amount.");
        return;
    }

    if (amount > getRemaining(record)) {
        alert("Savings cannot exceed your remaining balance.");
        return;
    }

    const saving = {
        id: createID(),
        amount
    };

    record.savings.push(saving);

    if (!saveHistory()) {
        record.savings.pop();
        return;
    }

    this.reset();
    updateDisplay();
});

/* =====================================
   DELETE EXPENSE
   ===================================== */

function deleteExpense(date, id) {
    const record = history[date];

    if (!record) return;

    if (!confirm("Delete this expense?")) return;

    const oldExpenses = [...record.expenses];

    record.expenses = record.expenses.filter(
        item => item.id !== id
    );

    if (!saveHistory()) {
        record.expenses = oldExpenses;
        return;
    }

    updateDisplay();
}

/* =====================================
   DELETE SAVINGS
   ===================================== */

function deleteSaving(date, id) {
    const record = history[date];

    if (!record) return;

    if (!confirm("Delete this savings record?")) return;

    const oldSavings = [...record.savings];

    record.savings = record.savings.filter(
        item => item.id !== id
    );

    if (!saveHistory()) {
        record.savings = oldSavings;
        return;
    }

    updateDisplay();
}

/* =====================================
   DELETE DAILY HISTORY
   ===================================== */

function deleteDayHistory(date) {
    if (!history[date]) return;

    if (!confirm(`Delete all records for ${formatDate(date)}?`)) {
        return;
    }

    const deletedRecord = history[date];

    delete history[date];

    if (!saveHistory()) {
        history[date] = deletedRecord;
        return;
    }

    updateDisplay();

    alert("Daily history deleted successfully!");
}

/* =====================================
   DISPLAY EXPENSES
   ===================================== */

function displayExpenses(record) {
    const empty = document.getElementById("emptyMessage");

    expenseList.innerHTML = "";

    empty.style.display = record.expenses.length ? "none" : "block";

    record.expenses.forEach(expense => {
        const item = document.createElement("div");
        item.className = "expense-item";

        const details = document.createElement("div");
        details.className = "item-details";

        const name = document.createElement("strong");
        name.textContent = expense.name;

        const category = document.createElement("small");
        category.textContent = expense.category;

        details.append(name, category);

        const amount = document.createElement("strong");
        amount.textContent = formatMoney(expense.amount);

        const remove = document.createElement("button");
        remove.className = "delete-btn";
        remove.textContent = "Delete";

        remove.addEventListener("click", () => {
            deleteExpense(selectedDate, expense.id);
        });

        item.append(details, amount, remove);
        expenseList.appendChild(item);
    });
}

/* =====================================
   DISPLAY SAVINGS
   ===================================== */

function displaySavings(record) {
    const empty = document.getElementById("emptySavingsMessage");

    savingsList.innerHTML = "";

    empty.style.display = record.savings.length ? "none" : "block";

    record.savings.forEach(saving => {
        const item = document.createElement("div");
        item.className = "saving-item";

        const amount = document.createElement("strong");
        amount.textContent = formatMoney(saving.amount);

        const remove = document.createElement("button");
        remove.className = "delete-btn";
        remove.textContent = "Delete";

        remove.addEventListener("click", () => {
            deleteSaving(selectedDate, saving.id);
        });

        item.append(amount, remove);
        savingsList.appendChild(item);
    });
}

/* =====================================
   SEARCH HISTORY
   ===================================== */

document.getElementById("searchHistoryBtn")
.addEventListener("click", function () {
    const searchDate = document.getElementById("historySearchDate").value;

    if (!searchDate) {
        alert("Please select a date to search.");
        return;
    }

    historySearchDate = searchDate;
    displayHistory();
});

/* =====================================
   SHOW ALL HISTORY
   ===================================== */

document.getElementById("clearHistorySearch")
.addEventListener("click", function () {
    historySearchDate = "";

    document.getElementById("historySearchDate").value = "";

    displayHistory();
});

/* =====================================
   DISPLAY HISTORY
   ===================================== */

function displayHistory() {
    const empty = document.getElementById("emptyHistory");
    const message = document.getElementById("searchMessage");

    historyList.innerHTML = "";

    let dates = Object.keys(history).sort(
        (a, b) => b.localeCompare(a)
    );

    if (historySearchDate) {
        dates = dates.filter(date => date === historySearchDate);

        message.textContent = dates.length
            ? `Showing history for ${formatDate(historySearchDate)}`
            : `No history found for ${formatDate(historySearchDate)}.`;
    } else {
        message.textContent = "";
    }

    empty.style.display = dates.length ? "none" : "block";

    empty.textContent = historySearchDate
        ? "No history found for this date."
        : "No history available yet.";

    dates.forEach(date => {
        const record = createDayRecord(date);

        const row = document.createElement("tr");

        const values = [
            formatDate(date),
            formatMoney(record.budget),
            formatMoney(getExpenseTotal(record)),
            formatMoney(getSavingsTotal(record)),
            formatMoney(getRemaining(record))
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-day-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            deleteDayHistory(date);
        });

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);

        historyList.appendChild(row);
    });
}

/* =====================================
   CONNECTION STATUS
   ===================================== */

function updateConnectionStatus() {
    const status = document.getElementById("connectionStatus");

    if (navigator.onLine) {
        status.textContent = "● Online";
        status.style.color = "#4ade80";
    } else {
        status.textContent = "● Offline Mode";
        status.style.color = "#facc15";
    }
}

window.addEventListener("online", updateConnectionStatus);
window.addEventListener("offline", updateConnectionStatus);

/* =====================================
   UPDATE DASHBOARD
   ===================================== */

function updateDisplay() {
    const record = getSelectedRecord();

    const expenses = getExpenseTotal(record);
    const savings = getSavingsTotal(record);
    const remaining = getRemaining(record);

    document.getElementById("currentDate").textContent =
        formatDate(selectedDate);

    document.getElementById("budgetDisplay").textContent =
        formatMoney(record.budget);

    document.getElementById("summaryBudget").textContent =
        formatMoney(record.budget);

    document.getElementById("expenseDisplay").textContent =
        formatMoney(expenses);

    document.getElementById("todaySavingsDisplay").textContent =
        formatMoney(savings);

    document.getElementById("remainingDisplay").textContent =
        formatMoney(remaining);

    const used = expenses + savings;

    const percentage = record.budget > 0
        ? Math.min((used / record.budget) * 100, 100)
        : 0;

    document.getElementById("progressFill").style.width =
        percentage + "%";

    let message = "Enter your allowance to begin.";

    if (record.budget > 0) {
        message = remaining < 0
            ? "You have exceeded your daily allowance."
            : `${percentage.toFixed(1)}% of your allowance has been used.`;
    }

    document.getElementById("budgetMessage").textContent = message;

    const allRecords = Object.values(history);

    const totalSavings = allRecords.reduce(
        (total, day) => total + getSavingsTotal({
            savings: Array.isArray(day.savings) ? day.savings : []
        }),
        0
    );

    const savingDays = allRecords.filter(day =>
        getSavingsTotal({
            savings: Array.isArray(day.savings) ? day.savings : []
        }) > 0
    ).length;

    document.getElementById("totalSavingsDisplay").textContent =
        formatMoney(totalSavings);

    document.getElementById("savingDaysDisplay").textContent =
        savingDays;

    displayExpenses(record);
    displaySavings(record);
    displayHistory();
}

/* =====================================
   START JAYTRACKS
   ===================================== */

updateConnectionStatus();
updateDisplay();
