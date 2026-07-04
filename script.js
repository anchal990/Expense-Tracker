/*=========================================
    EXPENSE TRACKER PRO
    Developed by Anchal
=========================================*/

// =======================================
// LOADER
// =======================================

window.addEventListener("load", () => {

    const loader = document.getElementById("loader");

    if (loader) {

        setTimeout(() => {

            loader.style.opacity = "0";

            loader.style.visibility = "hidden";

        }, 800);

    }

});

// =======================================
// DOM ELEMENTS
// =======================================

const form = document.getElementById("transactionForm");

const text = document.getElementById("text");

const amount = document.getElementById("amount");

const category = document.getElementById("category");

const type = document.getElementById("type");

const date = document.getElementById("date");

const transactionList =
document.getElementById("transactionList");

const balance =
document.getElementById("balance");

const income =
document.getElementById("income");

const expense =
document.getElementById("expense");

const saving =
document.getElementById("saving");

const count =
document.getElementById("count");

// =======================================
// LOCAL STORAGE
// =======================================

let transactions =
JSON.parse(localStorage.getItem("transactions")) || [];

// =======================================
// SAVE DATA
// =======================================

function updateStorage() {

    localStorage.setItem(

        "transactions",

        JSON.stringify(transactions)

    );

}

// =======================================
// ADD TRANSACTION
// =======================================

if (form) {

form.addEventListener("submit", function(e){

    e.preventDefault();

    if(

        text.value.trim()==="" ||

        amount.value===""

    ){

        showToast("Please fill all fields.");

        return;

    }

    const transaction={

        id:Date.now(),

        text:text.value,

        amount:Number(amount.value),

        category:category.value,

        type:type.value,

        date:date.value

    };

    transactions.push(transaction);

    updateStorage();

    renderTransactions();

    calculateBalance();

    updatePieChart();

    updateBarChart();

    updateBudget();

    showToast("Transaction Added Successfully ✅");

    form.reset();

});

}

// =======================================
// DARK MODE
// =======================================

const themeBtn =
document.getElementById("themeBtn");

if(

localStorage.getItem("theme")==="dark"

){

document.body.classList.add("dark");

if(themeBtn){

themeBtn.innerHTML=

'<i class="fa-solid fa-sun"></i>';

}

}

if(themeBtn){

themeBtn.addEventListener("click",()=>{

document.body.classList.toggle("dark");

if(document.body.classList.contains("dark")){

localStorage.setItem("theme","dark");

themeBtn.innerHTML=

'<i class="fa-solid fa-sun"></i>';

}

else{

localStorage.setItem("theme","light");

themeBtn.innerHTML=

'<i class="fa-solid fa-moon"></i>';

}

});

}

// =======================================
// SCROLL PROGRESS BAR
// =======================================

window.addEventListener("scroll",()=>{

const progress=

document.getElementById("progressBar");

if(!progress) return;

const totalHeight=

document.documentElement.scrollHeight-

window.innerHeight;

const progressHeight=

(window.pageYOffset/totalHeight)*100;

progress.style.width=

progressHeight+"%";

});

// =======================================
// CATEGORY ICONS
// =======================================

function getIcon(category){

    switch(category){

        case "Salary":
            return '<i class="fa-solid fa-money-bill-wave"></i>';

        case "Food":
            return '<i class="fa-solid fa-utensils"></i>';

        case "Shopping":
            return '<i class="fa-solid fa-bag-shopping"></i>';

        case "Travel":
            return '<i class="fa-solid fa-plane"></i>';

        case "Medical":
            return '<i class="fa-solid fa-heart-pulse"></i>';

        case "Education":
            return '<i class="fa-solid fa-book"></i>';

        case "Bills":
            return '<i class="fa-solid fa-file-invoice-dollar"></i>';

        case "Entertainment":
            return '<i class="fa-solid fa-film"></i>';

        default:
            return '<i class="fa-solid fa-wallet"></i>';

    }

}

// =======================================
// RENDER TRANSACTIONS
// =======================================

function renderTransactions(){

    if(!transactionList) return;

    transactionList.innerHTML="";

    if(transactions.length===0){

        transactionList.innerHTML=`

        <div class="empty">

            <i class="fa-solid fa-wallet"></i>

            <h2>No Transactions Yet</h2>

            <p>Add your first transaction.</p>

        </div>

        `;

        return;

    }

    transactions
    .slice()
    .reverse()
    .forEach(item=>{

        const card=document.createElement("div");

        card.className="transaction-card";

        card.innerHTML=`

        <div class="transaction-left">

            <div class="transaction-icon">

                ${getIcon(item.category)}

            </div>

            <div class="transaction-info">

                <h3>${item.text}</h3>

                <p>${item.category} • ${item.date}</p>

            </div>

        </div>

        <div class="transaction-right">

            <h3 class="${
                item.type==="income"
                ? "income-text"
                : "expense-text"
            }">

            ${
                item.type==="income"
                ? "+"
                : "-"
            }₹${item.amount.toLocaleString()}

            </h3>

            <div class="actions">

                <button
                class="edit-btn"
                onclick="editTransaction(${item.id})">

                <i class="fa-solid fa-pen"></i>

                </button>

                <button
                class="delete-btn"
                onclick="deleteTransaction(${item.id})">

                <i class="fa-solid fa-trash"></i>

                </button>

            </div>

        </div>

        `;

        transactionList.appendChild(card);

    });

}

// =======================================
// DELETE TRANSACTION
// =======================================

function deleteTransaction(id){

    transactions=transactions.filter(

        item=>item.id!==id

    );

    updateStorage();

    renderTransactions();

    calculateBalance();

    updatePieChart();

    updateBarChart();

    updateBudget();

    showToast("Transaction Deleted 🗑️");

}

// =======================================
// EDIT TRANSACTION
// =======================================

function editTransaction(id){

    const item=transactions.find(

        t=>t.id===id

    );

    if(!item) return;

    text.value=item.text;

    amount.value=item.amount;

    category.value=item.category;

    type.value=item.type;

    date.value=item.date;

    deleteTransaction(id);

    window.scrollTo({

        top:0,

        behavior:"smooth"

    });

}

// =======================================
// ANIMATED COUNTER
// =======================================

function animateValue(element, start, end, duration = 600){

    if(!element) return;

    let startTime = null;

    function animation(currentTime){

        if(!startTime){
            startTime = currentTime;
        }

        const progress = Math.min(
            (currentTime - startTime) / duration,
            1
        );

        const value = Math.floor(
            progress * (end - start) + start
        );

        element.textContent = "₹" + value.toLocaleString();

        if(progress < 1){
            requestAnimationFrame(animation);
        }

    }

    requestAnimationFrame(animation);

}

// =======================================
// CALCULATE BALANCE
// =======================================

function calculateBalance(){

    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach(item=>{

        if(item.type==="income"){

            totalIncome += item.amount;

        }else{

            totalExpense += item.amount;

        }

    });

    animateValue(balance,0,totalIncome-totalExpense);

    animateValue(income,0,totalIncome);

    animateValue(expense,0,totalExpense);

    animateValue(saving,0,totalIncome-totalExpense);

    if(count){
        count.textContent = transactions.length;
    }

}

// =======================================
// MONTHLY BUDGET
// =======================================

function updateBudget(){

    const progress =
    document.querySelector(".progress");

    if(!progress) return;

    let expenseTotal = 0;

    transactions.forEach(item=>{

        if(item.type==="expense"){

            expenseTotal += item.amount;

        }

    });

    const budget = 30000;

    const percent = Math.min(

        (expenseTotal / budget) * 100,

        100

    );

    progress.style.width = percent + "%";

}

// =======================================
// SEARCH
// =======================================

const search =
document.getElementById("search");

if(search){

search.addEventListener("keyup",()=>{

const value =
search.value.toLowerCase();

const cards =
document.querySelectorAll(".transaction-card");

cards.forEach(card=>{

card.style.display=

card.innerText.toLowerCase().includes(value)

? "flex"

: "none";

});

});

}

// =======================================
// FILTER
// =======================================

const filters =
document.querySelectorAll(".filter");

filters.forEach(button=>{

button.addEventListener("click",()=>{

filters.forEach(btn=>{

btn.classList.remove("active");

});

button.classList.add("active");

const value =
button.innerText.toLowerCase();

const cards =
document.querySelectorAll(".transaction-card");

cards.forEach(card=>{

if(value==="all"){

card.style.display="flex";

}else{

card.style.display=

card.innerText
.toLowerCase()
.includes(value)

? "flex"

: "none";

}

});

});

});

// =======================================
// TOAST
// =======================================

function showToast(message){

const toast =
document.createElement("div");

toast.className="toast";

toast.innerHTML=message;

document.body.appendChild(toast);

setTimeout(()=>{

toast.classList.add("show");

},100);

setTimeout(()=>{

toast.remove();

},3000);

}

// =======================================
// WELCOME MESSAGE
// =======================================

const welcome =
document.querySelector(".welcome-card h2");

if(welcome){

const hour =
new Date().getHours();

if(hour<12){

welcome.textContent=
"Good Morning ☀️";

}

else if(hour<17){

welcome.textContent=
"Good Afternoon 🌤";

}

else{

welcome.textContent=
"Good Evening 🌙";

}

}

// =======================================
// PIE CHART
// =======================================

const pieCanvas = document.getElementById("pieChart");
let pieChart = null;

function updatePieChart(){

    if(!pieCanvas) return;

    const incomeTotal = transactions
        .filter(t => t.type === "income")
        .reduce((sum,t)=>sum+t.amount,0);

    const expenseTotal = transactions
        .filter(t => t.type === "expense")
        .reduce((sum,t)=>sum+t.amount,0);

    if(pieChart){
        pieChart.destroy();
    }

    pieChart = new Chart(pieCanvas,{

        type:"pie",

        data:{

            labels:["Income","Expense"],

            datasets:[{

                data:[incomeTotal,expenseTotal],

                backgroundColor:[
                    "#10B981",
                    "#EF4444"
                ],

                borderWidth:2

            }]

        },

        options:{
            responsive:true,
            maintainAspectRatio:false
        }

    });

}

// =======================================
// BAR CHART
// =======================================

const barCanvas = document.getElementById("barChart");
let barChart = null;

function updateBarChart(){

    if(!barCanvas) return;

    const incomeTotal = transactions
        .filter(t=>t.type==="income")
        .reduce((sum,t)=>sum+t.amount,0);

    const expenseTotal = transactions
        .filter(t=>t.type==="expense")
        .reduce((sum,t)=>sum+t.amount,0);

    if(barChart){
        barChart.destroy();
    }

    barChart = new Chart(barCanvas,{

        type:"bar",

        data:{

            labels:["Income","Expense"],

            datasets:[{

                label:"Amount",

                data:[
                    incomeTotal,
                    expenseTotal
                ],

                backgroundColor:[
                    "#10B981",
                    "#EF4444"
                ]

            }]

        },

        options:{
            responsive:true,
            maintainAspectRatio:false,
            scales:{
                y:{
                    beginAtZero:true
                }
            }
        }

    });

}

// =======================================
// CSV EXPORT
// =======================================

const csvBtn = document.getElementById("csvBtn");

if(csvBtn){

csvBtn.addEventListener("click",()=>{

    let csv="Name,Amount,Category,Type,Date\n";

    transactions.forEach(item=>{

        csv+=`${item.text},${item.amount},${item.category},${item.type},${item.date}\n`;

    });

    const blob=new Blob([csv],{

        type:"text/csv"

    });

    const link=document.createElement("a");

    link.href=URL.createObjectURL(blob);

    link.download="Expense_Report.csv";

    link.click();

});

}

// =======================================
// PDF EXPORT
// =======================================

const pdfBtn=document.getElementById("pdfBtn");

if(pdfBtn){

pdfBtn.addEventListener("click",()=>{

    const { jsPDF } = window.jspdf;

    const doc = new jsPDF();

    doc.setFontSize(18);

    doc.text("Expense Tracker Report",20,20);

    let y=40;

    transactions.forEach((item,index)=>{

        doc.setFontSize(11);

        doc.text(

`${index+1}. ${item.text} | ₹${item.amount} | ${item.category} | ${item.type} | ${item.date}`,

20,

y

);

        y+=10;

        if(y>270){

            doc.addPage();

            y=20;

        }

    });

    doc.save("Expense_Report.pdf");

});

}

// =======================================
// PRINT
// =======================================

const printBtn=document.getElementById("printBtn");

if(printBtn){

printBtn.addEventListener("click",()=>{

    window.print();

});

}

// =======================================
// INITIALIZE
// =======================================

renderTransactions();

calculateBalance();

updatePieChart();

updateBarChart();

updateBudget();