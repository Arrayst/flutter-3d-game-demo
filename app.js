"use strict";

const roundLength = 24_000;
const cycleLength = 1_600;
const jumpLength = 560;
const byId = (id) => document.getElementById(id);
const canvas = byId("arena");
const ctx = canvas.getContext("2d");
const jumpButton = byId("jump");
const statusText = byId("status");
let startTime = 0;
let jumpTime = -Infinity;
let lastCrossing = -1;
let score = 0;
let combo = 0;
let running = false;

function shape(points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  points.forEach(([x, y], index) =>
    index === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y),
  );
  ctx.closePath();
  ctx.fill();
}

function ellipse(x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
  ctx.fillStyle = fill;
  ctx.fill();
}

function tree(x, y, s) {
  shape(
    [
      [x - 5 * s, y],
      [x + 5 * s, y],
      [x + 3 * s, y - 42 * s],
      [x - 3 * s, y - 42 * s],
    ],
    "#695276",
  );
  shape(
    [
      [x - 24 * s, y - 22 * s],
      [x, y - 93 * s],
      [x + 24 * s, y - 22 * s],
    ],
    "#4f6d84",
  );
  shape(
    [
      [x, y - 93 * s],
      [x + 24 * s, y - 22 * s],
      [x + 5 * s, y - 29 * s],
    ],
    "#3d546f",
  );
}

function draw(phase, jumpHeight) {
  const sky = ctx.createLinearGradient(0, 0, 0, 410);
  sky.addColorStop(0, "#b0a7ef");
  sky.addColorStop(1, "#f5d3c7");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 800, 410);
  ellipse(640, 80, 39, 39, "#fff0c9");
  shape(
    [
      [0, 235],
      [137, 104],
      [246, 186],
      [335, 102],
      [551, 238],
      [695, 147],
      [800, 225],
      [800, 410],
      [0, 410],
    ],
    "#9290c7",
  );
  shape(
    [
      [0, 277],
      [180, 219],
      [325, 247],
      [542, 204],
      [800, 253],
      [800, 410],
      [0, 410],
    ],
    "#668a92",
  );
  tree(91, 316, 1.37);
  tree(152, 274, 0.88);
  tree(717, 326, 1.4);
  tree(662, 273, 0.81);
  shape(
    [
      [272, 241],
      [528, 241],
      [707, 390],
      [93, 390],
    ],
    "#9c749b",
  );
  shape(
    [
      [282, 251],
      [518, 251],
      [670, 377],
      [130, 377],
    ],
    "#c095b0",
  );
  ellipse(400, 335, 50, 12, "rgba(68,45,85,.32)");
  const ropeY = 220 + Math.cos((phase - 0.5) * Math.PI * 2) * 112;
  const drawRope = () => {
    ctx.beginPath();
    ctx.moveTo(224, 268);
    ctx.quadraticCurveTo(400, 2 * ropeY - 268, 576, 268);
    ctx.strokeStyle = "#fff1aa";
    ctx.lineWidth = 5;
    ctx.stroke();
  };
  if (ropeY < 291) drawRope();
  shape(
    [
      [224, 268],
      [235, 303],
      [214, 303],
    ],
    "#503a6e",
  );
  shape(
    [
      [576, 268],
      [586, 303],
      [566, 303],
    ],
    "#503a6e",
  );
  const y = 302 - jumpHeight;
  shape(
    [
      [370, y + 23],
      [381, y - 28],
      [419, y - 28],
      [430, y + 23],
    ],
    "#404e9a",
  );
  shape(
    [
      [373, y - 19],
      [366, y - 54],
      [388, y - 43],
      [412, y - 43],
      [434, y - 54],
      [427, y - 19],
      [400, y - 3],
    ],
    "#f6ae83",
  );
  ellipse(388, y - 27, 3, 4, "#282649");
  ellipse(412, y - 27, 3, 4, "#282649");
  if (ropeY >= 291) drawRope();
}

function jump(now) {
  if (running && now >= startTime && now - jumpTime >= jumpLength)
    jumpTime = now;
}

function frame(now) {
  if (!running) return;
  const elapsed = now - startTime;
  if (elapsed < 0) {
    statusText.textContent = `준비 ${Math.ceil(-elapsed / 1000)}`;
    requestAnimationFrame(frame);
    return;
  }
  if (elapsed >= roundLength) {
    running = false;
    byId("time").textContent = "0초";
    statusText.textContent = `연습 종료 · ${score}점`;
    jumpButton.disabled = true;
    byId("start").disabled = false;
    draw(0.2, 0);
    return;
  }
  if (jumpButton.disabled) {
    jumpButton.disabled = false;
    statusText.textContent = "줄이 내려오면 점프하세요.";
  }
  const cycle = elapsed / cycleLength;
  const crossing = Math.floor(cycle - 0.5);
  if (crossing > lastCrossing) {
    lastCrossing = crossing;
    const airborne = startTime + (crossing + 0.5) * cycleLength - jumpTime;
    const hit = airborne >= 75 && airborne <= 485;
    const perfect = airborne >= 210 && airborne <= 350;
    combo = hit ? combo + 1 : 0;
    if (hit) score += perfect ? 2 : 1;
    byId("score").textContent = score;
    byId("combo").textContent = combo;
    statusText.textContent = hit
      ? perfect
        ? "완벽한 타이밍!"
        : "성공!"
      : "놓쳤어요. 다음 줄에 맞춰 보세요.";
  }
  byId("time").textContent = `${Math.ceil((roundLength - elapsed) / 1000)}초`;
  const jumpProgress = (now - jumpTime) / jumpLength;
  draw(
    cycle % 1,
    jumpProgress > 0 && jumpProgress < 1
      ? Math.sin(jumpProgress * Math.PI) * 78
      : 0,
  );
  requestAnimationFrame(frame);
}

byId("start").addEventListener("click", () => {
  if (running) return;
  running = true;
  startTime = performance.now() + 2000;
  jumpTime = -Infinity;
  lastCrossing = -1;
  score = 0;
  combo = 0;
  byId("score").textContent = "0";
  byId("combo").textContent = "0";
  byId("time").textContent = "24초";
  byId("start").disabled = true;
  requestAnimationFrame(frame);
});
jumpButton.addEventListener("click", () => jump(performance.now()));
window.addEventListener("keydown", (event) => {
  if (
    event.code === "Space" &&
    !event.repeat &&
    running &&
    !jumpButton.disabled
  ) {
    event.preventDefault();
    jump(performance.now());
  }
});
draw(0.2, 0);
