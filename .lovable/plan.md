## Plan: Replace "2026 Group Coaching Experience" with "Clarity Lab"

Reposition the featured program as **Clarity Lab with Dotun Oyawoye** — a 4-week group coaching program with personalised workout sessions (NGN 50,000), using the source brief and flier as the content backbone, written with senior UI copy craft (clear, confident, benefit-led).

### 1. Routing & navigation
- Add new route `/clarity-lab` rendering a new `ClarityLab` page (keep `/2026-coaching` temporarily redirecting to `/clarity-lab` so old links don't break).
- Update Header and Footer nav: "2026 Coaching" → "Clarity Lab" (href `/clarity-lab`).
- Update `FeaturedProgramSection` on homepage to feature Clarity Lab (new copy, new flier image, link to `/clarity-lab`, remove the Jan 20 2026 countdown — replace with a "Limited slots available" badge and a short cohort line, since no date is provided yet).

### 2. New page `src/pages/ClarityLab.tsx`
Built from the existing Coaching2026 structure but rewritten end-to-end. Sections:

1. **Hero** — "Clarity Lab with Dotun Oyawoye". Subhead: *Gain Clarity. Build Momentum. Design Your Best Life.* Eyebrow "Ultrashift Limited Presents". Primary CTA "Register Now", secondary "See What You'll Learn". Visual: the uploaded flier.
2. **Promise / intro** — short copy from the brief: helps individuals gain clarity in vision, communication, execution and decision-making; move from confusion to structure through practical frameworks.
3. **Who it's for** — professionals, founders, leaders, and ambitious individuals navigating a season of noise.
4. **What you'll learn** (6 cards from the flier):
   - Vision & Direction Mapping
   - Personal Clarity Audit
   - Decision-Making Frameworks
   - Execution & Productivity Systems
   - Communication & Articulation
   - The C.O.A.R.D.E. Clarity Framework
5. **Program design** — 4-week group coaching + personalised workout sessions; weekly rhythm (live session, framework drop, personal workout, group accountability).
6. **Outcomes** — clarity in vision, sharper decisions, stronger communication, better execution, leadership presence.
7. **Your guide: Dotun Oyawoye (PDot)** — reuse existing About bio framing.
8. **Investment** — single tier card: NGN 50,000. Includes live cohort, personalised workout sessions, frameworks, community. "Limited slots available."
9. **FAQ** — format, time commitment, refund, payment, whether it's for me.
10. **Registration form (#register)** — fields per the brief:
    - Personal: Full Name, Phone, Email, City/Location, Occupation
    - Course Interest: Why you're joining (textarea), Area needing most clarity (checkbox group: Career, Business, Relationships, Purpose & Direction, Productivity, Decision Making, Leadership, Other w/ free text)
    - Expectations: What you hope to achieve (textarea)
    - Payment details displayed alongside: Ultrashift Limited — Adedotun Ayorinde Oyawoye — 6715391751 — Moniepoint MFB
    - Submit posts to the Google Apps Script URL discussed earlier (placeholder constant `CLARITY_LAB_FORM_ENDPOINT` — user to supply); zod validation + toast + reset. If the user hasn't supplied the URL yet, the button will show a friendly "coming soon" toast and the field is wired ready.
11. **Final CTA** — "Ready to gain clarity? Register Now".

### 3. Assets
- Copy the uploaded flier to `src/assets/clarity-lab-flier.jpg` for the homepage feature card and the hero side panel.
- Reuse existing Dotun portrait already in the project for the guide section.

### 4. Cleanup
- Keep `src/pages/Coaching2026.tsx` only as a thin redirect to `/clarity-lab` (so any external links still resolve). Or delete it — preference noted below.
- Remove `2026-coaching-flier.jpg` import once unused.
- Update SEO: page `<title>` "Clarity Lab with Dotun Oyawoye | Ultrashift", meta description from the promise line, single H1, canonical, JSON-LD `Course` schema.

### Technical notes
- New files: `src/pages/ClarityLab.tsx`, `src/assets/clarity-lab-flier.jpg`.
- Edits: `AnimatedRoutes.tsx`, `Header.tsx`, `Footer.tsx`, `FeaturedProgramSection.tsx`, `Coaching2026.tsx` (→ redirect), and small copy refs in `About.tsx`/`TestimonialsSection.tsx` if they mention "2026 coaching" by name.
- Form endpoint constant lives at top of `ClarityLab.tsx`; safe no-op until the Apps Script URL is provided.

### Open questions before I build
1. Delete `/2026-coaching` entirely, or keep it as a redirect to `/clarity-lab`?
2. Is there a cohort start date you want shown (the brief doesn't specify), or just "Next cohort — limited slots"?
3. Do you have the Google Apps Script Web App URL ready to wire into the form now, or should I ship with a placeholder you can fill in later?
