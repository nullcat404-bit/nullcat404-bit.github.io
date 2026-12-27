const canvas = document.getElementById("night");
const pen = canvas.getContext("2d");
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

const COLORS = ["#ff9a4d", "#b8f24a", "#a77bff", "#ff6fb5"];
const PRINT_SIZE = 64;
const STEP_LENGTH = 46;
const STEP_SIDE = 11;
const STEP_MS = 330;
const PRINT_MS = 9000;
const REST_MS = 1500;
const BRIGHTEST = 0.5;

let prints = [];
let walker = null;
let nextStep = 0;

function drawPaw(color) {
  const paw = document.createElement("canvas");
  paw.width = paw.height = PRINT_SIZE * 2;
  const p = paw.getContext("2d");
  p.scale(2, 2);
  p.translate(PRINT_SIZE / 2, PRINT_SIZE / 2);
  p.strokeStyle = color;
  p.fillStyle = color + "2e";
  p.lineWidth = 1.6;
  p.shadowColor = color;
  p.shadowBlur = 18;

  const shapes = [[-10, -3, 3.4, 4.8, -0.5], [-4, -10, 3.5, 5.2, -0.15], [4, -10, 3.5, 5.2, 0.15], [10, -3, 3.4, 4.8, 0.5]];
  for (const [x, y, width, height, turn] of shapes) {
    p.beginPath();
    p.ellipse(x, y, width, height, turn, 0, Math.PI * 2);
    p.fill();
    p.stroke();
  }
  p.beginPath();
  p.moveTo(0, -1);
  p.bezierCurveTo(6, -1, 10, 6, 8, 10);
  p.bezierCurveTo(6, 13, 3, 10, 0, 10);
  p.bezierCurveTo(-3, 10, -6, 13, -8, 10);
  p.bezierCurveTo(-10, 6, -6, -1, 0, -1);
  p.fill();
  p.stroke();
  return paw;
}
const paws = COLORS.map(drawPaw);

function startWalk() {
  const fromLeft = Math.random() < 0.5;
  walker = {
    x: fromLeft ? -30 : innerWidth + 30,
    y: innerHeight * (0.15 + Math.random() * 0.7),
    angle: (fromLeft ? 0 : Math.PI) + (Math.random() - 0.5) * 0.7,
    turn: (Math.random() - 0.5) * 0.05,
    side: 1,
    paw: paws[Math.floor(Math.random() * paws.length)],
  };
}

function step(now) {
  walker.angle += walker.turn + (Math.random() - 0.5) * 0.08;
  walker.x += Math.cos(walker.angle) * STEP_LENGTH;
  walker.y += Math.sin(walker.angle) * STEP_LENGTH;
  walker.side = -walker.side;
  prints.push({
    x: walker.x - Math.sin(walker.angle) * STEP_SIDE * walker.side,
    y: walker.y + Math.cos(walker.angle) * STEP_SIDE * walker.side,
    angle: walker.angle + Math.PI / 2,
    paw: walker.paw,
    born: now,
  });

  const margin = 60;
  const left = walker.x < -margin || walker.x > innerWidth + margin || walker.y < -margin || walker.y > innerHeight + margin;
  if (left) walker = null;
  return left ? REST_MS : STEP_MS;
}

function draw(now) {
  pen.clearRect(0, 0, innerWidth, innerHeight);
  prints = prints.filter((print) => now - print.born < PRINT_MS);
  for (const print of prints) {
    const age = (now - print.born) / PRINT_MS;
    pen.globalAlpha = BRIGHTEST * Math.min(1, age * 40) * (1 - age);
    pen.save();
    pen.translate(print.x, print.y);
    pen.rotate(print.angle);
    pen.drawImage(print.paw, -PRINT_SIZE / 2, -PRINT_SIZE / 2, PRINT_SIZE, PRINT_SIZE);
    pen.restore();
  }
}

function resize() {
  const density = Math.min(devicePixelRatio, 2);
  canvas.width = innerWidth * density;
  canvas.height = innerHeight * density;
  pen.setTransform(density, 0, 0, density, 0, 0);
}

function frame(now) {
  if (now >= nextStep) {
    if (!walker) startWalk();
    nextStep = now + step(now);
  }
  draw(now);
  requestAnimationFrame(frame);
}

addEventListener("resize", resize);
resize();
if (still) {
  startWalk();
  while (walker) step(0);
  draw(PRINT_MS * 0.2);
} else {
  requestAnimationFrame(frame);
}
