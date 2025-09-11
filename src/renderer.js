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

