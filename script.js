// =============================
// DOM Elements
// =============================

const form = document.getElementById("transaction-form");

const title = document.getElementById("title");
const amount = document.getElementById("amount");
const date = document.getElementById("date");
const category = document.getElementById("category");
const type = document.getElementById("type");
const note = document.getElementById("note");
const search = document.getElementById("search");
const filterCategory = document.getElementById("filter-category");
const filterType = document.getElementById("filter-type");
const filterDate = document.getElementById("filter-date");
const clearFilter = document.querySelector(".clear-btn");

const incomeCard = document.getElementById("income");
const expenseCard = document.getElementById("expense");
const balanceCard = document.getElementById("balance");
const transactionCount = document.getElementById("transactions");

const transactionList = document.getElementById("transaction-list");

const chartCanvas = document.getElementById("expenseChart");

const budgetAmount = document.getElementById("budgetAmount");
const remainingBudget = document.getElementById("remainingBudget");
const progressBar = document.getElementById("progressBar");
const setBudgetBtn = document.getElementById("setBudgetBtn");

let budget = Number(localStorage.getItem("budget")) || 0;

let expenseChart;
// =============================
// Global Variables
// =============================

let transactions = [];

// =============================
// Local Storage Functions
// =============================

function saveTransactions() {

    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );

}

function loadTransactions() {

    const storedTransactions = localStorage.getItem("transactions");

    if (storedTransactions) {

        transactions = JSON.parse(storedTransactions);

    }

}

// Prevent future dates
date.max = new Date().toISOString().split("T")[0];

// =============================
// Add Transaction
// =============================

form.addEventListener("submit", function (e) {

    e.preventDefault();

    if (
        title.value.trim() === "" ||
        amount.value === "" ||
        date.value === "" ||
        category.value === "" ||
        type.value === ""
    ) {
        alert("Please fill all required fields.");
        return;
    }

    if (Number(amount.value) <= 0) {
        alert("Amount must be greater than zero.");
        return;
    }

    const transaction = {
        id: Date.now(),
        title: title.value.trim(),
        amount: Number(amount.value),
        date: date.value,
        category: category.value,
        type: type.value,
        note: note.value.trim()
    };

    transactions.push(transaction);
    saveTransactions();

    displayTransactions();
    updateSummary();

    form.reset();
    date.max = new Date().toISOString().split("T")[0];
    title.focus();

});

// =============================
// Display Transactions
// =============================

function displayTransactions(list = transactions) {

    transactionList.innerHTML = "";

    if (list.length === 0) {

        transactionList.innerHTML = `
        <tr>
            <td colspan="6">
                No Transactions Found
            </td>
        </tr>
        `;

        return;
    }

    list.forEach(transaction => {

        const row = document.createElement("tr");

        row.innerHTML = `

            <td>${formatDate(transaction.date)}</td>

            <td>
                <strong>${transaction.title}</strong><br>
                <small>${transaction.note}</small>
            </td>

            <td>${transaction.category}</td>

            <td>
                <span class="badge ${transaction.type}">
                    ${transaction.type.toUpperCase()}
                </span>
            </td>

            <td>${formatCurrency(transaction.amount)}</td>

            <td>

                <button
                    class="edit-btn"
                    onclick="editTransaction(${transaction.id})">

                    <i class="fa-solid fa-pen"></i>

                </button>

                <button
                    class="delete-btn"
                    onclick="deleteTransaction(${transaction.id})">

                    <i class="fa-solid fa-trash"></i>

                </button>

            </td>

        `;

        transactionList.appendChild(row);

    });

}

// =============================
// Update Summary Cards
// =============================

function updateSummary() {

    let income = 0;

    let expense = 0;

    transactions.forEach(transaction => {

        if (transaction.type === "income") {

            income += transaction.amount;

        } else {

            expense += transaction.amount;

        }

    });

    const balance = income - expense;

    incomeCard.textContent = formatCurrency(income);

    expenseCard.textContent = formatCurrency(expense);

    balanceCard.textContent = formatCurrency(balance);

    transactionCount.textContent = transactions.length;
    updateChart();
    updateBudget();
}

// =============================
// Delete Transaction
// =============================

function deleteTransaction(id) {

    transactions = transactions.filter(
        transaction => transaction.id !== id
    );

    saveTransactions();
     
    displayTransactions();

    updateSummary();

}

// =============================
// Edit Transaction
// =============================

function editTransaction(id) {

    const transaction = transactions.find(item => item.id === id);

    title.value = transaction.title;
    amount.value = transaction.amount;
    date.value = transaction.date;
    category.value = transaction.category;
    type.value = transaction.type;
    note.value = transaction.note;

    deleteTransaction(id);

}

// =============================
// Format Date
// =============================

function formatDate(date) {

    return new Date(date).toLocaleDateString("en-IN", {

        day: "2-digit",
        month: "short",
        year: "numeric"

    });

}

// =============================
// Format Currency
// =============================

function formatCurrency(amount) {

    return amount.toLocaleString("en-IN", {

        style: "currency",
        currency: "INR"

    });

}

// =============================
// Initial Load
// =============================

loadTransactions();

displayTransactions();

updateSummary();

// =============================
// Expense Chart
// =============================

function updateChart(){

    let income = 0;

    let expense = 0;

    transactions.forEach(transaction=>{

        if(transaction.type==="income"){

            income += transaction.amount;

        }

        else{

            expense += transaction.amount;

        }

    });

    if(expenseChart){

        expenseChart.destroy();

    }

    expenseChart = new Chart(chartCanvas,{

        type:"doughnut",

        data:{

            labels:["Income","Expense"],

            datasets:[{

                data:[income,expense],

                backgroundColor:[
                    "#16a34a",
                    "#ef4444"
                ],

                borderWidth:2

            }]

        },

        options:{

            responsive:true,

            maintainAspectRatio:false,

            plugins:{

                legend:{

                    position:"bottom"

                }

            }

        }

    });

}
// =============================
// Search
// =============================

search.addEventListener("input", applyFilters);

function applyFilters() {

    let filtered = [...transactions];

    // Search
    const searchValue = search.value.toLowerCase();

    if (searchValue !== "") {

        filtered = filtered.filter(transaction =>

            transaction.title.toLowerCase().includes(searchValue) ||

            transaction.category.toLowerCase().includes(searchValue) ||

            transaction.note.toLowerCase().includes(searchValue)

        );

    }

    // Category Filter
    if (filterCategory.value !== "All Categories") {

        filtered = filtered.filter(transaction =>

            transaction.category === filterCategory.value

        );

    }

    // Type Filter
    if (filterType.value !== "All Types") {

        filtered = filtered.filter(transaction =>

            transaction.type.toLowerCase() === filterType.value.toLowerCase()

        );

    }

    // Date Filter

    const today = new Date();

    if (filterDate.value === "This Month") {

        filtered = filtered.filter(transaction => {

            const d = new Date(transaction.date);

            return d.getMonth() === today.getMonth() &&
                   d.getFullYear() === today.getFullYear();

        });

    }

    if (filterDate.value === "Last Month") {

        filtered = filtered.filter(transaction => {

            const d = new Date(transaction.date);

            let month = today.getMonth() - 1;
            let year = today.getFullYear();

            if(month < 0){
                month = 11;
                year--;
            }

            return d.getMonth() === month &&
                   d.getFullYear() === year;

        });

    }

    if (filterDate.value === "This Year") {

        filtered = filtered.filter(transaction => {

            return new Date(transaction.date).getFullYear() === today.getFullYear();

        });

    }

    displayTransactions(filtered);

}
filterCategory.addEventListener("change", applyFilters);

filterType.addEventListener("change", applyFilters);

filterDate.addEventListener("change", applyFilters);

clearFilter.addEventListener("click", function () {

    search.value = "";

    filterCategory.selectedIndex = 0;

    filterType.selectedIndex = 0;

    filterDate.selectedIndex = 0;

    displayTransactions();

});

setBudgetBtn.addEventListener("click", function(){

    const value = prompt("Enter Monthly Budget");

    if(value===null) return;

    if(value==="" || Number(value)<=0){

        alert("Enter valid budget.");

        return;

    }

    budget = Number(value);

    localStorage.setItem("budget",budget);

    updateBudget();

});

function updateBudget(){

    let expense=0;

    transactions.forEach(transaction=>{

        if(transaction.type==="expense"){

            expense+=transaction.amount;

        }

    });

    budgetAmount.textContent=formatCurrency(budget);

    const remaining=budget-expense;

    remainingBudget.textContent=formatCurrency(remaining);

    let percentage=0;

    if(budget>0){

        percentage=(expense/budget)*100;

    }

    if(percentage>100){

        percentage=100;

    }

    progressBar.style.width=percentage+"%";

    if(percentage<70){

        progressBar.style.background="#22c55e";

    }

    else if(percentage<90){

        progressBar.style.background="#f59e0b";

    }

    else{

        progressBar.style.background="#ef4444";

    }

    if(expense>budget && budget>0){

        alert("⚠ Budget Exceeded!");

    }

}