# MOBILUX — Academic Presentation Prototype

A deliberately simple Flask + SQLite website for a Tourism & Hospitality academic presentation.

## Run
1. Install Python 3.10+.
2. In this folder, run `python -m venv .venv`
3. Activate it:
   - Windows: `.venv\\Scripts\\activate`
   - macOS/Linux: `source .venv/bin/activate`
4. Run `pip install -r requirements.txt`
5. Run `python app.py`
6. Open http://127.0.0.1:5000

The SQLite database is created automatically as `mobilux.db`.

## Languages
Italian is the default (`/`), English lives under `/en/`. The IT | EN selector in the header
remembers the choice in a cookie. All text is in `translations/it.json` and `translations/en.json`.

## Brand and interactions
- **Logo:** two peaks drawn as one line make the M (mountains and skyline), the star over the valley is
  the night journey and the "lux", the line below is the road and the coach's LED light line. It lives
  as an SVG symbol (`#mbx-mark`) in `templates/base.html`; favicon in `static/favicon.svg`.
- **Brand intro (splash):** once per visit, 1.5 to 2.8 s, never with reduced motion, with a 4 s failsafe
  in `<head>`. The M draws itself and a small coach drives along the light line.
- **Boarding pass:** on the home page the destination flips through the route ("Dove ti sveglierai
  domani?"); on the booking page it fills in live from the form; the confirmation shows it complete,
  with reference and barcode (`ticket` macro in `templates/_macros.html`).
- **Booking bar:** a "Prenota" bar on phones and a pill on desktop, shown after the hero buttons leave
  the screen and hidden over the footer.

## Deploy (Vercel)
The project folder is read-only on Vercel, so the database is created in `/tmp` there (env `VERCEL`).
`/tmp` is not shared between server instances, so each booking is also kept in the visitor's signed
session cookie and the confirmation and My Journey pages fall back to it.

## Photos
Tre Cime di Lavaredo (Paolo Zavoli), Lake Bled (Kemalcan), Hallstatt (C.Stadler/Bwag): Wikimedia
Commons, CC BY-SA 4.0. Paris: Unsplash. Coach images: project concept renders. Credits are in the footer.

## Tests
Run `python -m unittest discover -s tests`

## Included
- Homepage and brand presentation
- MOBILUX CITY and MOBILUX NATURE package pages
- Predefined example itineraries
- Booking request form
- Optional experience selection
- Demo confirmation reference
- My Journey lookup by reference and email

## Intentionally not included
No real users/accounts, authentication, payment, external APIs, real vehicle availability, geolocation tracking, routing, dispatch or live pick-up inventory. Booking requests are academic demonstration records only. Pick-up is entered manually. The map and travel operations can be explained as proposed future functionality in the presentation.
