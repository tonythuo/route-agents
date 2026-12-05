# Route Agents — design

**Written:** 30 Nov 2026 · **Revised:** 30 Nov 2026 (builder check, Cape Town routes)
**Primary submission:** Open Agentic Web Challenge (Cognizant) — deadline 11 Jan 2027
**Also submitted to:** Silicon Valley Buildathon (15 Dec), GenHacks (26 Dec)

---

## 1. What it is

A public website where a driver's planned trip is published as an **agent network** that
other people's browser agents can query.

A traveller types where they need to go, when, and with what. The site answers whether any
route can take them, and what their share of the trip would cost.

**In one sentence:** *"Is anyone already driving this route, can they take me, and what would
my share be?"*

---

## 2. Why this shape

- The agentic web's premise is that sites publish capabilities **other agents can call**.
  A route is a naturally publishable capability. Most entries in the reference gallery are
  chatbots on a page; this one is a capability other agents can query.
- The problem is real and the audience is nameable — the "Potential Impact" criterion.
- The arithmetic is deterministic, so the LLM cannot invent a price. Numbers come from tools.

---

## 3. Goals

**Phase A (by 15 Dec)** — a conformant, deployed, demoable static site.
**Phase B (by 26 Dec)** — polished submission: video, description, screenshots.
**Phase C (by 11 Jan)** — the same site backed by Postgres, FastAPI, auth, MCP, and **public
signup** (January work — roughly 1–2 days, not December work).

Success is a **submitted entry**, not a finished product. A rough submission on 15 December
beats a good one that never ships.

---

## 4. Non-goals — this build does not include

- Booking *without an account*. **Booking itself is in scope** (Phase C only) and requires a
  registered account. See §11 for where the auth boundary sits.
- Payment. No money moves in any phase.
- Messaging between driver and rider.
- Ratings, reviews, verification, or identity checks.
- Live tracking or location sharing.
- Notifications. It needs a queue and a delivery channel — the most expensive sentence in
  the brief, for the least demo value.
- Recurring or commute rides. Intercity/scheduled only.
- Multi-country, multi-currency, multi-language.
- Mobile app.
- Any server-side execution of the agent network itself.

---

## 5. Anti-goals — what would make this a failure even if it works

- Another tool *for* the agentic web (trust checkers, conformance auditors, directories).
  Nine of the twelve reference sites already are that.
- A chatbot wrapped around a division.
- A marketplace with no database.
- Claiming safety guarantees the design cannot deliver.

---

## 6. The pricing model

**Driver declares:** total trip cost, seats offered to riders, departure time.
**The site shows:** total cost (fixed), price per seat (fixed), seats booked (changes),
and the driver's cost recovery (changes).

```
seats_available  = seats offered to riders        (capacity; driver excluded by definition)
seats_booked     = booking rows (Phase C) or a simulated counter (Phase A)
seats_remaining  = seats_available - seats_booked (derived, never stored)
price_per_seat   = total_cost / seats_available   (fixed at posting; never changes)
driver_recovery  = price_per_seat * seats_booked  (derived)
```

`seats_available` is **capacity: the seats offered to riders**, not the seats in the car.
A four-seat car with a driver offers three. That makes the driver's exclusion from the
divisor a fact of the schema rather than a rule to remember.

`seats_available` must be **≥ 1** — validate at input. The divisor is capacity, not bookings,
so there is no division-by-zero case once that constraint holds.

### Decision: the price is fixed, and the driver carries under-booking risk

**My call:** the price is set at posting and does not move. A rider is quoted a firm number.

With a R600 trip and three rider seats: one rider pays R200 and the driver recovers R200;
three riders pay R200 each and the driver recovers R600. The rider's number never changes.

**The cost:** the driver absorbs the shortfall whenever the car is under-booked. That is the
risk the `total ÷ booked` model transferred to the rider — and every surviving competitor
accepts it, because the alternative is a market that does not clear.

**The benefit:** the cost ceiling is structural, not enforced. The driver declares a cost and
a capacity; the price is arithmetic. Nothing needs capping because nothing can exceed cost
recovery. That is a stronger position than BlaBlaCar's enforced ceiling.

Round `price_per_seat` to the nearest R5 for display and let the driver absorb the
difference. State it in the README.

---

## 7. How `seats_booked` changes

The moving number used to be the rider's share; it is now the driver's recovery. Either way,
something must be able to write `seats_booked` or nothing moves.

- **Phase A — a "simulate a booking" button.** It increments an in-browser counter. Seats
  remaining falls and driver recovery rises. There is no real booking; the button exists so
  the mechanism can be demonstrated and tested. Label it as a simulation on screen.
- **Phase C — real bookings.** A booking row is inserted; `seats_booked` is
  `count(bookings)` for that route, never a stored column.

There is no other writer. Do not build a reservation flow.

---

## 8. The tool contract

**Rule: the agent never calculates.** Every number comes from a tool.

Phase A serves these from a static JSON file. Phase C serves the same signatures over MCP
from Postgres. **The signatures must not change between phases.**

```
find_routes(origin, destination, departure_window)
  departure_window: { from: ISO8601, to: ISO8601 }

  -> [{ route_id, driver_name, origin, destination, departs_at,
        total_cost, seats_available, seats_booked, price_per_seat, driver_recovery }]

get_route(route_id)
  -> { ...the above, plus a short driver note }
```

`routes.json` stores **raw inputs only** — `total_cost` and `seats_available`, plus a simulated
`seats_booked` for Phase A. The tool computes `price_per_seat` as
`total_cost / seats_available` and `driver_recovery` as `price_per_seat * seats_booked`. One
place, one rule, testable client-side.

**Detour is cut.** `find_routes` only knows the rider's origin and destination; anything
else needs route geometry and a stop model. A route either passes through your town or it
doesn't. Detour belongs to a later version, if ever.

---

## 9. The agent network

Three agents, each with one job:

1. **request_parser** — free text → `{ origin, destination, departure_window, constraints }`
2. **route_matcher** — calls `find_routes`; decides which results are genuinely compatible;
   says why when nothing fits
3. **quote_writer** — calls `get_route` for the chosen route; states the firm per-seat price,
   how many seats remain, and what the site cannot verify

Free-text input is what earns the LLM its place. Do not build a form and pretend.

---

## 10. Data model

**Phase A** — one `routes.json`, the ten routes in §16, raw inputs only.

**Phase C** — Postgres:

| Table | Columns |
|---|---|
| `users` | id, email, password_hash, created_at |
| `drivers` | id, user_id, display_name, note |
| `routes` | id, driver_id, origin, destination, departs_at, total_cost, seats_available |
| `bookings` | id, route_id, user_id, created_at |

`bookings.user_id` is `NOT NULL` — **that is where registration is enforced**. A rider must
have an account to book; the seat count is the join of `bookings`.

`seats_booked` is derived. `seats_available` is rider seats and carries a `CHECK
(seats_available >= 1)` constraint. Capacity enforcement (`seats_booked < seats_available`)
is a second database constraint plus one check in the insert path.

---

## 11. Conformance checklist (Stage One is pass/fail)

- [ ] Public HTTPS URL, no login required for the agent
- [ ] A publicly accessible, conforming `.network.json`
- [ ] A `runtime` file that executes the network in the browser
- [ ] A UI to interact with the network
- [ ] BYO LLM key interface
- [ ] No server-side code required to run the agent network
- [ ] Agent network can call tools (site actions; MCP is the Phase C extra)

**Correction from reading the actual spec:** the network is authored in **HOCON** and built to
`.network.json` by `build_network.mjs`; the runtime is **copied unchanged** from
`skills/agentify-website/runtime/`; tools are **site actions** registered on the page. Public
agent files need `Access-Control-Allow-Origin: *`. See the build plan §0.

**If the agent sits behind a login, this fails.** Auth goes on the CRUD admin only.

### Where the auth boundary sits

| Action | Phase A | Phase C |
|---|---|---|
| Query the agent network | anonymous | anonymous |
| Browse routes and prices | anonymous | anonymous |
| Book a seat | does not exist | **requires an account** |
| Publish or edit a route | does not exist | requires an account |

A rider must register before booking — that is the user's call, for portfolio reasons. It is
safe because the agent network, which is what Stage One checks, is never behind the login.

---

## 12. Submission checklist

- [ ] Video under 2 minutes, on YouTube, showing the site running in a browser, you explaining
- [ ] Screenshots
- [ ] Text description
- [ ] Public repo
- [ ] Submitted on Devpost before the deadline

**Eligibility across three hackathons — settled.** All three require work started inside
their window. GenHacks began 1 Nov, Silicon Valley 8 Nov, Cognizant 11 Nov. Work started
30 Nov satisfies all three. Cognizant also permits "significantly updated" existing
projects. No hackathon's rules prohibit submitting elsewhere. Keep one repo, three
framings.

---

## 13. What the research changed

Twelve comparable services, one consistent pattern:

- **No competitor divides the total by occupancy.** All price per seat, fixed at posting.
  **This design now does the same: `total_cost / capacity`, fixed at posting.** That is
  G-rani's model — with one addition: the share is derived from a declared cost, so it cannot
  exceed cost recovery and needs no external ceiling.
- **The price of that choice is the driver's risk** — under-booking is absorbed by the driver,
  not the rider, as it is for every surviving competitor.
- **Revenue never comes out of the driver's share** — fees are added on top for the rider,
  or charged as access, or paid by a third party.
- **Every survivor has a price ceiling.** The cap is the legal device separating carpooling
  from an unlicensed taxi.
- **Commuting is dead; intercity survives.**
- **Trust is the product.** Didi Hitch was suspended after two murders. This design has no
  answer for that — say so rather than papering over it.

**Deferred to Phase C: a plausibility check on the declared total cost.** The seat price is
now structurally capped, so the remaining risk is a driver declaring an inflated *cost*. A
distance-based band would catch it, but it needs country-specific fuel-price and consumption
constants, which cannot go in Phase A's frozen tool signature.

---

## 14. Open questions

**Settled:**

1. **Geography and audience — Cape Town.** Real routes, real distances, real fuel price. §16.
2. **Real or invented routes — real corridors, invented trips.** The road, the distance and
   the fuel cost are real; the specific departures and drivers are fictional demo data.
3. **Phase C admin scope — public signup**, for portfolio reasons. Riders must register
   before booking. Seed nothing; the signup flow is itself the portfolio evidence.

**Still open:**

4. **Does the demo need a second site actually calling ours?** *My guess: no. Two browser
   tabs — one publishing a route, one acting as the traveller's agent — demonstrate the
   model without building anything twice.*

---

## 15. Calls I made — check these

| Call | Why |
|---|---|
| Price fixed at posting, derived from capacity | Removes the early-booker penalty; makes the cost ceiling structural rather than enforced |
| Agent calls tools, never computes | Keeps numbers testable; keeps the MCP surface stable across phases |
| Detour cut from the contract | Needs route geometry and a stop model; a route passes through your town or it doesn't |
| `seats_available` = rider seats, remaining derived | Makes the driver's exclusion a schema fact; one stored number can't drift |
| Raw inputs in `routes.json`, price computed in the tool | One place for the arithmetic and the rounding rule |
| Cost plausibility check deferred to Phase C | Needs country-specific fuel constants; would freeze the signature |
| Simulation button in Phase A | Driver recovery is the demo; without a writer, `seats_booked` never moves |
| No notifications | Needs a queue and delivery channel for near-zero demo value |
| Auth on CRUD only, never on the agent | A login wall fails Stage One |
| Registration required to book, not to query | The agent stays public; the write path is protected |
| Fuel-only cost basis | Sharing fuel is carpooling; recovering full running cost looks like a fare |
| Departure dates relative to today at load | Hardcoded ISO dates look broken by the time a judge opens it |
| Intercity, not commute | Every commute player is dead or subsidised |

---

## 16. Demo data — the ten routes

Distances are real road distances. Costs are fuel only, at **R27.00/litre** (the coastal 95
unleaded price from 2 December 2026) and **8 L/100 km**, which is **R2.16/km**, rounded to
the nearest R10. Per-seat prices are R5-rounded per §6.

| # | Route | km | Corridor | Departs | Seats | Total | Per seat |
|---|---|---|---|---|---|---|---|
| 1 | Cape Town → Muizenberg | 28 | M3/M4, False Bay | 08:00 | 3 | R60 | R20 |
| 2 | Cape Town → Stellenbosch | 50 | N1 → R304 | 07:30 | 3 | R110 | R35 |
| 3 | Cape Town → Worcester | 110 | N1, Huguenot Tunnel | 06:00 | 3 | R240 | R80 |
| 4 | Cape Town → Hermanus | 120 | N2 → R43 | 07:00 | 3 | R260 | **R85** |
| 5 | Cape Town → Hermanus | 120 | N2 → R43 | 14:30 | **2** | R260 | **R130** |
| 6 | Cape Town → Langebaan | 130 | R27, West Coast | 09:00 | 3 | R280 | R95 |
| 7 | Cape Town → Swellendam | 220 | N2 | 06:30 | 4 | R480 | R120 |
| 8 | Cape Town → Knysna | 490 | N2, Garden Route | 05:30 | 3 | R1060 | R355 |
| 9 | Hermanus → Cape Town | 120 | R43 → N2 | 16:00 | 3 | R260 | R85 |
| 10 | Knysna → Cape Town | 490 | N2 | 08:00 | 3 | R1060 | R355 |

**Rows 4 and 5 are the demo's centrepiece.** Same corridor, same trip cost, different
capacity — R85 against R130. That proves the price is set by seats *offered*, not seats
filled, without anyone having to explain it.

**Rows 9 and 10 are returns.** A dataset with only outbound legs looks fabricated.

**Departure dates are computed at load** as today + N days, with N fixed per route so the
relative spacing stays sensible. Times of day are hardcoded. Never write an absolute date
into this file.

### Fuel-only is a deliberate choice, not a shortcut

| Basis | Rate | Cape Town → Knysna |
|---|---|---|
| Fuel only (this design) | R2.16/km | R1,060 |
| SARS simplified rate, 2026 | R4.95/km | R2,430 |
| AA running cost, 2026 | R4.62–R6.42/km | R2,260–R3,150 |

Declaring fuel only keeps the share **below the cost-recovery ceiling by construction**,
which is the device that separates carpooling from an unlicensed fare. Say this in the video:
the number is under what the car actually costs, on purpose.

A loaded bakkie at 11 L/100 km would declare about R1,460 to Knysna. The demo assumes a
sedan; the README should say so.
