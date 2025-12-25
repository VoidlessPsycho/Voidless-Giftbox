const canvas = document.getElementById("track");
const ctx = canvas.getContext("2d");

let running = false;
let t = 0;

// Load car sprite
const carImg = new Image();
carImg.src = "car.png"; // Make sure this is 32x16 or similar, facing right

// --- Snow particles ---
const snow = Array.from({ length: 150 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 3 + 1,
    s: Math.random() * 0.7 + 0.3
}));

// --- Track segments scaled for 800x600 ---
const segments = [
    { x: 140, y: 460 },  // start straight bottom-left
    { x: 660, y: 460 },  // long straight right

    { x: 700, y: 400 },  // braking zone
    { x: 600, y: 340 },  // tight right

    { x: 680, y: 240 },  // fast right bend
    { x: 560, y: 180 },

    { x: 400, y: 220 },  // esses
    { x: 300, y: 160 },
    { x: 200, y: 220 },

    { x: 160, y: 320 },  // tight left
    { x: 240, y: 400 },

    { x: 140, y: 460 }   // back to start
];

// Linear interpolation helper
function lerp(a, b, t) {
    return a + (b - a) * t;
}

// Draw snowflakes
function drawSnow() {
    ctx.fillStyle = "white";
    snow.forEach(f => {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
        f.y += f.s;
        if (f.y > canvas.height) {
            f.y = -5;
            f.x = Math.random() * canvas.width;
        }
    });
}

// Draw grass background
function drawGrass() {
    ctx.fillStyle = "#0b3d2e";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// Draw the track with kerbs and start/finish
function drawTrack() {
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Asphalt
    ctx.strokeStyle = "#1f2933";
    ctx.lineWidth = 96;
    ctx.beginPath();
    segments.forEach((p, i) => {
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();

    // Kerbs - red and white dashed lines on outside
    ctx.strokeStyle = "#dc2626"; // red kerb
    ctx.lineWidth = 12;
    ctx.setLineDash([20, 15]);
    ctx.stroke();

    ctx.strokeStyle = "#ffffff"; // white kerb
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.setLineDash([]);

    // Start/finish line - vertical white stripe near start
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(240, 430);
    ctx.lineTo(240, 510);
    ctx.stroke();
}

// Calculate car position and angle along track
function getCar(t) {
    const count = segments.length - 1;
    const i = Math.floor(t) % count;
    const p1 = segments[i];
    const p2 = segments[i + 1];
    const local = t % 1;

    return {
        x: lerp(p1.x, p2.x, local),
        y: lerp(p1.y, p2.y, local),
        a: Math.atan2(p2.y - p1.y, p2.x - p1.x)
    };
}

// Draw car sprite centered & rotated
function drawCar() {
    const { x, y, a } = getCar(t);

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);

    const w = 125; // scale sprite width
    const h = 40; // scale sprite height

    if (carImg.complete) {
        ctx.drawImage(carImg, -w / 2, -h / 2, w, h);
    } else {
        // fallback: red rectangle if sprite not loaded yet
        ctx.fillStyle = "#e11d48";
        ctx.fillRect(-w / 2, -h / 2, w, h);
    }

    ctx.restore();
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawGrass();
    drawSnow();
    drawTrack();
    drawCar();

    if (running) t += 0.025;
    requestAnimationFrame(animate);
}

function toggleLap() {
    running = !running;
}

function toggleMusic() {
    const music = document.getElementById("music");
    music.paused ? music.play() : music.pause();
}

animate();
