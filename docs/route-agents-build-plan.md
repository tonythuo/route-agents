# Route Agents — build plan

**Design:** `route-agents-design.md` (same folder)
**Phase A ship date:** Tue 15 Dec 2026 — Silicon Valley Buildathon
**Phase B:** 26 Dec — GenHacks
**Phase C:** 11 Jan 2027 — Open Agentic Web Challenge (Cognizant)

Daily shape from `holiday-build-plan.md`: 2–3h morning build, one "done" line set the night
before and ticked before stopping. Practice in the afternoon. Never before.

---

## 0. What the real spec changed

I read `github.com/cognizant-ai-labs/agentic-web` before planning. Four assumptions in the
design doc were wrong, and correcting them makes the build much smaller:

| I assumed | Actually |
|---|---|
| Hand-write `.network.json` | Author **HOCON**, then `build_network.mjs` generates `.network.json`, `agent-mcp.json`, `.well-known/`, and `bridge/` |
| Write the browser runtime | **Copy `skills/agentify-website/runtime/` unchanged.** It is not ours to write |
| Tools are functions the model calls | Tools are **site actions** registered on the page, exposed to the model as `website_<name>` |
| A separate `agent-manifest.json` might not exist | It is required: `name`, `front_man`, `hocon`, `actions.agentTools`, `allowed_peers` |

Two more facts that matter:

- **Public agent files need `Access-Control-Allow-Origin: *`.** `serve_site.mjs` sends it
  locally; the production host must too, or no other site's agent can read us.
- **Spec version:** MVP Profile 0.2 or 0.3. Default demo model is hosted Otari with
  `alibaba/qwen3.8-flash`, and €/£ free credits go to the first 100 registrants.

**Consequence:** Phase A is a plain HTML/CSS/JS site — no framework, no build step beyond the
spec's own script. That is the whole reason this is shippable in two weeks.

---

## 1. Phase A — day by day

Each line is the *only* thing that counts as done that day. Set it the night before.

### Week 1

**Mon 30 Nov — Day 1.** Read the MVP spec and `skills/agentify-website/SKILL.md`; clone the
repo; run the Marrow Point pizza example locally with a key.
> Done: the pizza example runs in my browser and I can explain every file in its folder.

**Tue 1 Dec — Day 2.** Copy the pizza site's structure as the base. Strip it to a plain page.
Render the ten routes from `routes.json` — name, corridor, seats, price.
> Done: ten Cape Town routes render from `routes.json` with correct R20–R355 prices.

**Wed 2 Dec — Day 3.** Write `site-actions.js`: register `find_routes` and `get_route`, both
effect `read`, with JSON schemas. Prices computed here, never in the prompt.
> Done: both actions return correct numbers in the console, and the two Hermanus routes come
> back R85 and R130 from the same R260.

**Thu 3 Dec — Day 4.** Write the HOCON network: `request_parser` → `route_matcher` →
`quote_writer`, wired to the two actions. Run `build_network.mjs`.
> Done: `build_network.mjs` writes `.network.json` and `agent-manifest.json` with no errors.

**Fri 4 Dec — Day 5.** Mount the runtime and the ⚙ settings panel. Paste a key. First real
end-to-end conversation.
> Done: typing "Cape Town to Hermanus Saturday morning" on localhost returns R85 from a tool
> call I can see in the trace — not from the model.

### Weekend 5–6 Dec — buffer or rest. Pick one deliberately.

### Week 2

**Mon 7 Dec — Day 6.** The simulate-booking button and the recovery meter.
> Done: two clicks move a route from R85 of R260 recovered to R170, and seats 3 → 1.

**Tue 8 Dec — Day 7.** The failure path. Nothing matches → say so and name what does exist.
> Done: "Cape Town to Gansbaai tomorrow" returns no route, and the agent lists the real
> options instead of inventing one.

**Wed 9 Dec — Day 8.** Deploy to Cloudflare Pages with `_headers` sending
`Access-Control-Allow-Origin: *` on the agent files.
> Done: live HTTPS URL, and fetching `agent-manifest.json` from a different origin works.

**Thu 10 Dec — Day 9.** Run `check_partner.mjs` against the deployed URL. Also check whether
the challenge's own validation script has shipped yet.
> Done: `check_partner.mjs` reports OK against the public URL and prints what partners see.

**Fri 11 Dec — Day 10.** README: architecture diagram, how to run, the conformance checklist
ticked, and the pricing rule stated plainly.
> Done: a stranger can clone, run and verify this from the README alone.

### Weekend 12–13 Dec — video draft, or rest.

**Mon 14 Dec — Day 11.** Record and upload the video. Screenshots. Devpost description.
> Done: unlisted YouTube link, under 2 minutes, site running in a browser, me talking.

**Tue 15 Dec — Day 12.** Submit.
> Done: **submitted to the Silicon Valley Buildathon.**

---

## 2. Phase B — 16 Dec to 26 Dec

Not new features. Polish and submission.

- [ ] Fix what real viewers of the video got confused by
- [ ] Tighten the quote_writer instructions — the demo is only as good as its worst answer
- [ ] Second video cut, different query, so the GenHacks entry is not identical
- [ ] Submit to GenHacks by 26 Dec

Public holidays 16, 25, 26 Dec. Plan those weeks light.

---

## 3. Phase C — 27 Dec to 11 Jan

Adds: Postgres, FastAPI, auth, public signup, MCP. **The agent network and its tool
signatures do not change** — that is the point of freezing them in Phase A.

### Schema

```sql
users     (id, email UNIQUE, password_hash, created_at)
drivers   (id, user_id → users, display_name, note)
routes    (id, driver_id → drivers, origin, destination, departs_at,
           total_cost NUMERIC, seats_available INT CHECK (seats_available >= 1))
bookings  (id, route_id → routes, user_id → users NOT NULL, created_at,
           UNIQUE (route_id, user_id))
```

- `seats_booked` is always `count(bookings)`, never a column.
- `bookings.user_id NOT NULL` **is** the registration requirement.
- Capacity is enforced with a trigger or a serialisable transaction — a plain `CHECK` cannot
  see the count and will let the fourth rider onto a three-seat car under load.

### Endpoints

| Method | Path | Auth | Notes |
|---|---|---|---|
| POST | `/auth/signup` | – | public signup, portfolio evidence |
| POST | `/auth/login` | – | httpOnly session cookie |
| GET | `/routes` | – | public; `CORS: *`; the same shape `find_routes` returns |
| GET | `/routes/{id}` | – | public |
| POST | `/routes` | driver | owner set from session, never from body |
| PATCH | `/routes/{id}` | owner | |
| DELETE | `/routes/{id}` | owner | refused if bookings exist |
| POST | `/routes/{id}/bookings` | rider | **409 when full** |
| DELETE | `/bookings/{id}` | owner | the one way out of a mistake |

`price_per_seat` and `driver_recovery` are computed in one function, used by both the REST
handler and the MCP tool. One implementation, two transports.

### MCP

A thin server exposing the same two functions to non-browser agents:

```
find_routes(origin, destination, departs_from, departs_to)
get_route(route_id)
```

Read-only. It wraps the same query layer as the REST handler — roughly 50 lines, not a second
implementation. Its justification is the pitch: a person's own agent, in Claude Desktop or
Cursor, can ask "any lifts to Hermanus this weekend?" without opening our site.

**If it is not working by 8 Jan, drop it.** The site actions already satisfy conformance; MCP
is the extra, not the requirement.

### Phase C done lines

Phase C gets its own day-by-day once Phase B ships. The shape: DB and read endpoints →
auth and signup → bookings and the 409 → MCP wrapper → tests in CI → rewrite
`site-actions.js` to call the API instead of `routes.json` → re-run `check_partner.mjs` →
resubmit to Cognizant.

**The Phase A site must stay deployed and working the whole time.** Ship Phase C beside it,
swap the front end last.

---

## 4. Verification, every time

```shell
node skills/agentify-website/scripts/serve_site.mjs <site-dir> --port 8083
node skills/agentify-website/scripts/build_network.mjs <net>.hocon --manifest agent-manifest.json --check
node skills/agentify-website/scripts/check_partner.mjs https://<deployed-url>/
```

`build_network.mjs --check` fails on TODO or placeholder text — so it will catch a
half-finished instruction before a judge does.

---

## 5. What would sink this

| Risk | Countermeasure |
|---|---|
| Building the runtime instead of copying it | Copy it. Day 1 documents this |
| The model invents a price | Both actions are the only source of numbers; test with a number the model can't guess, R87-style |
| CORS forgotten on deploy | Day 8 done line is literally a cross-origin fetch |
| Phase C eats Phase A's deployment | Phase C ships beside it, never over it |
| Video deferred to the deadline | Recorded Day 11, two days early |
| Prettifying instead of submitting | Submit 15 Dec regardless of state |

---

## 6. Not in this plan

Driver accounts beyond one, notifications, payments, ratings, messaging, live tracking,
multi-currency, mobile app, real bookings in Phase A, safety verification. All in the design
doc's non-goals. If any of them shows up before 11 Jan, it is scope creep.
