const canvas = document.getElementById("art");
const ctx = canvas.getContext("2d");

const freqEl = document.getElementById("freq");
const speedEl = document.getElementById("speed");
const contrastEl = document.getElementById("contrast");
const hueEl = document.getElementById("hue");

let running = true;
let t = 0;

function render() {
  if (running) t += Number(speedEl.value) * 0.002;

  const freq = Number(freqEl.value) / 10;
  const contrast = Number(contrastEl.value) / 100;
  const hueShift = Number(hueEl.value);

  const image = ctx.createImageData(canvas.width, canvas.height);
  const d = image.data;

  for (let y = 0; y < canvas.height; y += 1) {
    for (let x = 0; x < canvas.width; x += 1) {
      const nx = (x / canvas.width) * 2 - 1;
      const ny = (y / canvas.height) * 2 - 1;

      const v =
        Math.sin((nx * nx + ny * ny) * freq * 9 - t * 4) +
        Math.cos((nx * 6 + t) * freq) +
        Math.sin((ny * 7 - t * 1.3) * freq);

      const n = (v + 3) / 6;
      const hue = (hueShift + n * 180 + t * 40) % 360;
      const sat = 70 + n * 25;
      const light = 22 + n * 54 * contrast;

      const [r, g, b] = hslToRgb(hue / 360, sat / 100, light / 100);
      const i = (y * canvas.width + x) * 4;
      d[i] = r;
      d[i + 1] = g;
      d[i + 2] = b;
      d[i + 3] = 255;
    }
  }

  ctx.putImageData(image, 0, 0);
  requestAnimationFrame(render);
}

function hslToRgb(h, s, l) {
  const hue2rgb = (p, q, t) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };

  let r, g, b;
  if (s === 0) {
    r = g = b = l;
  } else {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }

  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

document.getElementById("toggle").addEventListener("click", (e) => {
  running = !running;
  e.target.textContent = running ? "Pause" : "Resume";
});

document.getElementById("randomize").addEventListener("click", () => {
  freqEl.value = String(4 + Math.floor(Math.random() * 22));
  speedEl.value = String(4 + Math.floor(Math.random() * 30));
  contrastEl.value = String(20 + Math.floor(Math.random() * 70));
  hueEl.value = String(Math.floor(Math.random() * 360));
});

render();
