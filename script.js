const canvas = document.getElementById('lissajousCanvas');
const ctx = canvas.getContext('2d');

// State
const state = {
    freqX: 3,
    freqY: 2,
    delta: Math.PI / 2,
    amplitude: 150,
    autoAnimate: true,
    showPoint: true,
    showSprings: false,
    time: 0
};


const inputs = {
    freqX: document.getElementById('freqX'),
    freqY: document.getElementById('freqY'),
    delta: document.getElementById('delta'),
    amplitude: document.getElementById('amplitude'),
    autoAnimate: document.getElementById('auto-animate'),
    showPoint: document.getElementById('show-point'),
    showSprings: document.getElementById('show-springs')
};


const displays = {
    freqX: document.getElementById('val-freqX'),
    freqY: document.getElementById('val-freqY'),
    delta: document.getElementById('val-delta'),
    amplitude: document.getElementById('val-amplitude'),
    ratio: document.getElementById('ratio-display')
};

// Initialization
function init() {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    setupListeners();
    setupGallery();
    animate();
}

function resizeCanvas() {
    const container = canvas.parentElement;
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
}

function setupListeners() {
    inputs.freqX.addEventListener('input', (e) => {
        state.freqX = parseFloat(e.target.value);
        displays.freqX.textContent = state.freqX;
        updateRatio();
    });

    inputs.freqY.addEventListener('input', (e) => {
        state.freqY = parseFloat(e.target.value);
        displays.freqY.textContent = state.freqY;
        updateRatio();
    });

    inputs.delta.addEventListener('input', (e) => {
        state.delta = parseFloat(e.target.value);
        state.autoAnimate = false;
        inputs.autoAnimate.checked = false;
        updateDeltaDisplay();
    });

    inputs.amplitude.addEventListener('input', (e) => {
        state.amplitude = parseFloat(e.target.value);
        displays.amplitude.textContent = state.amplitude;
    });

    inputs.autoAnimate.addEventListener('change', (e) => {
        state.autoAnimate = e.target.checked;
    });

    inputs.showPoint.addEventListener('change', (e) => {
        state.showPoint = e.target.checked;
    });

    inputs.showSprings.addEventListener('change', (e) => {
        state.showSprings = e.target.checked;
    });
}


function setupGallery() {
    const grid = document.getElementById('gallery-grid');
    grid.innerHTML = ''; // Clear existing

    // Generate 4x4 Grid (16 shapes)
    // Rows: Freq Y (1 to 4)
    // Cols: Freq X (1 to 4)

    for (let y = 1; y <= 4; y++) {
        for (let x = 1; x <= 4; x++) {
            // Create container
            const item = document.createElement('div');
            item.className = 'gallery-item';

            // Create Canvas
            const cvs = document.createElement('canvas');
            cvs.width = 150;
            cvs.height = 150;
            item.appendChild(cvs);

            // Label
            const p = document.createElement('p');
            p.textContent = `${x}:${y}`;
            item.appendChild(p);

            grid.appendChild(item);

            // Draw
            const gCtx = cvs.getContext('2d');
            // Use PI/2 phase for canonical "open" looped shapes
            const delta = Math.PI / 2;
            const amp = 60; // smaller amplitude for gallery

            drawLissajous(gCtx, cvs.width, cvs.height, x, y, delta, amp, false);

            // Interaction
            item.addEventListener('click', () => {
                state.freqX = x;
                state.freqY = y;
                state.delta = delta;
                state.autoAnimate = false;
                inputs.autoAnimate.checked = false;

                inputs.freqX.value = x;
                inputs.freqY.value = y;
                inputs.delta.value = delta;

                displays.freqX.textContent = x;
                displays.freqY.textContent = y;
                updateRatio();
                updateDeltaDisplay();

                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        }
    }
}


function updateRatio() {
    displays.ratio.textContent = `${state.freqX}:${state.freqY}`;
}

function updateDeltaDisplay() {
    displays.delta.textContent = state.delta.toFixed(2);
}

// Pure Drawing Function
function drawLissajous(context, w, h, freqX, freqY, delta, amplitude, showPoint, showSprings) {
    context.clearRect(0, 0, w, h);

    const centerX = w / 2;
    const centerY = h / 2;
    const maxT = 2 * Math.PI;

    // Draw the curve
    context.beginPath();
    context.strokeStyle = '#00f0ff';
    context.lineWidth = 3;
    context.shadowBlur = 10;
    context.shadowColor = 'rgba(0, 240, 255, 0.6)';

    for (let t = 0; t <= maxT; t += 0.01) {
        const x = centerX + amplitude * Math.sin(freqX * t + delta);
        const y = centerY + amplitude * Math.sin(freqY * t);

        if (t === 0) {
            context.moveTo(x, y);
        } else {
            context.lineTo(x, y);
        }
    }
    context.stroke();

    // Calculate the current point position for point and springs
    const pointT = (Date.now() / 1000) % (2 * Math.PI);
    const px = centerX + amplitude * Math.sin(freqX * pointT + delta);
    const py = centerY + amplitude * Math.sin(freqY * pointT);

    // Draw springs if enabled
    if (showSprings) {
        drawSprings(context, w, h, px, py);
    }

    // Draw the Point
    if (showPoint) {
        context.beginPath();
        context.fillStyle = showSprings ? '#ff6b6b' : '#ffffff';
        context.shadowBlur = 15;
        context.shadowColor = showSprings ? '#ff6b6b' : '#ffffff';
        // Make it a square block if springs are shown
        if (showSprings) {
            const blockSize = 20;
            context.fillRect(px - blockSize / 2, py - blockSize / 2, blockSize, blockSize);
        } else {
            context.arc(px, py, 6, 0, Math.PI * 2);
            context.fill();
        }
    }
}

// Draw 4 zigzag springs from walls to the block
function drawSprings(context, w, h, px, py) {
    context.strokeStyle = '#ffcc00';
    context.lineWidth = 2;
    context.shadowBlur = 5;
    context.shadowColor = 'rgba(255, 204, 0, 0.5)';

    // Wall anchors
    const anchors = [
        { x: 0, y: py },      // Left wall
        { x: w, y: py },      // Right wall
        { x: px, y: 0 },      // Top wall
        { x: px, y: h }       // Bottom wall
    ];

    anchors.forEach(anchor => {
        drawZigzagSpring(context, anchor.x, anchor.y, px, py);
    });
}

// Draw a single zigzag spring between two points
function drawZigzagSpring(context, x1, y1, x2, y2) {
    const coils = 10;
    const amplitude = 8; // Width of zigzag

    const dx = x2 - x1;
    const dy = y2 - y1;
    const length = Math.sqrt(dx * dx + dy * dy);
    const angle = Math.atan2(dy, dx);

    // Perpendicular direction for zigzag
    const perpX = -Math.sin(angle);
    const perpY = Math.cos(angle);

    context.beginPath();
    context.moveTo(x1, y1);

    for (let i = 0; i <= coils; i++) {
        const t = i / coils;
        const baseX = x1 + dx * t;
        const baseY = y1 + dy * t;

        // Alternate zigzag direction
        const offset = (i % 2 === 0 ? 1 : -1) * amplitude;
        const offsetX = perpX * offset;
        const offsetY = perpY * offset;

        if (i === 0 || i === coils) {
            context.lineTo(baseX, baseY); // Start and end on the line
        } else {
            context.lineTo(baseX + offsetX, baseY + offsetY);
        }
    }

    context.stroke();
}


// Main Animation Loop
function animate() {
    if (state.autoAnimate) {
        state.delta += 0.01;
        if (state.delta > Math.PI * 2) {
            state.delta -= Math.PI * 2;
        }
        inputs.delta.value = state.delta;
        updateDeltaDisplay();
    }

    drawLissajous(ctx, canvas.width, canvas.height, state.freqX, state.freqY, state.delta, state.amplitude, state.showPoint, state.showSprings);
    requestAnimationFrame(animate);
}


init();
