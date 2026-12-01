// Sends the hourly "My Day" reminder to the phone(s) that tapped the bell.
const webpush = require('web-push');

const hour = Number(new Intl.DateTimeFormat('en-GB', {
  hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Karachi'
}).format(new Date()));
const from = Number(process.env.FROM_HOUR), to = Number(process.env.TO_HOUR);
const awake = from <= to ? (hour >= from && hour <= to) : (hour >= from || hour <= to);
if (!awake && process.env.EVENT !== 'workflow_dispatch') {
  console.log(`Quiet hour in Karachi (${hour}:00), nothing sent.`);
  process.exit(0);
}

if (!process.env.SUBSCRIPTIONS) { console.log('No phone signed up yet.'); process.exit(0); }
let subs = JSON.parse(process.env.SUBSCRIPTIONS);
if (!Array.isArray(subs)) subs = [subs];

webpush.setVapidDetails('https://hania-mashkoor.github.io/my-day/',
  process.env.VAPID_PUBLIC, process.env.VAPID_PRIVATE);

const body = JSON.stringify({ title: 'My Day', body: 'Time to check in 🌿' });
Promise.all(subs.map(s => webpush.sendNotification(s, body, { TTL: 3600, urgency: 'high' })
  .then(r => console.log('Sent:', r.statusCode))
  .catch(e => { console.log('Failed:', e.statusCode, e.body || e.message); process.exitCode = 1; })));
