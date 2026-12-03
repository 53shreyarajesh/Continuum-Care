# CareLink

CareLink connects patients with their own doctor, clinic or hospital. Before a visit, patients tell their doctor how they have been feeling. After a hospital stay, they follow their recovery one day at a time. Doctors read all of it before the patient walks in.

This is a working demo. Everything runs in the browser against fictional data for **Lakeside General Hospital** in Lincolnshire, Illinois, so it needs no backend, database or account setup.

## Run it

Requires Node 22 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:5173.

## Demo accounts

Both use the password `lakeside-demo`. The sign-in pages also have a one-click demo button.

| Who | Where to sign in | Email |
|---|---|---|
| Rosa Delgado, a patient recovering from appendix surgery | `/login` | aaithal29@students.d125.org |
| Dr. Imani Okafor, internal medicine | `/provider/login` | aaithal29@students.d125.org |

You can also create a new patient account at `/signup`.

## What is in it

**Public site:** Home, About, Contact (with a form and a location finder for pharmacies, hospitals and doctors), sign-in and sign-up.

**Patient portal (`/app`):**
- Home: the recovery road (where you are between leaving hospital and your next visit), today's steps, next visit, referrals to book, messages.
- My Visit Prep: a short check-in before each visit. Questions adapt to the answers: say yes to a fever and you get follow-up questions about it.
- Appointments: reminders, booking from open slots, cancelling, and summaries of past visits.
- My Records: visit summaries, referrals (Referred, Booked, Completed), medicines, health history, insurance, scans and uploaded documents.
- Messages with the care team, a recovery plan with daily check-ins, settings under the profile menu.
- Care Assistant: a floating helper on every page that answers general questions, helps describe a symptom, and points to 911, 988 or the hospital when something sounds urgent.

**Doctor portal (`/provider`):**
- Home: today's visits on one line, who sent visit prep, flagged recovery check-ins, referrals not booked yet, unread messages.
- My Records: searchable patient list, and a chart per patient with vitals, visit prep, check-ins, imaging with a zoom and invert viewer, medicines, history, family history, referrals, past visits and insurance.
- Appointments: a week calendar showing who is booked and who sent visit prep.
- Messages with patients.

To start the demo over, sign in as Rosa and use **Settings → Reset demo data**.

## Care Assistant

Without any setup, the Care Assistant uses built-in replies. They cover the main flows and cost nothing.

To use a language model instead, copy `.env.example` to `.env.local` and add an [OpenRouter](https://openrouter.ai) key:

```bash
cp .env.example .env.local
```

```
OPENROUTER_API_KEY=your-key
OPENROUTER_MODEL=google/gemma-4-31b-it:free
```

The key stays on the server (`server/assistant.mjs`); the browser never sees it. Emergency and crisis messages are answered by built-in rules before anything is sent to the model.

**Privacy note:** free OpenRouter models may log prompts and use them for training. That is fine for fictional demo data. Do not send real patient information through a free model.

## Swapping the data source

All patient, schedule and message data goes through one interface, `CareProvider` in `src/providers/types.ts`. The demo implements it in `src/providers/lakeside/`, using `localStorage`.

To connect a real system (for example a FHIR API), write an adapter that implements `CareProvider`, register it in `src/providers/index.ts`, and set `VITE_CARE_PROVIDER` in `.env.local` to its id. The location finder works the same way through `src/places/index.ts` and `VITE_PLACES_PROVIDER`.

## Build and preview

```bash
npm run build
npm run preview
```

`preview` builds the site and serves it with the Care Assistant route from `server/index.mjs`.

## GitHub Pages

The [public CareLink demo](https://shankark2009.github.io/Continuum-Care/) deploys from `main` through GitHub Actions. It uses hash-based routes such as `/#/login` so bookmarked pages and refreshes work on Pages. The hosted demo uses fictional data and the Care Assistant’s built-in replies.

## Design

- `design/DIRECTION.md`: the concept, tokens, type, colour, content and the signature (the dotted path from you to your doctor).
- `design/CRITIQUE.md`: review rounds and what changed.
- `design/collateral/`: sources for the favicon, app icons and social card in `public/`.
- Tokens live in `src/styles/tokens.css`. Shared components are in `src/styles/base.css`, the public site in `site.css`, and both portals in `app.css`.

For screenshots during development, add `?as=patient` or `?as=provider` to a portal URL to open it as the demo account. This only works in `npm run dev`.

## Things to know

- All people, records and the hospital are fictional.
- Reminders and notifications show inside CareLink only. Nothing is sent by email or text.
- The Privacy, Terms and Accessibility pages contain placeholder text.
- Photos are from [Unsplash](https://unsplash.com) and credited in the site footer. Fonts are Fredoka and Atkinson Hyperlegible Next, both under the SIL Open Font License.
