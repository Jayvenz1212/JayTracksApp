
/* =========================================
   JAYTRACKS - DAILY EXPENSE TRACKER
   Budget Breakdown + Emergency Savings
   ========================================= */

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


/* =========================================
   ELEMENTS
   ========================================= */

const datePicker = document.getElementById("selectedDate");

const budgetForm = document.getElementById("dailyBudgetForm");
const expenseForm = document.getElementById("expenseForm");
const savingsForm = document.getElementById("savingsForm");
const emergencyForm = document.getElementById("emergencySavingsForm");

const expenseList = document.getElementById("expenseList");
const savingsList = document.getElementById("todaySavingsList");
const emergencySavingsList = document.getElementById("emergencySavingsList");
const historyList = document.getElementById("historyList");


/* =========================================
   BUDGET ALLOCATION
   ========================================= */

// Based on the original ₱300 allocation.
const BUDGET_ALLOCATION = {
    transportation: 1 / 3,
    food: 1 / 3,
    savings: 1 / 6,
    school: 0.10,
    emergency: 1 / 15
};

function calculateBudgetBreakdown(budget) {
    const totalCents = Math.round(Number(budget || 0) * 100);

    const transportation = Math.round(
        totalCents * BUDGET_ALLOCATION.transportation
    );

    const food = Math.round(
        totalCents * BUDGET_ALLOCATION.food
    );

    const savings = Math.round(
        totalCents * BUDGET_ALLOCATION.savings
    );

    const school = Math.round(
        totalCents * BUDGET_ALLOCATION.school
    );

    // Remaining cents go to Emergency to guarantee the total.
    const emergency =
        totalCents -
        transportation -
        food -
        savings -
        school;

    return {
        transportation: transportation / 100,
        food: food / 100,
        savings: savings / 100,
        school: school / 100,
        emergency: emergency / 100
    };
}


/* =========================================
   DATE FUNCTIONS
   ========================================= */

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


/* =========================================
   MONEY FUNCTIONS
   ========================================= */

function formatMoney(amount) {
    return Number(amount || 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP"
    });
}

function toCents(amount) {
    return Math.round(Number(amount || 0) * 100);
}


/* =========================================
   SAVE HISTORY
   ========================================= */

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


/* =========================================
   DAILY RECORD
   ========================================= */

function createDayRecord(date) {
    if (
        !history[date] ||
        typeof history[date] !== "object" ||
        Array.isArray(history[date])
    ) {
        history[date] = {
            budget: 0,
            expenses: [],
            savings: [],
            emergencySavings: []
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

    // Adds this property to older records without deleting anything.
    record.emergencySavings = Array.isArray(record.emergencySavings)
        ? record.emergencySavings
        : [];

    return record;
}

function getSelectedRecord() {
    return createDayRecord(selectedDate);
}


/* =========================================
   TOTAL CALCULATIONS
   ========================================= */

function getExpenseTotal(record) {
    return record.expenses.reduce(
        (total, item) => total + toCents(item.amount),
        0
    ) / 100;
}

function getSavingsTotal(record) {
    return record.savings.reduce(
        (total, item) => total + toCents(item.amount),
        0
    ) / 100;
}

function getEmergencySavingsTotal(record) {
    return record.emergencySavings.reduce(
        (total, item) => total + toCents(item.amount),
        0
    ) / 100;
}

function getRemaining(record) {
    const budget = toCents(record.budget);

    const expenses = toCents(getExpenseTotal(record));
    const savings = toCents(getSavingsTotal(record));
    const emergency = toCents(getEmergencySavingsTotal(record));

    return (budget - expenses - savings - emergency) / 100;
}

function createID() {
    if (window.crypto && crypto.randomUUID) {
        return crypto.randomUUID();
    }

    return String(Date.now()) + Math.random().toString(16).slice(2);
}


/* =========================================
   SAVE ALLOWANCE
   ========================================= */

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
        toCents(getExpenseTotal(record)) +
        toCents(getSavingsTotal(record)) +
        toCents(getEmergencySavingsTotal(record));

    if (toCents(amount) < alreadyUsed) {
        alert(
            "Your allowance cannot be lower than your existing expenses and savings."
        );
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


/* =========================================
   ADD EXPENSE
   ========================================= */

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

    if (toCents(amount) > toCents(getRemaining(record))) {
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


/* =========================================
   ADD REGULAR SAVINGS
   ========================================= */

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

    if (toCents(amount) > toCents(getRemaining(record))) {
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


/* =========================================
   ADD EMERGENCY SAVINGS
   ========================================= */

emergencyForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const record = getSelectedRecord();

    const amount = Number(
        document.getElementById("emergencySavingsAmount").value
    );

    if (record.budget <= 0) {
        alert("Please enter your allowance first.");
        return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid emergency savings amount.");
        return;
    }

    if (toCents(amount) > toCents(getRemaining(record))) {
        alert("Emergency savings cannot exceed your remaining balance.");
        return;
    }

    const saving = {
        id: createID(),
        amount
    };

    record.emergencySavings.push(saving);

    if (!saveHistory()) {
        record.emergencySavings.pop();
        return;
    }

    this.reset();

    updateDisplay();
});


/* =========================================
   DELETE EXPENSE
   ========================================= */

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


/* =========================================
   DELETE REGULAR SAVINGS
   ========================================= */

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


/* =========================================
   DELETE EMERGENCY SAVINGS
   ========================================= */

function deleteEmergencySaving(date, id) {
    const record = history[date];

    if (!record) return;

    if (!confirm("Delete this emergency savings record?")) return;

    const oldSavings = [...record.emergencySavings];

    record.emergencySavings = record.emergencySavings.filter(
        item => item.id !== id
    );

    if (!saveHistory()) {
        record.emergencySavings = oldSavings;
        return;
    }

    updateDisplay();
}


/* =========================================
   DELETE DAILY HISTORY
   ========================================= */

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

    // Do not recreate the deleted record.
    updateDisplay();

    alert("Daily history deleted successfully!");
}


/* =========================================
   DISPLAY EXPENSES
   ========================================= */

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


/* =========================================
   DISPLAY REGULAR SAVINGS
   ========================================= */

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


/* =========================================
   DISPLAY EMERGENCY SAVINGS
   ========================================= */

function displayEmergencySavings(record) {
    emergencySavingsList.innerHTML = "";

    const empty = document.getElementById(
        "emptyEmergencySavingsMessage"
    );

    empty.style.display = record.emergencySavings.length
        ? "none"
        : "block";

    record.emergencySavings.forEach(saving => {
        const item = document.createElement("div");
        item.className = "saving-item";

        const label = document.createElement("strong");
        label.textContent = "Emergency Savings";

        const amount = document.createElement("strong");
        amount.textContent = formatMoney(saving.amount);

        const remove = document.createElement("button");
        remove.className = "delete-btn";
        remove.textContent = "Delete";

        remove.addEventListener("click", () => {
            deleteEmergencySaving(selectedDate, saving.id);
        });

        item.append(label, amount, remove);

        emergencySavingsList.appendChild(item);
    });

    document.getElementById("emergencySavingsTotal").textContent =
        formatMoney(getEmergencySavingsTotal(record));
}


/* =========================================
   BUDGET BREAKDOWN
   ========================================= */

function displayBudgetBreakdown(record) {
    const allocation = calculateBudgetBreakdown(record.budget);

    const actual = {
        transportation: 0,
        food: 0,
        school: 0,
        emergency: 0
    };

    // Calculate actual expense amounts by category.
    record.expenses.forEach(expense => {
        const amount = Number(expense.amount || 0);

        if (expense.category === "Transportation") {
            actual.transportation += amount;
        }

        else if (expense.category === "Food") {
            actual.food += amount;
        }

        else if (
            expense.category === "School Expenses" ||
            expense.category === "Personal / Other"
        ) {
            actual.school += amount;
        }

        else if (expense.category === "Emergency") {
            actual.emergency += amount;
        }
    });

    const actualSavings = getSavingsTotal(record);

    const actualEmergencySavings =
        getEmergencySavingsTotal(record);

    const rows = [
        {
            key: "transportation",
            planned: allocation.transportation,
            spent: actual.transportation
        },
        {
            key: "food",
            planned: allocation.food,
            spent: actual.food
        },
        {
            key: "savings",
            planned: allocation.savings,
            spent: actualSavings
        },
        {
            key: "school",
            planned: allocation.school,
            spent: actual.school
        },
        {
            key: "emergency",
            planned: allocation.emergency,
            spent: actualEmergencySavings
        }
    ];

    rows.forEach(row => {
        const plannedElement = document.getElementById(
            `planned-${row.key}`
        );

        const actualElement = document.getElementById(
            row.key === "emergency"
                ? "actual-emergency"
                : `actual-${row.key}`
        );

        const remainingElement = document.getElementById(
            `remaining-${row.key}`
        );

        const fillElement = document.getElementById(
            `fill-${row.key}`
        );

        if (plannedElement) {
            plannedElement.textContent = formatMoney(row.planned);
        }

        if (actualElement) {
            actualElement.textContent = formatMoney(row.spent);
        }

        if (remainingElement) {
            remainingElement.textContent = formatMoney(
                row.planned - row.spent
            );
        }

        if (fillElement) {
            const percentage = row.planned > 0
                ? Math.min((row.spent / row.planned) * 100, 100)
                : 0;

            fillElement.style.width = percentage + "%";
        }
    });

    // Show emergency expenses separately.
    document.getElementById("actual-emergency-expenses").textContent =
        formatMoney(actual.emergency);

    // The emergency allocation is shared by emergency expenses
    // and emergency savings.
    const emergencyUsed =
        actual.emergency + actualEmergencySavings;

    document.getElementById("remaining-emergency").textContent =
        formatMoney(allocation.emergency - emergencyUsed);

    const emergencyFill = document.getElementById("fill-emergency");

    const emergencyPercentage = allocation.emergency > 0
        ? Math.min(
            (emergencyUsed / allocation.emergency) * 100,
            100
        )
        : 0;

    emergencyFill.style.width = emergencyPercentage + "%";

    // Total planned allocation.
    const totalPlanned = Object.values(allocation).reduce(
        (total, amount) => total + amount,
        0
    );

    document.getElementById("allocationTotal").textContent =
        formatMoney(totalPlanned);
}


/* =========================================
   SEARCH HISTORY
   ========================================= */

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

document.getElementById("clearHistorySearch")
.addEventListener("click", function () {
    historySearchDate = "";

    document.getElementById("historySearchDate").value = "";

    displayHistory();
});


/* =========================================
   DISPLAY HISTORY
   ========================================= */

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
        // Only existing dates are processed here.
        const record = createDayRecord(date);

        const row = document.createElement("tr");

        const values = [
            formatDate(date),
            formatMoney(record.budget),
            formatMoney(getExpenseTotal(record)),
            formatMoney(getSavingsTotal(record)),
            formatMoney(getEmergencySavingsTotal(record)),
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


/* =========================================
   CONNECTION STATUS
   ========================================= */

function updateConnectionStatus() {
    const status = document.getElementById("connectionStatus");

    if (!status) return;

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


/* =========================================
   UPDATE DISPLAY
   ========================================= */

function updateDisplay() {

    // IMPORTANT:
    // Do not recreate a deleted date.
    const record = history[selectedDate]
        ? createDayRecord(selectedDate)
        : {
            budget: 0,
            expenses: [],
            savings: [],
            emergencySavings: []
        };

    const expenses = getExpenseTotal(record);

    const savings = getSavingsTotal(record);

    const emergencySavings = getEmergencySavingsTotal(record);

    const remaining = getRemaining(record);


    // Date.
    document.getElementById("currentDate").textContent =
        formatDate(selectedDate);


    // Main summary.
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


    // Allowance usage.
    const used = expenses + savings + emergencySavings;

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


    // Total accumulated regular savings.
    const allRecords = Object.values(history);

    const totalSavings = allRecords.reduce(
        (total, day) => {
            const daySavings = Array.isArray(day.savings)
                ? day.savings
                : [];

            return total + daySavings.reduce(
                (sum, item) => sum + toCents(item.amount),
                0
            );
        },
        0
    ) / 100;

    const savingDays = allRecords.filter(day => {
        const daySavings = Array.isArray(day.savings)
            ? day.savings
            : [];

        return daySavings.some(item => toCents(item.amount) > 0);
    }).length;

    document.getElementById("totalSavingsDisplay").textContent =
        formatMoney(totalSavings);

    document.getElementById("savingDaysDisplay").textContent =
        savingDays;


    // Total accumulated emergency savings.
    const totalEmergencySavings = allRecords.reduce(
        (total, day) => {
            const daySavings = Array.isArray(day.emergencySavings)
                ? day.emergencySavings
                : [];

            return total + daySavings.reduce(
                (sum, item) => sum + toCents(item.amount),
                0
            );
        },
        0
    ) / 100;

    // Selected date's emergency total.
    document.getElementById("emergencySavingsTotal").textContent =
        formatMoney(
            totalEmergencySavings
        );


    // Refresh all sections.
    displayExpenses(record);

    displaySavings(record);

    displayEmergencySavings(record);

    displayBudgetBreakdown(record);

    displayHistory();
}


/* =========================================
   INITIALIZE
   ========================================= */

updateConnectionStatus();

updateDisplay();
