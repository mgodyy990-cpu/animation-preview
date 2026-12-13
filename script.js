const canvas = document.querySelector("#scene");
const ctx = canvas.getContext("2d");
const burstButton = document.querySelector("#burst");

let width = 0;
let height = 0;
let dpr = 1;
let pointer = { x: 0.25, y: 0.42 };
let sparks = [];
let particles = [];

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  particles = Array.from({ length: Math.min(90, Math.floor(width / 12)) }, (_, i) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: Math.random() * 1.8 + 0.2,
    drift: Math.random() * 0.18 + 0.03,
    phase: Math.random() * Math.PI * 2,
    depth: i % 3
  }));
}

function addBurst(x = width * 0.28, y = height * 0.5) {
  for (let i = 0; i < 38; i++) {
    const angle = (Math.PI * 2 * i) / 38 + Math.random() * 0.25;
    const speed = 1.2 + Math.random() * 4.2;
    sparks.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      size: Math.random() * 3 + 1
    });
  }
}

window.addEventListener("resize", resize);
window.addEventListener("pointermove", (event) => {
  pointer.x += (event.clientX / width - pointer.x) * 0.12;
  pointer.y += (event.clientY / height - pointer.y) * 0.12;
});

burstButton.addEventListener("click", () => {
  const rect = burstButton.getBoundingClientRect();
  addBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);
});

function draw(time) {
  ctx.clearRect(0, 0, width, height);

  const px = pointer.x * width;
  const py = pointer.y * height;
  const glow = ctx.createRadialGradient(px, py, 0, px, py, 280);
  glow.addColorStop(0, "rgba(112, 230, 255, 0.12)");
  glow.addColorStop(0.45, "rgba(157, 136, 255, 0.06)");
  glow.addColorStop(1, "rgba(157, 136, 255, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.translate(width * 0.36, height * 0.48);

  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    const radiusX = 170 + i * 42;
    const radiusY = 90 + i * 28;
    ctx.ellipse(
      (px - width * 0.36) * (0.03 + i * 0.008),
      (py - height * 0.48) * (0.02 + i * 0.006),
      radiusX,
      radiusY,
      time * 0.00008 * (i % 2 ? -1 : 1) + i * 0.42,
      0,
      Math.PI * 2
    );
    ctx.strokeStyle = i % 2
      ? `rgba(157, 136, 255, ${0.13 - i * 0.015})`
      : `rgba(112, 230, 255, ${0.16 - i * 0.018})`;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  const core = ctx.createRadialGradient(-20, -10, 0, 0, 0, 128);
  core.addColorStop(0, "rgba(255,255,255,0.9)");
  core.addColorStop(0.07, "rgba(112,230,255,0.72)");
  core.addColorStop(0.32, "rgba(157,136,255,0.24)");
  core.addColorStop(1, "rgba(157,136,255,0)");
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(0, 0, 128 + Math.sin(time * 0.0014) * 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  for (const particle of particles) {
    const parallax = (particle.depth + 1) * 5;
    const x = particle.x + (px - width / 2) / width * parallax;
    const y = particle.y + Math.sin(time * particle.drift * 0.001 + particle.phase) * 8;
    ctx.globalAlpha = 0.35 + Math.sin(time * 0.001 + particle.phase) * 0.22;
    ctx.fillStyle = particle.depth === 0 ? "#70e6ff" : "#c2b6ff";
    ctx.beginPath();
    ctx.arc(x, y, particle.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  sparks = sparks.filter((spark) => spark.life > 0);
  for (const spark of sparks) {
    spark.x += spark.vx;
    spark.y += spark.vy;
    spark.vx *= 0.985;
    spark.vy *= 0.985;
    spark.life -= 0.018;
    ctx.globalAlpha = spark.life;
    ctx.fillStyle = spark.life > 0.5 ? "#70e6ff" : "#a992ff";
    ctx.beginPath();
    ctx.arc(spark.x, spark.y, Math.max(0.1, spark.size * spark.life), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  requestAnimationFrame(draw);
}

resize();
pointer.x = 0.36;
pointer.y = 0.48;
addBurst(width * 0.36, height * 0.48);
requestAnimationFrame(draw);
