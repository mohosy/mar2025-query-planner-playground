const queryEl = document.getElementById("query");
const rowsEl = document.getElementById("rows");
const indexEl = document.getElementById("index");
const partitionEl = document.getElementById("partition");
const costEl = document.getElementById("cost");
const latencyEl = document.getElementById("latency");
const examinedEl = document.getElementById("examined");
const opsEl = document.getElementById("ops");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

function buildPlan(sql) {
  const text = sql.toUpperCase();
  const steps = [];
  let rows = Number(rowsEl.value);
  let cost = 0;

  if (text.includes("WHERE")) {
    if (indexEl.checked) {
      steps.push({ name: "Index Seek", factor: 0.06, base: 70 });
      rows *= 0.12;
    } else {
      steps.push({ name: "Table Scan + Filter", factor: 0.42, base: 200 });
      rows *= 0.42;
    }
  } else {
    steps.push({ name: "Table Scan", factor: 0.65, base: 280 });
  }

  if (partitionEl.checked) {
    steps.push({ name: "Partition Pruning", factor: 0.75, base: 20 });
    rows *= 0.75;
  }

  if (text.includes("JOIN")) {
    steps.push({ name: "Hash Join", factor: 1.3, base: 240 });
    rows *= 1.2;
  }

  if (text.includes("GROUP BY")) {
    steps.push({ name: "Hash Aggregate", factor: 0.45, base: 140 });
    rows *= 0.22;
  }

  if (text.includes("ORDER BY")) {
    steps.push({ name: "Sort", factor: 0.9, base: 120 });
    rows *= 0.95;
  }

  if (text.includes("LIMIT")) {
    steps.push({ name: "Top-N", factor: 0.08, base: 30 });
    rows = Math.min(rows, 1000);
  }

  steps.unshift({ name: "Read Source", factor: 1.0, base: 80 });

  steps.forEach((s) => {
    cost += s.base + Math.sqrt(rowsEl.value) * s.factor;
  });

  return {
    steps,
    cost: Math.round(cost),
    latency: Math.round(cost * 0.9 + Math.random() * 80),
    examined: Math.max(1, Math.round(rows))
  };
}

function draw(steps) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#101425";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const padX = 40;
  const padY = canvas.height / 2;
  const gap = (canvas.width - padX * 2) / Math.max(steps.length - 1, 1);

  steps.forEach((step, i) => {
    const x = padX + i * gap;
    const y = padY + Math.sin(i * 0.8) * 40;

    if (i < steps.length - 1) {
      const nx = padX + (i + 1) * gap;
      const ny = padY + Math.sin((i + 1) * 0.8) * 40;
      ctx.strokeStyle = "rgba(116, 212, 255, 0.4)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 42, y);
      ctx.lineTo(nx - 42, ny);
      ctx.stroke();
    }

    ctx.fillStyle = `hsl(${200 + i * 8} 80% 62%)`;
    roundRect(ctx, x - 42, y - 24, 84, 48, 10);
    ctx.fill();

    ctx.fillStyle = "#07101e";
    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(step.name, x, y + 4);
  });
}

function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function analyze() {
  const { steps, cost, latency, examined } = buildPlan(queryEl.value);
  costEl.textContent = cost.toLocaleString();
  latencyEl.textContent = `${latency} ms`;
  examinedEl.textContent = examined.toLocaleString();
  opsEl.innerHTML = steps.map((s, i) => `<li>${i + 1}. ${s.name}</li>`).join("");
  draw(steps);
}

document.getElementById("analyze").addEventListener("click", analyze);
analyze();
