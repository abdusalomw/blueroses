const canvas = document.getElementById('sceneCanvas');
const ctx = canvas.getContext('2d');

// Fon (BG) tugmalarini boshqarish
const themeButtons = document.querySelectorAll('.theme-btn');
themeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        themeButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        document.body.className = btn.getAttribute('data-theme');
    });
});

// Retina va yuqori aniqlikdagi ekranlar uchun
const dpr = window.devicePixelRatio || 1;
const W = 320;
const H = 465;
canvas.width = W * dpr;
canvas.height = H * dpr;
ctx.scale(dpr, dpr);

let tick = 0;

// Gumbaz ichidagi sehrli yorug'lik zarralari
const magicDust = Array.from({ length: 34 }, () => ({
    x: 45 + Math.random() * (W - 90),
    y: 70 + Math.random() * (H - 120),
    r: 0.7 + Math.random() * 1.8,
    vy: -0.14 - Math.random() * 0.32,
    phase: Math.random() * Math.PI * 2,
    alpha: Math.random()
}));

const activeFallingPetals = [];
const restingPetals = [];
const MAX_RESTING = 20;

// Oq idish ustida dastlab yotgan barglar
for (let i = 0; i < 6; i++) {
    restingPetals.push({
        x: W / 2 + (Math.random() - 0.5) * 175,
        y: H - 17 + (Math.random() - 0.5) * 7,
        rot: (Math.random() - 0.5) * 0.55,
        sx: 0.8 + Math.random() * 0.35,
        sy: 0.33 + Math.random() * 0.1,
        hueOffset: (Math.random() - 0.5) * 12
    });
}

function createFallingPetal(originX, originY) {
    activeFallingPetals.push({
        x: originX + (Math.random() - 0.5) * 22,
        y: originY + 14 + Math.random() * 12,
        vx: (Math.random() - 0.5) * 0.32,
        vy: 0.52 + Math.random() * 0.38,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.032,
        swayAngle: Math.random() * Math.PI * 2,
        swayRadius: 0.55 + Math.random() * 0.7,
        flipAngle: Math.random() * Math.PI * 2,
        vFlip: 0.028 + Math.random() * 0.025,
        scale: 0.75 + Math.random() * 0.25,
        hueOffset: (Math.random() - 0.5) * 12
    });
}

// Bitta ko'k yaproqni chizish (oq idishda soya bilan, havoda nur bilan)
function renderPetal(x, y, rot, sx, sy, alpha, hueOffset = 0, onDish = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(sx, sy);
    ctx.globalAlpha = alpha;

    if (onDish) {
        // Oq chinni yuzasiga tushadigan yumshoq soya
        ctx.shadowColor = 'rgba(15, 45, 95, 0.5)';
        ctx.shadowBlur = 7;
        ctx.shadowOffsetY = 3;
    } else {
        ctx.shadowColor = 'rgba(14, 165, 233, 0.9)';
        ctx.shadowBlur = 13;
    }

    const grad = ctx.createRadialGradient(0, -4, 2, 0, 3, 22);
    grad.addColorStop(0, `hsl(${200 + hueOffset}, 100%, 82%)`);
    grad.addColorStop(0.45, `hsl(${213 + hueOffset}, 95%, 50%)`);
    grad.addColorStop(0.85, `hsl(${224 + hueOffset}, 92%, 28%)`);
    grad.addColorStop(1, `hsl(${232 + hueOffset}, 96%, 16%)`);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.bezierCurveTo(16, -16, 20, 6, 0, 16);
    ctx.bezierCurveTo(-20, 6, -16, -16, 0, -14);
    ctx.closePath();
    ctx.fill();

    // Yaproq qirrasidagi yorug' chiziq
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.65)';
    ctx.lineWidth = 0.8;
    ctx.stroke();

    ctx.restore();
}

// Poyadagi yashil barglar
function renderStemLeaf(x, y, angle, scale, droop) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);

    const grad = ctx.createLinearGradient(0, 0, 46, 24);
    grad.addColorStop(0, '#0b2920');
    grad.addColorStop(0.5, '#174b39');
    grad.addColorStop(1, '#081c15');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(22, -14 + droop, 48, 8 + droop * 1.6);
    ctx.quadraticCurveTo(20, 18 + droop, 0, 0);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(82, 183, 152, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.quadraticCurveTo(22, 2 + droop * 0.8, 42, 7 + droop * 1.4);
    ctx.stroke();

    ctx.restore();
}

// Ko'p qavatli 3D ko'rinishdagi sehrli moviy atirgulni chizish
function renderRose(sway) {
    const baseX = W / 2 + 4;
    const baseY = H - 44;
    const headX = W / 2 + 24 + sway * 5.5;
    const headY = 175 + Math.sin(tick * 1.4) * 3;

    // 1. Atirgul atrofidagi kuchli moviy nur (Aura)
    const aura = ctx.createRadialGradient(headX, headY + 8, 6, headX, headY + 8, 120);
    aura.addColorStop(0, 'rgba(14, 165, 233, 0.48)');
    aura.addColorStop(0.45, 'rgba(2, 132, 199, 0.16)');
    aura.addColorStop(1, 'rgba(3, 105, 161, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(headX, headY + 8, 120, 0, Math.PI * 2);
    ctx.fill();

    // 2. Egilgan poya
    ctx.save();
    ctx.strokeStyle = '#164635';
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.bezierCurveTo(
        baseX - 18, baseY - 95,
        W / 2 - 22 + sway * 3, 120,
        headX, headY - 12
    );
    ctx.stroke();

    // Poyadagi yorug' refleks
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Tikanlar
    ctx.fillStyle = '#11382a';
    [
        { x: baseX - 9, y: baseY - 58, dir: -1 },
        { x: baseX - 13, y: baseY - 118, dir: 1 },
        { x: baseX - 14, y: baseY - 178, dir: -1 }
    ].forEach(t => {
        ctx.beginPath();
        ctx.moveTo(t.x, t.y - 4);
        ctx.lineTo(t.x + t.dir * 8, t.y);
        ctx.lineTo(t.x, t.y + 4);
        ctx.fill();
    });

    // 3. Poyadagi osilgan yashil barglar
    renderStemLeaf(baseX - 12, baseY - 112, 1.9 + sway * 0.05, 1.05, 8);
    renderStemLeaf(baseX - 13, baseY - 138, 1.15 - sway * 0.05, 0.95, 10);
    renderStemLeaf(baseX - 14, baseY - 168, 2.25 + sway * 0.04, 0.85, 6);
    ctx.restore();

    // 4. Atirgul g'unchasi (14 ta ichma-ich qavatli yaproqlar)
    ctx.save();
    ctx.translate(headX, headY);
    ctx.rotate(0.3 + sway * 0.04);

    // Kosachabarglar
    ctx.fillStyle = '#144231';
    for (let i = -2; i <= 2; i++) {
        ctx.save();
        ctx.rotate(i * 0.45);
        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.quadraticCurveTo(6, -24, 0, -34);
        ctx.quadraticCurveTo(-6, -24, 0, -14);
        ctx.fill();
        ctx.restore();
    }

    ctx.shadowColor = 'rgba(14, 165, 233, 0.85)';
    ctx.shadowBlur = 18;

    const petalLayers = [
        // Orqa va tashqi keng yaproqlar
        { x: -18, y: 7, w: 19, h: 27, rot: -0.42, top: '#38bdf8', mid: '#0369a1', bot: '#082f49' },
        { x: 18, y: 7, w: 19, h: 27, rot: 0.42, top: '#38bdf8', mid: '#0369a1', bot: '#082f49' },
        { x: -14, y: 12, w: 18, h: 29, rot: -0.26, top: '#7dd3fc', mid: '#0284c7', bot: '#0c4a6e' },
        { x: 14, y: 12, w: 18, h: 29, rot: 0.26, top: '#7dd3fc', mid: '#0284c7', bot: '#0c4a6e' },
        // O'rta o'ralgan yaproqlar
        { x: -8, y: 11, w: 16, h: 30, rot: -0.14, top: '#bae6fd', mid: '#0ea5e9', bot: '#0369a1' },
        { x: 8, y: 11, w: 16, h: 30, rot: 0.14, top: '#bae6fd', mid: '#0ea5e9', bot: '#0369a1' },
        // Ichki markaziy g'uncha yaproqlari
        { x: -3, y: 9, w: 14, h: 28, rot: -0.06, top: '#e0f2fe', mid: '#38bdf8', bot: '#0284c7' },
        { x: 3, y: 9, w: 14, h: 28, rot: 0.06, top: '#e0f2fe', mid: '#38bdf8', bot: '#0284c7' },
        { x: 0, y: 8, w: 13, h: 27, rot: 0, top: '#f0f9ff', mid: '#7dd3fc', bot: '#0284c7' }
    ];

    petalLayers.forEach(p => {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);

        const pGrad = ctx.createLinearGradient(0, -16, 0, p.h);
        pGrad.addColorStop(0, p.top);
        pGrad.addColorStop(0.55, p.mid);
        pGrad.addColorStop(1, p.bot);

        ctx.fillStyle = pGrad;
        ctx.beginPath();
        ctx.moveTo(0, -16);
        ctx.bezierCurveTo(p.w, -14, p.w * 1.15, 16, 0, p.h);
        ctx.bezierCurveTo(-p.w * 1.15, 16, -p.w, -14, 0, -16);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = 'rgba(224, 242, 254, 0.7)';
        ctx.lineWidth = 0.9;
        ctx.stroke();

        ctx.restore();
    });

    ctx.restore();
    return { headX, headY };
}

let dropCounter = 0;

function loop() {
    tick += 0.02;
    ctx.clearRect(0, 0, W, H);

    const sway = Math.sin(tick) * 0.8;

    // 1. Oq idish ustiga to'kilgan barglar
    for (let i = 0; i < restingPetals.length; i++) {
        const rp = restingPetals[i];
        renderPetal(rp.x, rp.y, rp.rot, rp.sx, rp.sy, 0.96, rp.hueOffset, true);
    }

    // 2. Asosiy atirgul
    const { headX, headY } = renderRose(sway);

    // 3. Tinmasdan yangi barg uzilishi
    dropCounter++;
    if (dropCounter > 88) {
        createFallingPetal(headX, headY);
        dropCounter = 0;
    }

    // 4. Havoda aylanib tushayotgan barglar
    for (let i = activeFallingPetals.length - 1; i >= 0; i--) {
        const p = activeFallingPetals[i];
        p.swayAngle += 0.034;
        p.flipAngle += p.vFlip;
        p.x += Math.sin(p.swayAngle) * p.swayRadius + p.vx;
        p.y += p.vy;
        p.rot += p.vRot;

        const flipScaleY = 0.45 + Math.abs(Math.cos(p.flipAngle)) * 0.55;
        renderPetal(p.x, p.y, p.rot, p.scale, p.scale * flipScaleY, 0.97, p.hueOffset, false);

        // Oq idish yuzasiga qo'nishi
        const dishY = H - 17 + Math.random() * 5;
        if (p.y >= dishY) {
            restingPetals.push({
                x: Math.max(55, Math.min(W - 55, p.x)),
                y: dishY,
                rot: (Math.random() - 0.5) * 0.5,
                sx: p.scale * 0.95,
                sy: 0.35,
                hueOffset: p.hueOffset
            });

            if (restingPetals.length > MAX_RESTING) {
                restingPetals.shift();
            }

            activeFallingPetals.splice(i, 1);
        }
    }

    // 5. Gumbaz ichidagi sehrli yorug'lik zarralari
    magicDust.forEach(d => {
        d.y += d.vy;
        d.x += Math.sin(tick + d.phase) * 0.25;
        d.alpha = 0.3 + Math.abs(Math.sin(tick * 1.5 + d.phase)) * 0.7;

        if (d.y < 55) {
            d.y = H - 28;
            d.x = 55 + Math.random() * (W - 110);
        }

        ctx.save();
        ctx.fillStyle = `rgba(125, 211, 252, ${d.alpha})`;
        ctx.shadowColor = '#0284c7';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    });

    requestAnimationFrame(loop);
}

loop();