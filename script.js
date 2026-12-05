// script.js — the page's behaviour.
//
// The painting is written. The logic is stubbed: each function below marked
// "yours" is empty on purpose, with a comment saying what it must return.
// Fill those in; the rest already works.

const listEl = document.querySelector("#route-list");
const statusEl = document.querySelector("#route-status");
const emptyEl = document.querySelector("#empty-state");
const errorEl = document.querySelector("#error-state");
const cardTemplate = document.querySelector("#route-card");

/**
 * Load the trips, then show them.
 * yours: fetch routes.json, pass its routes to renderRouteList().
 *        If the fetch fails or the shape is wrong, call showError().
 */
async function loadRoutes() {
}

/**
 * The four facts one card shows.
 * yours: return { price, seatsLeft, departs, total } for this route.
 *   price      total_cost / seats_available, rounded to the nearest R5 (design §6)
 *   seatsLeft  seats_available - seats_booked
 *   departs    departure_time placed on today's date + days_ahead (design §16)
 *   total      total_cost, formatted
 * Anything you return is painted as text, so plain strings are fine.
 */
function cardFields(route) {
}

/**
 * "R85" from 85.
 * yours.
 */
function formatRand(amount) {
}

/**
 * Add one simulated booking to this route, then repaint.
 * yours: Phase A keeps seats_booked in memory only. No booking is made,
 *        and refreshing the page resets it.
 */
function simulateBooking(routeId) {
}

/** Paint one card from the template. Written — it uses cardFields() above. */
function renderRouteCard(route) {
  const node = cardTemplate.content.firstElementChild.cloneNode(true);
  const fields = cardFields(route) || {};
  const put = (name, value) => {
    const el = node.querySelector(`[data-field="${name}"]`);
    if (el) el.textContent = value ?? "";
  };
  put("origin", route.origin);
  put("destination", route.destination);
  put("price", fields.price);
  put("seats-left", fields.seatsLeft);
  put("departs", fields.departs);
  put("total", fields.total);
  node.querySelector('[data-action="simulate"]')
    .addEventListener("click", () => simulateBooking(route.route_id));
  return node;
}

/** Paint the whole list. Written. */
function renderRouteList(routes) {
  listEl.replaceChildren();
  errorEl.hidden = true;
  emptyEl.hidden = routes.length > 0;
  for (const route of routes) {
    listEl.append(renderRouteCard(route));
  }
  statusEl.textContent = `${routes.length} trips shown.`;
}

/** Show the error state instead of a blank page. Written. */
function showError() {
  listEl.replaceChildren();
  emptyEl.hidden = true;
  errorEl.hidden = false;
  statusEl.textContent = "The trips could not be loaded.";
}

loadRoutes();
