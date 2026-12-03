# SCU Whole Health

A daily whole-person health companion from Southern California University of Health Sciences, built on SCU's Whole Health model (Circle of Health; Empower, Equip, Treat). It includes the **Vicarious Massage** research preview for the Whole Health Council.

No build step, no accounts, no trackers. Everything a person enters stays on their device unless the study is approved and both collection keys are switched on.

## What's inside

| Area | What it does |
|---|---|
| **Today** | Greeting, the living Circle of Health (petals grow as you act), "My why," a Pause, notice, choose check-in, daily practices, words for the day, an evening reflection |
| **My Circle** | Self-ratings for all eight areas (now vs. hoped-for), biggest opportunities, a 12-week rhythm heatmap, ratings over time, area pages with practices, skills and SCU Health services |
| **Calm** | "I need calm now" box breathing that starts instantly (voice and chime cues, crisis lines always visible), a learn-it walkthrough, longer-exhale and cyclic-sigh patterns, 5-4-3-2-1 grounding, four guided meditations, generated nature sounds |
| **Learn** | 17 short skills rooted in disciplines SCU teaches (Ayurveda, acupuncture and Chinese medicine, physical therapy, chiropractic, psychology) |
| **Find care** | SCU Health contact details, services, a printable "whole health snapshot" for a clinic visit, crisis resources, SCU programs |
| **Research preview** | Study portal, consent, GAD-7 baseline and day-14 follow-up, before-and-after state measures around a 10-minute film, personal results, reviewer brief (measures, design, safety, film spec, evidence) and a clearly labeled simulated results dashboard |
| **Reviewer mode** | Eight weeks of sample data, a guided tour, and a fast-forwarded study film for presentations |

## Deploy (recommended: GitHub to Netlify)

1. Create a new GitHub repository and upload everything in this folder (keep the folder structure).
2. In Netlify: **Add new site → Import an existing project → GitHub**, then pick the repository.
3. Netlify reads `netlify.toml` automatically: publish directory `public`, functions in `netlify/functions`. Click **Deploy**.
4. Optional: in `public/config.js`, set `siteUrl` to your final Netlify URL so the desktop QR code always points to it.

**Quick alternative (no study functions):** drag the `public` folder onto Netlify Drop (app.netlify.com/drop). Everything works except the study's server-side collection, which stays off anyway until IRB approval.

## Present it

- Open `https://YOUR-SITE.netlify.app/?demo=1`, or choose **Settings → Start reviewer mode**.
- On a large screen, the right column shows a QR code so council members can open it on their phones.
- The tour (right column on desktop, "Reviewer tour" button on mobile) walks through seven stops.
- In the research preview, **Reviewer walkthrough** runs the full participant flow with the 10-minute film compressed to 30 seconds. Walkthrough sessions are never submitted.

## Add the SCU massage film

In `public/config.js` set `study.videoUrl` to a YouTube, Vimeo or direct `.mp4` link. YouTube loads in privacy-enhanced mode. When the matched comparison film exists, set `study.controlVideoUrl`, and sessions alternate between the two films (randomized crossover). Until then, an in-production placeholder runs the timer with a synthesized soundscape. See **Reviewer brief → Film spec** for production guidance (10:00 continuous, strokes around 3 cm/s, binaural sound, no music).

## Switching on study data collection (after IRB approval only)

Collection needs **two keys**. Until both are on, the server refuses every submission.

1. `public/config.js`: set `study.collectionEnabled: true` and `study.irbProtocol` to the approved protocol number. Update `study.status` and `study.consentVersion` to match the approved consent form, and update the consent text in `public/study.js` (`STEP.consent`).
2. Netlify **Site configuration → Environment variables**:
   - `STUDY_COLLECTION_ENABLED` = `true`
   - `IRB_PROTOCOL_ID` = the approved protocol number
   - `STUDY_ADMIN_TOKEN` = a long random secret (24+ characters) for researcher export
3. Redeploy.

Endpoints (Netlify Functions + Netlify Blobs; production uses a site store, previews use an isolated deploy store):

| Endpoint | Purpose |
|---|---|
| `POST /api/study-submit` | Validated, whitelisted records keyed to a random on-device code. Times rounded to the hour. |
| `GET /api/study-stats` | Anonymous aggregates. Suppressed below 10 participants; cells below 5 suppressed. |
| `GET /api/study-export` | CSV for the research team. Requires `Authorization: Bearer <STUDY_ADMIN_TOKEN>`. |
| `POST /api/study-withdraw` | Deletes a participant's records (the app calls this from **Settings → Withdraw**). |

Example export: `curl -H "Authorization: Bearer $TOKEN" https://YOUR-SITE.netlify.app/api/study-export -o study.csv`

## Edit content without touching code

`public/content.js` holds the Circle areas, practices, skills, quotes, meditation scripts, questionnaires, services, programs, crisis lines, evidence and references. `public/config.js` holds the study switches, film links and SCU Health contact details. After editing, bump `VERSION` in `public/sw.js` so installed copies refresh.

## Before launch: please verify

- SCU Health phone, hours and appointment link in `config.js`. The site lists several numbers; the scheduling banner number is used. A Tustin location also appears on scuhealth.org and is not listed in the app.
- Skill wording, especially Ayurveda, acupressure and self-massage, reviewed by SCU faculty.
- Consent language and escalation thresholds reviewed by the SCU IRB.
- Brand usage with SCU Marketing. The app uses the official SCU logo files in `public/brand` (blue on light screens, white in dark mode), plus SCU's palette and Lato typeface. The blue horizontal lockup without a tagline was cropped from the tagline file; replace it with an official file if Marketing has one.

## Single-file preview

`python3 tools/build-preview.py` writes `dist/SCU-Whole-Health-preview.html`, a self-contained file you can open or email. In that file, data lasts only while the page is open in some viewers.

## Files

```
public/        the app (index.html, app.css, config.js, content.js, core.js, views.js, study.js, main.js, sw.js, manifest, icons, fonts, vendor)
netlify/       study functions and shared helpers (inactive until both keys are on)
docs/          REVIEWER-BRIEF.md for the Whole Health Council
tools/         build-preview.py
```

## Licenses and attributions

Lato and Newsreader fonts: SIL Open Font License (see `public/fonts`). QR code generator: MIT, Kazuhiko Arase. GAD-7: Spitzer, Williams, Kroenke and colleagues, with an educational grant from Pfizer Inc.; no permission required to reproduce. Daily quotes come from public-domain texts and translations, plus original lines. General wellness information, not medical advice.
