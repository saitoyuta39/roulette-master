const canvas = document.getElementById('roulette-wheel');
const ctx = canvas.getContext('2d');
const spinButton = document.getElementById('spin-button');
const addButton = document.getElementById('add-button');
const itemInput = document.getElementById('item-input');
const itemList = document.getElementById('item-list');
const resultDisplay = document.getElementById('result-display');

let items = ['Lunch', 'Dinner', 'Coffee', 'Dessert', 'Gym', 'Movie'];
let isSpinning = false;
let startAngle = 0;
let arc = Math.PI / (items.length / 2);
let spinTimeout = null;
let spinAngleStart = 10;
let spinTime = 0;
let spinTimeTotal = 0;

const colors = [
    "#FF3D00", "#2979FF", "#00E676", "#FFEA00", 
    "#D500F9", "#00B0FF", "#00E5FF", "#1DE9B6",
    "#C6FF00", "#FFC400", "#FF9100", "#FF1744"
];

function drawRouletteWheel() {
    if (canvas.getContext) {
        const outsideRadius = 200;
        const textRadius = 160;
        const insideRadius = 0;

        ctx.clearRect(0, 0, 400, 400);

        ctx.strokeStyle = "rgba(255,255,255,0.1)";
        ctx.lineWidth = 2;

        ctx.font = 'bold 16px Montserrat';

        for (let i = 0; i < items.length; i++) {
            const angle = startAngle + i * arc;
            ctx.fillStyle = colors[i % colors.length];

            ctx.beginPath();
            ctx.arc(200, 200, outsideRadius, angle, angle + arc, false);
            ctx.arc(200, 200, insideRadius, angle + arc, angle, true);
            ctx.fill();
            ctx.stroke();

            ctx.save();
            ctx.fillStyle = "white";
            ctx.translate(200 + Math.cos(angle + arc / 2) * textRadius,
                200 + Math.sin(angle + arc / 2) * textRadius);
            ctx.rotate(angle + arc / 2 + Math.PI / 2);
            const text = items[i];
            ctx.fillText(text, -ctx.measureText(text).width / 2, 0);
            ctx.restore();
        }

        // Center hub
        ctx.beginPath();
        ctx.arc(200, 200, 20, 0, Math.PI * 2, false);
        ctx.fillStyle = "#1e1e1e";
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.2)";
        ctx.stroke();
    }
}

function spin() {
    if (isSpinning || items.length < 2) return;
    
    isSpinning = true;
    spinButton.disabled = true;
    spinButton.innerText = "SPINNING...";
    resultDisplay.innerText = "Good luck!";
    resultDisplay.style.color = "white";
    resultDisplay.classList.remove('win-animation');
    
    spinAngleStart = Math.random() * 10 + 10;
    spinTime = 0;
    spinTimeTotal = Math.random() * 3000 + 4000;
    rotateWheel();
}

function rotateWheel() {
    spinTime += 30;
    if (spinTime >= spinTimeTotal) {
        stopRotateWheel();
        return;
    }
    const spinAngle = spinAngleStart - easeOut(spinTime, 0, spinAngleStart, spinTimeTotal);
    startAngle += (spinAngle * Math.PI / 180);
    drawRouletteWheel();
    spinTimeout = setTimeout(rotateWheel, 30);
}

function stopRotateWheel() {
    clearTimeout(spinTimeout);
    
    // Result calculation
    // Canvas arc starts from 0 (3 o'clock). 
    // Pointer is at 270 degrees (12 o'clock).
    // The segment index is determined by how many arcs fit in (270 - startAngle).
    
    const degrees = (startAngle * 180 / Math.PI) + 90;
    const arcd = (arc * 180 / Math.PI);
    let index = Math.floor((360 - (degrees % 360)) / arcd);
    if (index < 0) index += items.length;
    if (index >= items.length) index -= items.length;

    const text = items[index];
    resultDisplay.innerText = "✨ " + text + " ✨";
    resultDisplay.style.color = colors[index % colors.length];
    resultDisplay.classList.add('win-animation');
    
    spinButton.disabled = false;
    spinButton.innerText = "SPIN!";
    isSpinning = false;
}

function easeOut(t, b, c, d) {
    const ts = (t /= d) * t;
    const tc = ts * t;
    return b + c * (tc + -3 * ts + 3 * t);
}

function updateItemList() {
    itemList.innerHTML = '';
    items.forEach((item, index) => {
        const li = document.createElement('li');
        li.className = 'item';
        li.innerHTML = `
            <span>${item}</span>
            <button class="delete-btn" onclick="removeItem(${index})">×</button>
        `;
        itemList.appendChild(li);
    });
    arc = (2 * Math.PI) / items.length;
    drawRouletteWheel();
}

function removeItem(index) {
    if (items.length <= 2) {
        alert("At least 2 items are required!");
        return;
    }
    items.splice(index, 1);
    updateItemList();
}

window.removeItem = removeItem;

function addItem() {
    const text = itemInput.value.trim();
    if (text) {
        items.push(text);
        itemInput.value = '';
        updateItemList();
    }
}

spinButton.addEventListener('click', spin);
addButton.addEventListener('click', addItem);
itemInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addItem();
});

// Initial draw
updateItemList();
drawRouletteWheel();
