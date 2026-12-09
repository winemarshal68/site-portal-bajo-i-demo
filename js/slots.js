// Demo availability for the Portal Bajo i prospect site. Synthetic: no real bookings.
// Slots start the day after today (Madrid calendar) and run `days` days.
const SALA_TIMES = ['20:00', '20:30', '21:00', '21:30', '22:00', '22:30'];
const madridDate = d => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(d);
const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export function slotsFor(experience, from = new Date(), days = 14) {
  const out = [];
  const start = new Date(madridDate(from) + 'T12:00:00Z');
  let fullDone = false;
  for (let i = 1; i <= days; i++) {
    const day = new Date(start.getTime() + i * 864e5);
    const date = day.toISOString().slice(0, 10);
    const dow = day.getUTCDay();
    if (experience === 'barra') {
      if (![2, 3, 4].includes(dow)) continue;
      const full = !fullDone && dow === 3;
      if (full) fullDone = true;
      out.push({ date, time: '13:30', left: full ? 0 : 2 + (hash(date) % 9), full });
    } else {
      if (![2, 3, 4, 5, 6].includes(dow)) continue;
      for (const time of SALA_TIMES) {
        const full = !fullDone && dow === 5 && time === '21:00';
        if (full) fullDone = true;
        out.push({ date, time, left: full ? 0 : 6, full });
      }
    }
  }
  return out;
}
