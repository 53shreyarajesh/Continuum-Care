# CareLink: design direction

## Brief

- **What:** a responsive web app that links patients to their own doctor, clinic or hospital. Three views: public site (Home, About, Contact), the patient portal, and the provider portal. The demo runs on fictional data for Lakeside General Hospital, behind one swappable provider setting.
- **For:** patients of every age, including older adults on phones, and their clinicians at desks.
- **The one job:** on the public site, understand in ten seconds that CareLink lets you tell your doctor how you feel *before* the visit, then create an account. In the patient portal, see what needs doing today (recovery steps, visit prep, a referral to book). In the provider portal, walk into each visit having read the patient's notes.
- **Feel:** calm, warm, understated. Like a clinic that runs on time and still makes eye contact.
- **Fixed by the client:** soft teal, deep navy, white, light gray; lots of open space; a rounded, easy-to-read typeface; warm photos with nothing graphic or clinical-looking; strong contrast; clearly labelled fields. Never mention artificial intelligence in the wording.
- **Imagery:** six free Unsplash photos (Unsplash License), credited in `src/content/photoCredits.ts`. Scans are drawn in code. No image generation.

## Category default refused

Healthcare portals share one look: a white page, a stock photo of a smiling doctor with a stethoscope in a centred hero, blue for trust, three feature cards with icons in tinted circles, a dashboard of KPI tiles after login, and a sidebar with twelve items. The slop faces this brief falls into most easily are **the Launch Page** (centred hero with feature cards) and **the shadcn Dashboard** (KPI cards, boxes in boxes, pastel status confetti).

## Exploration

| | Concept | Ground | Type | Richness | Motion |
|---|---|---|---|---|---|
| A | "CareLink is a consulting room at 9am" (place) | cool light | Nunito | photo and an example summary card | summary lines arriving |
| B | "CareLink is the week before your visit" (media) | deep navy | M PLUS Rounded 1c | live data: a week timeline | a line running through the week |
| C | "CareLink is a tide pool at low water" (nature) | soft teal colour field | Fredoka and Atkinson Hyperlegible Next | line art | ripples and a dotted path flowing |

**Winner: C, merged with A and B** (the client preferred C). C gives the ground, the type and the motion; A gives the evidence (the warm photograph and the example visit summary); B gives the week timeline for the About page and navy as the closing ground.

- A lost on its own because Nunito is the default rounded face, and the light ground had nothing that was CareLink's.
- B lost on its own because a dark page with no photograph is cold for patients who are unwell.
- C lost on its own because the line drawing is abstract. Merged, its path joins the patient's notes to the doctor in the photograph.

**Concept:** CareLink is a tide pool at low water. Calm and clear: you can see everything that is there, and something travels quietly from one side to the other.

## Tokens

Light only. The product has no dark mode; `color-scheme: light` is set so dark-mode browsers do not paint dark form controls.

### Colour (roles)

| Token | Value | Source and job |
|---|---|---|
| `--field` | `#CFECE7` | soft teal of shallow water; the public hero and section grounds |
| `--field-2` | `#E4F4F1` | the same water, thinner; selected rows, quiet highlights |
| `--ground` | `#F5F8F9` | light gray; the app's page ground |
| `--surface` | `#FFFFFF` | white; things that are objects (messages, the summary, dialogs) |
| `--ink` | `#0F2A40` | deep navy; text and the primary button |
| `--ink-2` | `#3A5568` | secondary text; 7.4:1 on white, 6.4:1 on the field |
| `--rule` | `#D3DEE3` | hairlines |
| `--teal` | `#3BA99C` | the accent: the link itself (the path, progress, "done", the current tab) |
| `--teal-ink` | `#0A6259` | teal used as text or icons on white (6.6:1) |
| `--night` | `#0B2236` | navy ground for the footer and the closing band |
| status | critical `#B42318`, attention `#8A5300` on `#FFF4DB`, positive = teal-ink | four states at most, always with a word |

### Type

- **Fredoka** (variable, 300 to 700) for display and headings: round terminals that feel spoken rather than printed, at weight 500 so they do not become a toy.
- **Atkinson Hyperlegible Next** (variable) for all reading and UI: designed by the Braille Institute so letters like I, l and 1 never blur together, which matters for older patients reading dosages and dates.

| Step | Site | App |
|---|---|---|
| display | `clamp(3rem, 1.2rem + 5.4vw, 6.25rem)` / 0.98 / 500 / -0.025em | n/a |
| h1 | `clamp(2.25rem, 1.4rem + 2.6vw, 3.5rem)` | 2rem |
| h2 | `clamp(1.75rem, 1.3rem + 1.4vw, 2.5rem)` | 1.375rem |
| h3 | 1.375rem | 1.125rem |
| body | 1.125rem / 1.6 | 1rem / 1.55 (never under 16px for patients) |
| small | 1rem | 0.9375rem |
| meta | 0.875rem | 0.875rem (the floor) |

### Space, radius, grid

- Space: 4, 8, 12, 16, 24, 32, 48, 64, 96, 144.
- Radius family: pill for buttons, chips and toggles; 28px for photographs and large panels; 16px for objects; 12px for fields. Inner radius = outer radius minus padding.
- Grid: 12 columns, 24px gutter, page margin `clamp(20px, 5vw, 88px)`, max content width 1320px; reading measure 62ch.
- Shadows only on things that float: the Care Assistant panel, menus, dialogs, the summary card over the photo.

## Grammar (public site)

Scroll-story, four sections on Home, each answering the next question:

1. **What is this?** Hero on the teal field: the headline, three plain sentences, "Create your account", and the photograph with the example summary that a doctor has read.
2. **What changes for me?** Four benefits as type on white (no icons in circles, no cards).
3. **Is it my hospital?** One band: "Now connecting patients of Lakeside General Hospital", with the address.
4. **Then what?** The footer on navy: contact, privacy, terms, accessibility.

About: three steps told as the week timeline (from B), how information is protected, why CareLink exists. Contact: a form and the location finder, side by side on desktop.

## Shell and density (portals)

- **Topbar** shell for both portals (five tabs for patients, four for providers). On phones a bottom tab bar, with account settings behind the profile icon in the top bar.
- Comfortable density for patients (44px rows, 16px body). Providers get compact tables (40px rows) in My Records and the calendar.
- Home pages are **lists of things to do**, not KPI tiles: "Today" for patients; "Today's visits" and "Needs your review" for providers.

## Signature

**The link.** A dotted path joins the patient's side to the doctor's side, and small dots travel along it.

- *Home hero:* a navy node labelled "Your kitchen table, Sunday 7:12 pm" sends a dotted path into the summary card on the photograph. Dots flow along the path (14s linear loop), three ripple rings leave the node (8s, staggered), and the card's three lines arrive once, 600ms apart, ending with "Read by Dr. Imani Okafor, Monday 8:05 am".
- *In the app:* when a patient submits My Visit Prep, the confirmation draws the same path from "You" to their doctor (900ms draw, ease-out), and the summary lands.
- *Reduced motion:* the path is drawn, the rings are still, every line is present. Nothing moves.

## Voice

Talks like a good nurse on the phone: short sentences, plain words, says exactly what happens next, never cheerful about symptoms.

## Content

Written before layout. Every string passes the voice line above. Nothing mentions artificial intelligence.

### Home

1. **Hero.** H1 "Your care team, closer than the waiting room". Lede: "Tell your doctor how you have been feeling a few days before your visit, in a few taps. They read it before you arrive, so your time together goes to what matters. Coming home from the hospital? CareLink turns your discharge papers into simple steps for each day." Primary "Create your account"; text link "See how it works". Evidence: photo `listening-couch`; the example summary card ("Example visit prep", "Belly pain 3 of 10, down from 6 last week", "No fever since Thursday", "Wants to ask: when can I drive again?", then "Read by Dr. Imani Okafor, Monday 8:05 am"); the path's start node "Your kitchen table / Sunday, 7:12 pm".
2. **What changes for you.** Four benefits as type: Less waiting; Visits that start prepared; Booking without the phone tag; Your records in one place. Each is two sentences, specific.
3. **After a hospital stay.** "Your discharge papers, one day at a time." The object is a real day of Rosa's plan (day 12: levothyroxine before breakfast, check the incision, two 15-minute walks, six glasses of water, nothing heavier than a gallon of milk, evening check-in). Copy says the care team hears about anything that looks off the same day.
4. **Lakeside band.** "Now connecting patients of Lakeside General Hospital", the address and phone, Northside Clinic and Harbor Point Family Health, photo `bright-atrium`, "Create your account".
5. **Footer (navy).** Contact, the CareLink links, Privacy / Terms / Accessibility, a short accessibility statement, photo credits, "CareLink is not for emergencies. If you think you are having a medical emergency, call 911."

### About

H1 "How CareLink works". The three steps as a week (from B): "Any day: create your account and connect to your provider", "3 to 7 days before: share how you are feeling", "Visit day: meet your doctor prepared". Then "How your information is protected" (five plain commitments) and "Why CareLink exists" (the discharge-papers story; no statistics we cannot source).

### Contact

H1 "Contact us". Form: name, email, topic (My account, Connecting my hospital or clinic, Privacy and my information, Something else), message, "Send message". Then "Find care near you": zip code, category (Pharmacies, Hospitals and urgent care, Doctors by specialty), results with name, address, distance, phone and hours. A line says the listings are samples.

### Portals

Patient: Home is "Today" (recovery steps and the evening check-in), the next visit and its prep, referrals to book, new messages. Provider: Home is today's visits in time order with prep status, then "Needs your review" (new visit prep, flagged check-ins, unread messages, referrals not booked). Empty, loading and error states are written per screen in code: one sentence of what goes here and the action that fills it.
