let wochenOffset = 0;
const baseUrl = "https://intranet.bib.de/ical/5780139642c4ec77bd1f67ec885f2e92";
const zeitbloecke = [
  "08:00 - 09:30",
  "09:45 - 11:15",
  "11:30 - 13:00",
  "13:45 - 15:15",
  "15:30 - 17:00"
];

function generiereTage() {
  const heute = new Date();
  heute.setDate(heute.getDate() + wochenOffset * 7);

  const montag = new Date(heute);
  montag.setDate(heute.getDate() - heute.getDay() + 1);

  let tage = [];
  for (let i = 0; i < 6; i++) {
    let d = new Date(montag);
    d.setDate(montag.getDate() + i);
    tage.push(d);
  }
  return tage;
}

async function ladeStundenplan() {
  const kuerzel = document.getElementById("kuerzel").value.trim();
  let url = kuerzel ? `${baseUrl}/${kuerzel}` : baseUrl;

  try {
    const events = await window.stundenplanAPI.ladeICS(url);
    renderTabelle(events);
  } catch (err) {
    alert("Fehler beim Laden des Kalenders!\n" + (err && err.message ? err.message : JSON.stringify(err)));
    console.error("Fehler beim Laden des Kalenders:", err);
  }
}

function renderTabelle(events) {
  const tage = generiereTage();
  const heute = new Date();
  const heuteDate = heute.toDateString();

  let html = "<table><tr><th>Block</th>";
  tage.forEach(tag => {
    const tagStr = tag.toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit" });
    const cls = tag.toDateString() === heuteDate ? "heute" : "";
    html += `<th class="${cls}">${tagStr}</th>`;
  });
  html += "</tr>";

  zeitbloecke.forEach((block, i) => {
    html += `<tr><td class="block">Block ${i+1}<br>${block}</td>`;
    tage.forEach(tag => {
      let cellEvents = [];
      for (let key in events) {
        const ev = events[key];
        if (!ev.start) continue;
        const evDate = new Date(ev.start).toDateString();
        if (evDate === tag.toDateString()) {
          const [start, end] = block.split(" - ");
          const startTime = toTime(start);
          const endTime = toTime(end);
          const evTime = new Date(ev.start).getHours() * 60 + new Date(ev.start).getMinutes();
          if (evTime >= startTime && evTime <= endTime) {
            cellEvents.push(ev.summary);
          }
        }
      }
      html += `<td>${cellEvents.join("<br>")}</td>`;
    });
    html += "</tr>";
  });

  html += "</table>";
  document.getElementById("stundenplan").innerHTML = html;
}

function toTime(str) {
  const [h, m] = str.split(":").map(Number);
  return h * 60 + m;
}

function woche(offset) {
  wochenOffset += offset;
  ladeStundenplan();
}

function resetWoche() {
  wochenOffset = 0;
  ladeStundenplan();
}

window.onload = () => ladeStundenplan();