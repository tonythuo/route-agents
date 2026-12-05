# Route Agents

Intercity trips leaving Cape Town, published so people's own browser agents can ask "is anyone already driving this route, and what would my share be?"

## Description

A driver posts a trip with a total fuel cost and the number of seats offered to riders. The agent network answers from the site's real data by calling the site's own functions — it never calculates. Phase A: query and quote only, no bookings.

## Status

Phase A, submitted to three hackathons between 15 Dec 2026 and 11 Jan 2027. Built against the Open Agentic Web MVP spec — link <https://github.com/cognizant-ai-labs/agentic-web>.

## Run Instructions

``` bash
node skills/agentify-website/scripts/serve_site.mjs . --port 8083
```

Then open the address it prints — <http://127.0.0.1:8083/>. Do not add `--host`, and don't open `index.html` from disk, because browsers won't run JavaScript modules from `file://`.

## Build Stack

Plain HTML, CSS and JavaScript modules. The agent network is authored in HOCON and compiled by the spec's `build_network.mjs`. No framework, no build step for the page, no third-party scripts.

## Pricing

- Fuel only, at R27.00/litre and 8 L/100 km = R2.16/km. Deliberately below full running cost.
- Assumes a sedan. A loaded bakkie at 11 L/100 km would declare about R1,460 to Knysna instead of R1,060.
- `price_per_seat = total_cost / seats_available`, rounded to the nearest R5, fixed at posting and never recalculated.
- `seats_available` is seats offered to riders, not seats in the car.

Two trips on the same R260 corridor show why: three seats at R85, two seats at R130. Same cost, different capacity — the price comes from seats *offered*, not seats sold.

## Deployment

`*.network.json`, `agent-mcp.json`, `.well-known/` and `bridge/action-bridge.html` are build output. They're in the repo because GitHub Pages serves the repo as the site.

## What this demo is not

No payment, no real bookings, no accounts. The "simulate a booking" button is an in-browser counter and resets on refresh. Drivers and departures are invented; the roads, distances and fuel price are real.
