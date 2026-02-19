if(localStorage.getItem("isLoggedIn") !== "true") window.location.href="login.html";

let foodData = JSON.parse(localStorage.getItem("foodData")) || [
    { id: 1, name:"Hyderabadi Biryani", price:280, cost:130, region:"Telangana", category:"Lunch", image:"https://images.unsplash.com/photo-1563379091339-03b21bc4a4f8?w=400" },
    { id: 2, name:"Ghee Roast Dosa", price:80, cost:30, region:"Andhra", category:"Breakfast", image:"https://images.unsplash.com/photo-1630383249896-424e482df921?w=400" }
];

let cart = {}; 
const role = localStorage.getItem("userRole");

window.onload = () => {
    if(role === 'admin') document.getElementById("adminPanel").style.display = "block";
    renderMenu();
    renderHistory();
    updateStats();
};

function renderMenu() {
    const reg = document.getElementById("regionFilter").value;
    const cat = document.getElementById("categoryFilter").value;
    const menu = document.getElementById("menu");
    menu.innerHTML = foodData.filter(f => (reg==="All" || f.region===reg) && (cat==="All" || f.category===cat))
    .map((f, i) => `
        <div class="card">
            <img src="${f.image}">
            <div style="padding:15px;">
                <h3 style="margin:5px 0;">${f.name}</h3>
                <p style="color:var(--primary); font-weight:700;">₹${f.price}</p>
                <div class="qty-row">
                    <button class="q-btn" onclick="updateQty(${i}, -1)">-</button>
                    <span id="q-${i}" style="font-weight:bold;">${cart[i] || 0}</span>
                    <button class="q-btn" onclick="updateQty(${i}, 1)">+</button>
                </div>
                ${role==='admin' ? `<button onclick="deleteItem(${i})" style="color:red; background:none; border:none; cursor:pointer; font-size:11px; margin-top:10px;">Remove Item ❌</button>` : ''}
            </div>
        </div>
    `).join("");
}

function updateQty(i, delta) {
    cart[i] = (cart[i] || 0) + delta;
    if(cart[i] < 0) cart[i] = 0;
    document.getElementById(`q-${i}`).innerText = cart[i];
    document.getElementById("cartCount").innerText = Object.values(cart).reduce((a,b)=>a+b, 0);
}

// Ikkada image upload feature add chesa, vere logic touch cheyaledhu
async function addItem() {
    const name = document.getElementById("newName").value;
    const price = Number(document.getElementById("newPrice").value);
    const cost = Number(document.getElementById("newCost").value);
    const region = document.getElementById("newRegion").value;
    const category = document.getElementById("newCategory").value;
    const imgFile = document.getElementById("newImgFile").files[0];

    if(!name || !price || !cost) return alert("Details kottu brohh!");

    let finalImg = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400"; 

    if (imgFile) {
        finalImg = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.readAsDataURL(imgFile);
        });
    }

    foodData.push({ id: Date.now(), name, price, cost, image: finalImg, region, category });
    localStorage.setItem("foodData", JSON.stringify(foodData));
    location.reload();
}

function deleteItem(index) {
    if(confirm("Item teeyala?")) {
        foodData.splice(index, 1);
        localStorage.setItem("foodData", JSON.stringify(foodData));
        location.reload();
    }
}

function openCart() {
    let total = 0; let list = "";
    Object.keys(cart).forEach(i => {
        if(cart[i] > 0) {
            total += foodData[i].price * cart[i];
            list += `<p>${foodData[i].name} x ${cart[i]} = ₹${foodData[i].price * cart[i]}</p>`;
        }
    });
    if(total === 0) return alert("Select food brohh!");
    document.getElementById("cartList").innerHTML = list;
    document.getElementById("cartTotal").innerText = total;
    document.getElementById("cartModal").style.display = "flex";
}

function showPay() { closeModal('cartModal'); document.getElementById("payModal").style.display = "flex"; }

function selectPay(m) {
    document.getElementById("qrArea").style.display = m==='COD' ? 'none' : 'block';
    document.getElementById("codArea").style.display = m==='COD' ? 'block' : 'none';
    if(m!=='COD') document.getElementById("qrImg").src = `https://api.qrserver.com/v1/create-qr-code/?data=upi://pay?pa=shop@upi&am=${document.getElementById("cartTotal").innerText}`;
}

function finishOrder(method) {
    let orders = JSON.parse(localStorage.getItem("allOrders")) || [];
    let total = 0; let profit = 0; let items = "";
    Object.keys(cart).forEach(i => {
        if(cart[i] > 0) {
            total += foodData[i].price * cart[i];
            profit += (foodData[i].price - foodData[i].cost) * cart[i];
            items += `${foodData[i].name}(${cart[i]}) `;
        }
    });
    orders.unshift({ id:"#"+Math.floor(Math.random()*900+100), items, total, time:new Date().toLocaleTimeString() });
    localStorage.setItem("allOrders", JSON.stringify(orders));
    localStorage.setItem("totalSales", Number(localStorage.getItem("totalSales")||0) + total);
    localStorage.setItem("totalProfit", Number(localStorage.getItem("totalProfit")||0) + profit);
    alert("Order Confirmed!");
    location.reload();
}

function renderHistory() {
    const orders = JSON.parse(localStorage.getItem("allOrders")) || [];
    document.getElementById("historyBody").innerHTML = orders.map(o => `<tr><td>${o.id}</td><td>${o.items}</td><td>₹${o.total}</td><td>${o.time}</td></tr>`).join("");
}

function updateStats() {
    if(role!=='admin') return;
    document.getElementById("statOrders").innerText = (JSON.parse(localStorage.getItem("allOrders"))||[]).length;
    document.getElementById("statSales").innerText = "₹ " + (localStorage.getItem("totalSales")||0);
    document.getElementById("statProfit").innerText = "₹ " + (localStorage.getItem("totalProfit")||0);
}

function resetData() { if(confirm("Anni clear cheyala?")) { localStorage.clear(); location.reload(); } }
function logout() { localStorage.removeItem("isLoggedIn"); window.location.href="login.html"; }
function closeModal(id) { document.getElementById(id).style.display = "none"; }