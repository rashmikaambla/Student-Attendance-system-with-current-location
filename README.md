<<<<<<< HEAD
# Student Attendance System — Device Fingerprint + Geofencing

A Node.js/Express/MongoDB attendance system for Anand Agricultural University.
Students register once per device; attendance is granted only when the
current device fingerprint matches the registered one closely enough, and
the student's GPS location falls inside the campus geofence, within a daily
time window.

## Architecture (MVC)

```
config/          Environment config, MongoDB connection
controllers/     Route handlers (student, admin)
middleware/      Auth guards, validation, error handling
models/          Mongoose schemas (Student, Attendance, LoginLog)
routes/          Express routers
services/        Business logic (registration, attendance pipeline, reports, stats)
utils/           Pure helper functions (fingerprint matching, geofencing, date/time)
public/          Static assets: CSS, client-side fingerprint generator
views/           EJS templates
reports/         Generated daily PDF reports (git-ignored contents)
logs/            Reserved for log output
```

Controllers stay thin — they parse the request, call a service, and render
a response. All actual logic (fingerprint comparison, geofence math,
attendance rules) lives in `services/` and `utils/`, so it's testable in
isolation from Express.

## Setup

```bash
npm install
cp .env.example .env
# edit .env: set a real SESSION_SECRET, ADMIN_PASSWORD, MONGODB_URI,
# and — importantly — the real CAMPUS_LATITUDE / CAMPUS_LONGITUDE / CAMPUS_RADIUS_METERS
npm start
```

The app listens on `PORT` (default 3000).

## Important: campus coordinates are placeholders

`.env.example` ships with **placeholder** latitude/longitude for Anand
Agricultural University. Before using this in production, replace
`CAMPUS_LATITUDE`, `CAMPUS_LONGITUDE`, and `CAMPUS_RADIUS_METERS` in your
`.env` with verified coordinates for the actual campus boundary. The
easiest way to get these: open Google Maps, right-click the campus center,
and copy the coordinates shown.

## How device fingerprinting works

The browser (`public/js/fingerprint.js`) builds a plain, pipe-delimited,
human-readable string from OS, browser, screen resolution, GPU, timezone,
etc. It is **not encrypted or hashed** — this is intentional per spec, so
admins can visually inspect it.

At attendance time, the server (`utils/fingerprintMatcher.js`) compares the
newly-generated fingerprint against the one stored at registration using a
**weighted field-by-field match**, not raw string similarity. Fields that
rarely change on the same physical device (OS, GPU, screen resolution,
platform) are weighted more heavily than fields that legitimately drift
between sessions on the same device (browser minor version, pixel ratio).
The required match threshold is configurable via
`FINGERPRINT_MIN_MATCH_PERCENT` (default 70%).

**Limitation to be aware of:** this is a heuristic deterrent, not a strong
security control. Browser fingerprint values (user agent, screen size,
etc.) can be spoofed by a motivated user in a few minutes using browser
dev tools or a modified browser. Treat "device verified" attendance as a
convenience/soft-check, not proof of physical device identity.

## Attendance flow

1. Student logs in with registration number only (session-based, no password).
2. Dashboard shows a single **Take Attendance** button, enabled only during
   the configured daily window (`ATTENDANCE_START_TIME` – `ATTENDANCE_END_TIME`,
   default 9:00–9:30 PM).
3. On click: browser regenerates the fingerprint and requests GPS location,
   then POSTs both to `/student/attendance`.
4. Server checks, in order:
   - Already marked present today? → reject.
   - Fingerprint match ≥ threshold? → else reject as device mismatch (logged).
   - Inside campus geofence (Haversine distance ≤ radius)? → else reject as
     outside campus (logged).
   - Otherwise → mark present.

A partial unique index on `(registrationNumber, attendanceDate)` for
`PRESENT` records prevents double-marking even under concurrent requests.

## Admin dashboard

`/admin/login` (credentials from `.env`: `ADMIN_USERNAME` / `ADMIN_PASSWORD`)
gives access to `/admin/dashboard`, which shows aggregate stats for a
selectable date and a per-student status table, plus a **Download PDF
Report** button that generates a report via `services/reportService.js`
(using `pdfkit`).

## Security notes for production

- Set a long, random `SESSION_SECRET` in `.env` — never use the default.
- Set a strong `ADMIN_PASSWORD`.
- Run behind HTTPS; the session cookie is marked `secure` automatically
  when `NODE_ENV=production`.
- Consider adding rate limiting on `/student/login` and `/student/attendance`
  if this is exposed to the public internet.
- Device fingerprints and GPS coordinates are personal data tied to
  identifiable students — apply your institution's data retention and
  privacy policies accordingly.
=======
# Student-Attendance-system-with-current-location
>>>>>>> 228ede55972aff80750dd103019c70a0f773b767
Last updated by Rashmika