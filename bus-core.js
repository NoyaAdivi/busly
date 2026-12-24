/* Busly core: talks to the Open Bus Stride API (Hasadna, built on the Ministry of Transport open data)
 * and turns raw timetable rows + live bus positions into "when does it really arrive" and "when do I leave".
 * Pure functions are exported for the tests in tests/core.test.js. No dependencies. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BuslyCore = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const BASE = 'https://open-bus-stride-api.hasadna.org.il';
  const OVERPASS = 'https://overpass-api.de/api/interpreter';
  const MIN = 60 * 1000;

  /* ---------- geometry ---------- */
  function distanceM(a, b) {
    const R = 6371000, rad = Math.PI / 180;
    const dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad;
    const s = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(s));
  }
  // streets are not straight lines: 1.3 is a common detour factor for city walking
  function walkMinutes(meters, kmh = 4.8) {
    return Math.max(1, Math.round((meters * 1.3) / ((kmh * 1000) / 60)));
  }

  /* ---------- text ---------- */
  // GTFS long name looks like "ת. רכבת/תל אביב יפו<->מסוף רידינג/תל אביב יפו-1#"
  function destination(longName) {
    if (!longName) return '';
    const parts = String(longName).split('<->');
    let d = (parts[1] || parts[0]).replace(/-\w*#?$/, '').replace(/#$/, '').trim();
    const [place, city] = d.split('/');
    return city && place && city.trim() !== place.trim() ? `${place.trim()}, ${city.trim()}` : (place || d).trim();
  }

  /* ---------- network ---------- */
  async function getJSON(path, params = {}, { timeout = 25000, signal } = {}) {
    const url = new URL(BASE + path);
    for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), timeout);
    if (signal) signal.addEventListener('abort', () => ctl.abort(), { once: true });
    try {
      const res = await fetch(url, { signal: ctl.signal, headers: { accept: 'application/json' } });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } finally { clearTimeout(timer); }
  }

  const DAY = 24 * 60 * MIN;
  const ymd = (d) => new Date(d).toISOString().slice(0, 10);

  // A stop gets a new id every day in GTFS, so we take the last few days and use all of their ids.
  // The ids from a week ago are kept too, for days when today's timetable is not online yet
  async function findStop(code, now = Date.now()) {
    const rows = await getJSON('/gtfs_stops/list', {
      code, date_from: ymd(now - 8 * DAY), order_by: 'date desc', limit: 60,
    });
    if (!rows.length) return null;
    const s = rows[0], recent = ymd(now - 3 * DAY), week = [ymd(now - 8 * DAY), ymd(now - 7 * DAY)];
    const ids = rows.filter((r) => r.date >= recent).slice(0, 12).map((r) => r.id);
    const weekIds = rows.filter((r) => week.includes(r.date)).map((r) => r.id);
    return { code: s.code, name: s.name, city: s.city, lat: s.lat, lon: s.lon, ids, weekIds, date: s.date };
  }

  function toRide(r) {
    return {
      rideId: r.gtfs_ride_id,
      line: r.gtfs_route__route_short_name || '?',
      lineRef: r.gtfs_route__line_ref,
      agency: r.gtfs_route__agency_name || '',
      dest: destination(r.gtfs_route__route_long_name),
      planned: Date.parse(r.arrival_time),
      start: Date.parse(r.gtfs_ride__start_time),
      shapeDist: r.shape_dist_traveled || null,
      seq: r.stop_sequence,
    };
  }

  async function ridesBetween(ids, from, to) {
    if (!ids || !ids.length) return [];
    const rows = await getJSON('/gtfs_ride_stops/list', {
      gtfs_stop_ids: ids.join(','),
      arrival_time_from: new Date(from).toISOString(),
      arrival_time_to: new Date(to).toISOString(),
      order_by: 'arrival_time asc', limit: 120,
    }, { timeout: 25000 });
    const seen = new Set();
    return rows.map(toRide).filter((r) => (seen.has(r.rideId) ? false : seen.add(r.rideId)));
  }

  // same clock time, `days` later (safe when the clocks change in between)
  function addDays(t, days) { const d = new Date(t); d.setDate(d.getDate() + days); return d.getTime(); }

  async function plannedRides(stop, now = Date.now()) {
    const from = now - 20 * MIN, to = now + 120 * MIN;
    const today = await ridesBetween(stop.ids, from, to);
    if (stop.date >= ymd(now)) return today;
    // today's timetable is not online yet: use the same weekday last week
    const have = new Set(today.map((r) => r.lineRef + '|' + r.start));
    const week = (await ridesBetween(stop.weekIds, addDays(from, -7), addDays(to, -7)))
      .map((r) => ({ ...r, rideId: 'w' + r.rideId, planned: addDays(r.planned, 7), start: addDays(r.start, 7), lastWeek: true }))
      .filter((r) => !have.has(r.lineRef + '|' + r.start));
    return [...today, ...week].sort((a, b) => a.planned - b.planned);
  }

  // Latest position of every bus on these lines, within a few km of the stop.
  // One request by snapshot (the server saves one a minute); asking line by line is far too slow
  let lastBox = { key: '', rows: [] };
  async function liveVehicles(stop, lineRefs, now = Date.now()) {
    const want = new Set(lineRefs.filter(Boolean).map(String));
    if (!want.size) return [];
    try {
      const snaps = await getJSON('/siri_snapshots/list', { order_by: 'id desc', limit: 5 });
      const snap = snaps.find((x) => x.etl_status === 'loaded');
      if (!snap) return [];
      const key = snap.id + '|' + stop.code;
      if (lastBox.key !== key) {
        const rows = await getJSON('/siri_vehicle_locations/list', {
          siri_snapshot_ids: snap.id,
          lat__greater_or_equal: (stop.lat - 0.07).toFixed(4), lat__lower_or_equal: (stop.lat + 0.07).toFixed(4),
          lon__greater_or_equal: (stop.lon - 0.08).toFixed(4), lon__lower_or_equal: (stop.lon + 0.08).toFixed(4),
          limit: 3000,
        });
        lastBox = { key, rows };
      }
      const mine = lastBox.rows.filter((r) => {
        const at = Date.parse(r.recorded_at_time);
        return want.has(String(r.siri_route__line_ref)) && at > now - 20 * MIN && at < now + 5 * MIN;
      });
      return latestPerRide(mine);
    } catch (e) { return []; /* no GPS right now: the timetable still shows */ }
  }

  function latestPerRide(rows) {
    const byRide = new Map();
    for (const r of rows) {
      const key = r.siri_ride__id ?? r.siri_ride_stop_id;
      const t = Date.parse(r.recorded_at_time);
      if (!byRide.has(key) || byRide.get(key).at < t) {
        byRide.set(key, {
          at: t, lat: r.lat, lon: r.lon, bearing: r.bearing, velocity: r.velocity,
          fromStart: r.distance_from_journey_start, lineRef: r.siri_route__line_ref,
          gtfsRideId: r.siri_ride__gtfs_ride_id, scheduledStart: Date.parse(r.siri_ride__scheduled_start_time),
          vehicle: r.siri_ride__vehicle_ref,
        });
      }
    }
    return [...byRide.values()];
  }

  /* ---------- the "really" part ---------- */
  // average bus speed including stops and lights: ~19 km/h in town, faster on long intercity stretches
  function busSpeed(remainingM) {
    const town = 5.3; // m/s
    if (remainingM <= 4000) return town;
    return town + (Math.min(remainingM - 4000, 20000) / 20000) * 4.4;
  }

  function estimate(ride, veh, stop, now = Date.now()) {
    let remaining;
    if (ride.shapeDist && veh.fromStart > 0) remaining = ride.shapeDist - veh.fromStart;
    else remaining = distanceM(veh, stop) * 1.35;
    if (remaining < -150) return { passed: true };
    const meters = Math.max(0, remaining);
    let eta = veh.at + (meters / busSpeed(meters)) * 1000;
    if (eta < now - 2 * MIN && now - veh.at > 5 * MIN) return { passed: true }; // old position, the bus is gone by now
    if (eta < now) eta = meters < 250 ? now : now + 30 * 1000;
    return { passed: false, eta, remaining: meters, age: Math.max(0, Math.round((now - veh.at) / 1000)) };
  }

  function matchVehicle(ride, vehicles) {
    return vehicles.find((v) => v.gtfsRideId && v.gtfsRideId === ride.rideId)
      || vehicles.find((v) => String(v.lineRef) === String(ride.lineRef) && Math.abs(v.scheduledStart - ride.start) < 90 * 1000);
  }

  // merge timetable + live into one board, sorted by when the bus really comes
  function board(rides, vehicles, stop, now = Date.now()) {
    const out = [];
    for (const r of rides) {
      const v = matchVehicle(r, vehicles);
      if (v) {
        const e = estimate(r, v, stop, now);
        if (e.passed) continue;
        out.push({ ...r, eta: e.eta, live: true, delay: Math.round((e.eta - r.planned) / MIN), remaining: e.remaining, age: e.age, pos: { lat: v.lat, lon: v.lon, bearing: v.bearing } });
      } else {
        // no live signal: trust the timetable, but drop rides that should already have left
        if (r.planned < now - 2 * MIN) continue;
        out.push({ ...r, eta: r.planned, live: false, delay: 0 });
      }
    }
    return out.sort((a, b) => a.eta - b.eta);
  }

  // minutes until you should walk out of the door (negative = already late)
  function leaveIn(eta, walkMin, bufferMin, now = Date.now()) {
    return Math.floor((eta - now) / MIN - walkMin - bufferMin);
  }

  function status(row, walkMin, bufferMin, now = Date.now()) {
    const arrive = Math.round((row.eta - now) / MIN);
    const leave = leaveIn(row.eta, walkMin, bufferMin, now);
    let kind = 'later';
    if (leave < -bufferMin) kind = 'missed';
    else if (leave <= 0) kind = 'go';
    else if (leave <= 3) kind = 'soon';
    return { arrive: Math.max(0, arrive), leave, kind };
  }

  /* ---------- nearby stops (OpenStreetMap) ---------- */
  // Live answer from Overpass first. When it is busy (it often is), use stops.json:
  // a saved list of every stop in Israel, refreshed weekly by .github/workflows/stops.yml
  let savedStops = null;
  async function loadSavedStops() {
    if (!savedStops) {
      const res = await fetch('stops.json');
      if (!res.ok) throw new Error('HTTP ' + res.status);
      savedStops = (await res.json()).stops;
    }
    return savedStops;
  }
  async function nearbyStops(pos, radius = 600) {
    const q = `[out:json][timeout:8];node(around:${radius},${pos.lat},${pos.lon})[highway=bus_stop];out 60;`;
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 8000);
    try {
      const res = await fetch(OVERPASS, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'content-type': 'application/x-www-form-urlencoded' }, signal: ctl.signal });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json(); // an HTML error page makes this throw, and we use the saved list
      if (!Array.isArray(data.elements)) throw new Error('bad answer');
      return data.elements
        .filter((e) => e.tags && /^\d{1,6}$/.test(e.tags.ref || ''))
        .map((e) => ({ code: +e.tags.ref, name: e.tags['name:he'] || e.tags.name || '', nameEn: e.tags['name:en'] || '', lat: e.lat, lon: e.lon, dist: distanceM(pos, e) }))
        .sort((a, b) => a.dist - b.dist);
    } catch (e) {
      const all = await loadSavedStops();
      return all
        .map(([code, lat, lon, name]) => ({ code, name, nameEn: '', lat, lon, dist: distanceM(pos, { lat, lon }) }))
        .filter((s) => s.dist <= radius)
        .sort((a, b) => a.dist - b.dist)
        .slice(0, 60);
    } finally { clearTimeout(t); }
  }

  /* ---------- demo data (so everything can be tried any time, even offline) ---------- */
  function demo(now = Date.now()) {
    const stop = { code: 20784, name: 'דיזנגוף סנטר', city: 'תל אביב יפו', lat: 32.0754, lon: 34.7752, ids: [0], demo: true };
    const lines = [
      ['5', 'מסוף רידינג, תל אביב יפו', 'דן', 6, true, 1], ['61', 'ת. רכבת סבידור מרכז, תל אביב יפו', 'דן', 8, true, 3],
      ['72', 'מסוף רידינג, תל אביב יפו', 'דן', 11, false, 0], ['5', 'מסוף רידינג, תל אביב יפו', 'דן', 14, true, -1],
      ['189', 'קניון עזריאלי, תל אביב יפו', 'דן', 18, true, 4], ['13', 'ת. מרכזית חדשה, תל אביב יפו', 'דן', 24, false, 0],
      ['61', 'ת. רכבת סבידור מרכז, תל אביב יפו', 'דן', 31, false, 0], ['72', 'מסוף רידינג, תל אביב יפו', 'דן', 42, false, 0],
    ];
    const rows = lines.map(([line, dest, agency, mins, live, delay], i) => {
      const eta = now + mins * MIN;
      const back = (mins / 60) * 0.11;
      return {
        rideId: 900 + i, line, lineRef: 100 + i, agency, dest, planned: eta - delay * MIN, start: eta - 30 * MIN,
        eta, live, delay, age: live ? 40 + i * 7 : undefined, remaining: live ? mins * 320 : undefined,
        pos: live ? { lat: stop.lat - back * Math.cos(i), lon: stop.lon - back * Math.sin(i + 1) * 0.7, bearing: 30 * i } : undefined,
      };
    });
    return { stop, rows };
  }

  return { BASE, distanceM, walkMinutes, destination, findStop, plannedRides, liveVehicles, latestPerRide, busSpeed, estimate, matchVehicle, board, leaveIn, status, nearbyStops, demo, getJSON };
});
