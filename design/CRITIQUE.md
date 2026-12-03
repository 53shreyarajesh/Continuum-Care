# CareLink critique

Scored by me against the web-designer rubric (no separate critic was run, to
keep the demo build fast and free). Scores are 1 to 5. The public site was
reviewed while it was built; these rounds cover the portals and the final
pass over everything.

## Round 1: first build of both portals

| # | Line | Score | Why |
|---|---|---|---|
| 1 | Concept on the page | 3 | The dotted path lived on the public site only. The portals were well made but anonymous. |
| 2 | Not the category average | 3 | Patient home read like any portal: greeting, then cards. |
| 3 | Not a slop face | 4 | No gradients, no KPI row, one accent. |
| 4 | First screen | 2 | "Good evening, Rosa" took the top. The one action (visit prep) sat in a side card. |
| 5 | Typography | 4 | Fredoka and Atkinson Hyperlegible Next, real scale on the public site. |
| 6 | Colour | 4 | Teal field, navy ink, one accent. Light only, on purpose (DIRECTION.md). |
| 7 | Richness | 2 | Portals were all text and panels. |
| 8 | Structure and rhythm | 3 | Clear sections, but every page started the same way. |
| 9 | Craft | 3 | "Book" buttons squashed, a long tag ran off the phone screen, one 4.47:1 text. |
| 10 | Responsive | 3 | Phone layouts designed, but the calendar and today view were untested. |
| 11 | Everyone's computer | 2 | High Contrast lost the bell, profile and assistant buttons; a long name scrolled sideways at 1280; the public action fell below the fold at 1280 x 610. |
| 12 | Signature | 3 | Strong on the public hero, absent once you log in. |
| 13 | Screenshot test | 3 | The public home, yes. The portals, no. |

### The five changes

1. Patient home opens on the recovery road: "Day 11" set large on the teal field, with a path from leaving hospital to the next visit. The part behind you is solid, the part ahead flows in dots toward the doctor. Same signature as the public hero.
2. Doctor home opens the same way: "10 visits today" with the day as one line, each visit a stop, a live "Now" marker during clinic hours.
3. The doctor's imaging became a dark reading room with zoom and invert, and scan tiles sit on navy.
4. Fixed the craft defects: Book buttons, the long prep tag, the contrast miss, label tap targets, the clipped insurance card on phones.
5. Fixed the matrix: transparent borders so controls keep their shape in High Contrast, the name hides before it can overflow, the public hero puts its action above the fold on short laptop screens, the doctor home gained real actions.

## Round 2: after the changes

| # | Line | Score | Did it land |
|---|---|---|---|
| 1 | Concept on the page | 4 | Yes. The path from you to your doctor is on the public hero, the patient home, the doctor home and the "sent" screen. |
| 2 | Not the category average | 4 | Yes. Neither home looks like a portal dashboard. |
| 3 | Not a slop face | 4 | Unchanged. |
| 4 | First screen | 4 | Yes. Where you are, what is next, and the one action, on phone and desktop. |
| 5 | Typography | 4 | Unchanged. |
| 6 | Colour | 4 | Unchanged. |
| 7 | Richness | 3 | Better: drawn paths and scans. Photos stay on the public site; the portals have no imagery of their own beyond that. |
| 8 | Structure and rhythm | 4 | The hero band gives each home a clear start. |
| 9 | Craft | 4 | Yes. No FAILs in the scan. |
| 10 | Responsive | 4 | Yes. The phone calendar becomes a day list that opens at today. |
| 11 | Everyone's computer | 4 | Yes. Matrix clean for the public site and both portals. Firefox was not installed, so it was not checked. |
| 12 | Signature | 4 | Yes. |
| 13 | Screenshot test | 4 | Both homes now carry the look. |

Stop rule met: no line below 3, 12 of 13 at 4 or above, no scan or matrix FAILs.

## Warnings left on purpose

- "Boxes nested inside boxes" on portal pages: the panels hold lists of rows and tags, not cards in cards. A portal needs panels to group work.
- "Icon + heading + paragraph grid" on Records and the chart: these are rows of a medical record (referrals, medicines, documents), which is the right form.
- "Greeting header" on a message thread: the scan read a message body ("Hi Rosa, thank you for checking") as a page header.

## Not verified

- Firefox (not installed for the matrix), real Windows ClearType, real phones, screen readers.
- The doctor home's "Now" marker was only seen after clinic hours in the screenshots; it was checked in code, not on screen.
