// Prints the anonymous daily totals of the website, newest first. Usage: node scripts/usage-report.mjs [days]
import { execFileSync } from 'node:child_process';

const days = Number(process.argv[2] || 14);
const base = process.env.STATS_URL || 'https://firestore.googleapis.com/v1/projects/glt-app-68c4f/databases/(default)/documents/stats';
const rows = [];
let token = '';
do {
  const out = JSON.parse(execFileSync('curl', ['-sS', '--retry', '3', '-m', '30', `${base}?pageSize=300${token && `&pageToken=${encodeURIComponent(token)}`}`], { encoding: 'utf8' }));
  if (out.error) { console.error(`Cannot read the counts: ${out.error.status} ${out.error.message}`); process.exit(1); }
  for (const d of out.documents || []) {
    const n = k => Number(d.fields?.[k]?.integerValue || 0);
    rows.push({ day: d.name.split('/').pop(), open: n('open'), device: n('device'), newdevice: n('newdevice'), guest: n('guest'), email: n('email'), newguest: n('newguest'), signup: n('signup'), minutes: Math.round(n('seconds') / 6) / 10, 'min per device': n('open') ? Math.round(n('seconds') / 6 / n('open')) / 10 : 0 });
  }
  token = out.nextPageToken || '';
} while (token);
rows.sort((a, b) => b.day.localeCompare(a.day));
console.log(`UTC days. Today so far: ${new Date().toISOString().slice(0, 10)}`);
if (!rows.length) console.log('No counts yet.');
else {
  console.table(rows.slice(0, days));
  const sum = k => rows.reduce((t, r) => t + r[k], 0);
  console.log(`All time: ${sum('device')} different devices, ${sum('newdevice')} new devices since that count began, ${sum('newguest')} devices joined as a guest, ${sum('signup')} accounts created`);
}
