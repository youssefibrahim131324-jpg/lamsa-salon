# لمسة (Lamsa): home salon/spa request site (demo build)

Zero dependencies, Node 22+ (`node:sqlite`). Run: `node server.mjs` (PORT, DB_PATH env). Open `/` for the site and `/admin` for staff.

## Run a local trial (portable, no accounts, no cost)
Requirements: Node.js 22.13 or newer (uses the built-in `node:sqlite`; developed on 22.23). No npm install, no other dependencies. Chrome is only needed for the UI test.

1. Unzip, open a terminal in the folder, run `node server.mjs`.
2. Site: http://localhost:3200/ . Staff page: http://localhost:3200/admin (first visit asks you to create the owner password; there is no default password).
3. Data lives in `data/lamsa.db` (created on first run). To back up, stop the server and copy that file. To reset, delete `data/`.
4. Env: `PORT` (default 3200), `DB_PATH`, `HOST` (default 127.0.0.1, so only this computer can reach the site and the admin page; setting `HOST=0.0.0.0` exposes both to your network, do not do that on shared networks), `ADMIN_PASSWORD` (optional one-time first password).
5. Not deployed anywhere. Public hosting would need a Node host with a persistent disk, or a port of the server to a serverless runtime plus a hosted database. That is not done.

- Admin: first run shows a setup screen to create the owner password. No default password. Or set `ADMIN_PASSWORD` once.
- Customer flow: pick services, area, day and window, send a request. Server recomputes the price (bundle discount 5% for 2 services, 10% for 3+, plus area travel fee, whole EGP). A request must fit the window length. Window capacity is enforced inside a transaction.
- A request is NOT a confirmed booking. Staff confirm by phone and set the status in admin.
- Excel: real .xlsx export of requests (`/api/admin/requests.xlsx`). No barcode: not meaningful for this public site.
- Tests: `node test/api.test.mjs` (API, concurrency, xlsx), `node test/shots.mjs` (desktop UI journey) and `node test/mobile.mjs` (390px journey, hostile xlsx fixture, motion frames). The last two need google-chrome and write shots/.

## Honest limits
- Prices, areas, windows and teams are demo data. Demo ribbon is on by default (admin setting `demo`).
- No payment, SMS/WhatsApp notification, maps, or real staff scheduling. Teams = a simple per-window capacity number.
- Photos are free Pexels images (license: https://www.pexels.com/license/): not the business's own team. Replace before real use.
- Fonts Amiri and Readex Pro are OFL, bundled in public/fonts.
- Service names/prices were written by us as a demo; they are not market-validated. Demand evidence is custom client briefs only.
