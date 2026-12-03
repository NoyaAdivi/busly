// Run with: node --test
const test = require('node:test');
const assert = require('node:assert');
const C = require('../assets/core.js');

const MIN = 60000;
const now = Date.parse('2026-12-03T18:00:00Z');
const stop = { lat: 32.0754, lon: 34.7752 };

test('destination reads the GTFS long name', () => {
  assert.strictEqual(C.destination('ת. רכבת/תל אביב יפו<->מסוף רידינג/תל אביב יפו-1#'), 'מסוף רידינג, תל אביב יפו');
  assert.strictEqual(C.destination('חולון<->חולון-2'), 'חולון');
  assert.strictEqual(C.destination(''), '');
});

test('distance and walking time are sensible', () => {
  const d = C.distanceM(stop, { lat: 32.0844, lon: 34.7752 }); // ~1 km north
  assert.ok(d > 950 && d < 1050, d);
  assert.strictEqual(C.walkMinutes(400), 7);
  assert.strictEqual(C.walkMinutes(0), 1);
});

test('live bus beats the timetable', () => {
  const ride = { rideId: 1, lineRef: 7, start: now - 20 * MIN, planned: now + 2 * MIN, shapeDist: 9000 };
  const veh = { gtfsRideId: 1, lineRef: 7, at: now - 30000, fromStart: 6000, lat: 32.05, lon: 34.77 };
  const [row] = C.board([ride], [veh], stop, now);
  assert.ok(row.live);
  assert.ok(row.eta > now + 7 * MIN && row.eta < now + 10 * MIN, (row.eta - now) / MIN);
  assert.ok(row.delay >= 5);
});

test('a bus that already passed the stop disappears', () => {
  const ride = { rideId: 2, lineRef: 7, start: now - 30 * MIN, planned: now - 1 * MIN, shapeDist: 5000 };
  const veh = { gtfsRideId: 2, lineRef: 7, at: now - 20000, fromStart: 5600, lat: 0, lon: 0 };
  assert.strictEqual(C.board([ride], [veh], stop, now).length, 0);
});

test('matching falls back to line + scheduled start', () => {
  const ride = { rideId: 3, lineRef: 9, start: now - 10 * MIN };
  assert.ok(C.matchVehicle(ride, [{ lineRef: '9', scheduledStart: now - 10 * MIN + 30000 }]));
  assert.ok(!C.matchVehicle(ride, [{ lineRef: '9', scheduledStart: now - 25 * MIN }]));
});

test('old timetable rows without a live bus are dropped', () => {
  const rows = C.board([{ rideId: 4, planned: now - 5 * MIN }, { rideId: 5, planned: now + 5 * MIN }], [], stop, now);
  assert.deepStrictEqual(rows.map((r) => r.rideId), [5]);
});

test('leave-now logic', () => {
  const row = { eta: now + 10 * MIN };
  assert.strictEqual(C.status(row, 4, 2, now).kind, 'later');
  assert.strictEqual(C.status(row, 6, 2, now).kind, 'soon');
  assert.strictEqual(C.status(row, 8, 2, now).kind, 'go');
  assert.strictEqual(C.status(row, 13, 2, now).kind, 'missed');
});

test('latest position per ride wins', () => {
  const v = C.latestPerRide([
    { siri_ride__id: 1, recorded_at_time: '2026-12-03T17:58:00Z', lat: 1, lon: 1 },
    { siri_ride__id: 1, recorded_at_time: '2026-12-03T17:59:00Z', lat: 2, lon: 2 },
  ]);
  assert.strictEqual(v.length, 1);
  assert.strictEqual(v[0].lat, 2);
});

test('demo board is always usable', () => {
  const d = C.demo(now);
  assert.ok(d.rows.length >= 6);
  assert.ok(d.rows.some((r) => r.live) && d.rows.some((r) => !r.live));
});
