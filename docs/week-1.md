# Week 1 — Mon 30 Nov → Sun 6 Dec 2026

**Goal of the week:** by Sunday night you have a page, two tools, a network, and one real
conversation happening locally. Not deployed yet — that is Day 8.

**The week fails if:** you spend it setting up tooling, or you finish Friday without ever
having seen the agent answer a question.

---

## 1. The week at a glance

Build block is 2–3 hours, hard stop at the timer. Practice is 45–60 minutes, timed, in the
afternoon — never before the build. Times below are placeholders; shift them to your own
schedule but keep the order.

| Day | Build block | Done line — tick before you stop | Afternoon |
|---|---|---|---|
| **Mon 30 Nov** *(tonight)* | Read the MVP spec (sections 2.1–2.2, 3.3, 4, 5 only — skim the rest), read `skills/agentify-website/SKILL.md`, clone the repo, run the Marrow Point pizza example locally with a key | *The pizza example runs in my browser and I can name every file in its folder* | none — the day is gone |
| **Tue 1 Dec** | Copy the pizza site's structure as the base, strip it back, hand-write `routes.json` from design §16, render the ten routes | *Ten Cape Town routes render with correct R20–R355 prices* | HackTheBox, 45 min |
| **Wed 2 Dec** | Write `site-actions.js`: `find_routes` and `get_route`, both effect `read`, with JSON schemas. Price computed here | *Both actions return correct numbers in the console — and the two Hermanus routes return R85 and R130 from the same R260* | Codeforces, 60 min |
| **Thu 3 Dec** | Write the HOCON network: `request_parser` → `route_matcher` → `quote_writer`, wired to the two actions. Run `build_network.mjs` | *`build_network.mjs` writes `.network.json` and `agent-manifest.json` with no errors* | HackTheBox, 45 min |
| **Fri 4 Dec** | Mount the runtime and the ⚙ settings panel, paste a key, have a real conversation | ***"Cape Town to Hermanus Saturday morning" returns R85 from a tool call I can see in the trace*** | none — this is the week's milestone |
| **Sat 5 Dec** | Buffer, or the simulate-booking button if Friday landed clean | *Either a rest day, or simulate moves R85 → R170 recovered* | – |
| **Sun 6 Dec** | Week review, 30 min. Nothing else | *Next week's five done lines are written down* | – |

**Tuesday also copies `route-agents-AGENTS.md` into the repo root as `AGENTS.md`.** The tutor
instructions only apply from inside the repo.

---

## 2. The three deadlines that actually bite

| When | What | Why it bites |
|---|---|---|
| **Tonight, before bed** | Pizza example running locally | If it isn't running tonight, Tuesday becomes tonight and the week is already behind |
| **Wed 2 Dec** | `find_routes` returns provably correct numbers | Every later day assumes the arithmetic is right. A wrong price discovered on Day 9 costs the submission |
| **Fri 4 Dec** | One real answer from a real tool call | **This is the go/no-go for 15 December** |

### Friday is the gate

If Friday's done line is ticked, the rest is mechanical and 15 December is safe.

If it isn't, do not extend the week. Instead:

1. Saturday becomes a second attempt at Friday — nothing else.
2. If it still fails, Sunday's review answers one question: *is the blocker the network, the
   tool wiring, or the model?* Name it before Monday.
3. Monday 7 Dec you decide between **descoping** (drop to one agent and two actions — the
   conformance bar doesn't require three) and **moving the submission to 26 December**.

Descoping is almost always right. A conformant one-agent site on 15 December beats a
three-agent site on 18 December, which is worth nothing.

---

## 3. Time-sensitive things that expire quietly

Do these in whatever slot is left — they are minutes, not hours.

- [ ] **Claim the Mozilla Otari credits.** First 100 registrants only, and they will be gone.
      Register on Devpost first, then redeem on the Otari billing page.
- [ ] **Register for Silicon Valley Buildathon** (15 Dec) and **GenHacks** (26 Dec) on Devpost.
      You cannot submit to a hackathon you never joined.
- [ ] **Check Silicon Valley's rules** on whether the project must be *built* inside its window
      or merely *started*. I flagged this as unchecked. If it's strict, the 15 Dec entry is
      Phase A and that claim must be accurate.
- [ ] **Weekly internship scan, 15 minutes.** Friday or Sunday. Banks, telcos, insurers,
      agencies, product companies. Apply to anything open, immediately.

---

## 4. What this week is not

Four specific traps, because your history says these are the ones that eat the week:

| Temptation | What it costs |
|---|---|
| Installing or switching editor, theme, keybindings, shell, or notes tool | The whole week. **Node 26 is already installed — there is no setup task this week at all** |
| Reading the entire MVP spec cover to cover before writing anything | A day. Sections 2.1–2.2, 3.3, 4, 5 are enough to start |
| Building your own runtime because "it's not that hard" | Three days, and it fails conformance anyway. Copy theirs unchanged |
| Redesigning the pricing model or the route list again | Already settled in design §6 and §16. Moving either now restarts the plan |

If a genuine blocker appears, write it in one line and move to the next task. Do not solve
it by changing the plan.

---

## 5. Sunday review — five questions, 30 minutes

Answer in writing, in this file, under Sunday's done line.

1. Which done lines did I tick, and which did I skip?
2. Could I explain every line I wrote on Tuesday and Wednesday without notes? *(If not, the
   AI wrote it, not you.)*
3. Did practice happen after the build, every day it was scheduled?
4. What is the single thing most likely to stop Friday's milestone from repeating next week?
5. What are next week's five done lines?

---

## 6. Standing rule for the week

The morning is ambiguous and aversive; the afternoon is clear and gives an instant correctness
signal. That's why the reward comes second. **If you find yourself doing "just one quick box"
before the build, the day is gone.**
