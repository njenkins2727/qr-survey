const csvUrl = "https://docs.google.com/spreadsheets/d/e/2PACX-1vR8_KfK6AoU_l0RKXrnKfMHDyjANxtbQiEDlq8CHOw98YwCmJxzFkj9GSgY_FYtwWKRFCXl7D4pDGIo/pub?output=csv";
const answersContainer = document.getElementById("answers");

async function fetchAnswers() {
  try {
    const res = await fetch(csvUrl);
    const text = await res.text();

    // Detect delimiter
    const rows = parseCSV(text);
    const dataRows = rows.slice(1); // skip header

    // Filter out rows where all 3 questions are empty
    const filtered = dataRows.filter(r => (r[1] && r[1].trim()) || (r[2] && r[2].trim()) || (r[3] && r[3].trim()));

    // Take last 10 rows
    const last10 = filtered.slice(-10);

    // Map each row to a single string containing all 3 questions
    const answers = last10.map(r => {
      return `${r[1] || ""}, \n ${r[2] || ""}, \n ${r[3] || ""}`;
    });

    displayAnswers(answers);
  } catch (err) {
    console.error("Error fetching CSV:", err);
  }
}

function parseCSV(text) {
  const rows = [];
  const lines = text.trim().split("\n");

  for (const line of lines) {
    const row = [];
    let current = "";
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];

      if (char === '"' && line[i - 1] !== '\\') {
        inQuotes = !inQuotes;
        continue;
      }

      if (char === "," && !inQuotes) {
        row.push(current);
        current = "";
      } else {
        current += char;
      }
    }

    row.push(current);
    rows.push(row);
  }

  return rows;
}


function displayAnswers(answers) {
  const placed = [];

  answersContainer.innerHTML = ""; // remove old elements

  answers.forEach(answer => {
    const div = document.createElement("div");
    div.className = "answer";
    div.textContent = answer;
    answersContainer.appendChild(div);

    const maxAttempts = 50;
    let placedSuccessfully = false;

    for (let i = 0; i < maxAttempts && !placedSuccessfully; i++) {
      const radius = 200 + Math.random() * 200;
      const angle = Math.random() * 2 * Math.PI;
      const x = 400 + radius * Math.cos(angle) - 100;
      const y = 400 + radius * Math.sin(angle) - 20;

      const rect = { x, y, w: 200, h: 80 };

      // check overlap with other blocks
      let overlap = placed.some(other =>
        rect.x < other.x + other.w &&
        rect.x + rect.w > other.x &&
        rect.y < other.y + other.h &&
        rect.y + rect.h > other.y
      );

      // check overlap with QR/title safe zone
      const safeZone = { x: 200, y: 50, w: 400, h: 400 };
      if (
        rect.x < safeZone.x + safeZone.w &&
        rect.x + rect.w > safeZone.x &&
        rect.y < safeZone.y + safeZone.h &&
        rect.y + rect.h > safeZone.y
      ) overlap = true;

      if (!overlap) {
        div.style.left = `${x}px`;
        div.style.top = `${y}px`;
        placed.push(rect);
        placedSuccessfully = true;
      }
    }

    // fallback
    if (!placedSuccessfully) {
      div.style.left = `50px`;
      div.style.top = `${50 + placed.length * 90}px`;
    }

    // fade in after position set
    requestAnimationFrame(() => {
      div.style.opacity = 1;
    });
  });
}

// Initial fetch + refresh every 10s
fetchAnswers();
setInterval(fetchAnswers, 10000);
