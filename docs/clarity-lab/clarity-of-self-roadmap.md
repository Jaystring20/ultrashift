# Clarity Lab: "Clarity of Self" Dashboard Roadmap

Source: `Clarity_Lab_Clarity_of_self.pdf` (15 slides, Ultrashift Limited).

This roadmap follows the class slide by slide. Each module becomes one stage of the client dashboard. A client moves through the stages in order, and each stage saves their entries before the next one opens.

Core idea from the deck: *self-understanding is the foundation, not the whole strategy.* The dashboard's job is to turn that understanding into a written snapshot that later stages (Clarity of Situation, Clarity of Strategy) can build on.

## Stage map

| Stage | Slides | Class theme | What the client does | Output saved |
|---|---|---|---|---|
| 0. Welcome | 1–2 | Three kinds of clarity: Self, Situation, Strategy | Reads the framework, confirms they're starting with Self | Acknowledgement |
| 1. Self-discovery frame | 3 | Patterns, drivers, systems | Reads the three purposes; names one pattern they want to watch | Starting pattern note |
| 2. Personality | 4–5 | Biology & temperament, experience, self-concept; models as mirrors | Reflects on the three influences; optionally completes a personality instrument | Influence notes; instrument result (if used) |
| 3. Values | 6–7 | Inner compass | Picks 5 of 12 values, ranks them, names the one they won't compromise, answers 5 reflection prompts | Ranked top 5, non-negotiable, reflections |
| 4. Experience | 8 | Three streams: what happened to me, what I observed, what I was exposed to | Fills three entry boxes | Three lists of entries |
| 5. Gifts | 9 | Natural capacity: comes naturally, people ask me, learn quickly | Answers three prompts | Gifts list |
| 6. Limits | 10 | Name it, classify it, shift it | For each limit: name it, classify it (skill, energy, time, fear, resource, context), choose a shift (learn, delegate, redesign, support, stretch) | Limits table with classification and shift |
| 7. Comparative advantage | 11 | Capacity, context, development | Lists capacity, context and the development that would unlock each | Advantages list |
| 8. Opportunities | 12 | Exposure, resources, open doors | Lists exposure, resources and open doors | Opportunities list |
| 9. Snapshot | 13 | Self-Discovery Snapshot | Reviews the seven boxes built from stages 2–8 (personality, values, experience, gifts, limits, advantages, opportunities) | Snapshot document (reviewable, editable) |
| 10. Application | 14 | Align, compensate, develop, respond | Writes one line for each of the four moves, based on the snapshot | Action plan |
| 11. Reflection | 15 | One insight, one decision, one next step | Writes one insight, one decision and one next step | Closing reflection |

## Due-process rules for the dashboard

Because this is a lab with a cohort, the flow must be fair and traceable:

1. **Sequential unlock.** Stage N+1 opens only after stage N is saved. Clients can revisit any completed stage.
2. **Every entry is timestamped and versioned.** Editing keeps the earlier version, so a client and facilitator can see how their answers changed.
3. **Facilitator release.** Optional per-cohort control: the facilitator can open or hold a stage for the whole group, for example to match the live session.
4. **Snapshot is compiled, not retyped.** Stage 9 pulls from stages 2–8. Clients review and adjust it, but the source entries stay on record.
5. **Client owns their data.** Clients can export their snapshot and action plan. Facilitators see only what the client has shared.
6. **Instruments are optional.** Personality models (Big Five, DISC, MBTI-style) are external tools. The dashboard links to them and stores only the result the client chooses to share.

## Build order

1. **Data model.** Participant, cohort, stage, entry (with version history), snapshot, action plan.
2. **Client flow.** Stage pages 0–11 with save, validation and unlock logic. Routes under `/clarity-lab/dashboard`.
3. **Snapshot view.** Compile stages 2–8 into the seven-box view from slide 13.
4. **Facilitator view.** Cohort list, per-client progress, stage release controls.
5. **Export.** Snapshot and action plan as PDF or print view.

## Open decisions

- **Login:** magic-link email, or cohort access code?
- **Storage:** keep Google Sheets via Apps Script, or move to a proper database (Supabase is available in this environment)? Sheets is fine for registration rows, but it's a weak fit for versioned client entries.
- **Personality instruments:** which one(s), if any, should the dashboard link to?
- **Who sees what:** facilitators see everything, or only what clients share?
