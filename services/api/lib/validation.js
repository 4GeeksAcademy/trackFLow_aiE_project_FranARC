/**
 * Contact form validation.
 *
 * Rules mirror the frontend validation in uis/website/validation.js
 * plus server-side sanitisation.
 */

const VALID_ROUTES = ["b2c", "b2b-support", "b2b-sales"];
const VALID_REASONS = ["shipment", "delivery", "other"];
const VALID_COUNTRIES = ["us", "es", "other"];

function required(value, name) {
  if (value === undefined || value === null || String(value).trim() === "") {
    return `El campo "${name}" es obligatorio.`;
  }
  return null;
}

function minLength(value, min, name) {
  if (String(value).trim().length < min) {
    return `"${name}" debe tener al menos ${min} caracteres.`;
  }
  return null;
}

function maxLength(value, max, name) {
  if (String(value).length > max) {
    return `"${name}" no debe exceder ${max} caracteres.`;
  }
  return null;
}

function isValidEmail(value) {
  // Simple but robust check for contact-form emails
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).trim());
}

/**
 * Validate a contact submission payload.
 * Returns { valid: boolean, errors: string[], data: object|null }
 */
function validateContact(payload) {
  const errors = [];
  const data = {};

  // ── Route ────────────────────────────────────────────────────
  const routeErr = required(payload.route, "route");
  if (routeErr) {
    errors.push(routeErr);
  } else if (!VALID_ROUTES.includes(payload.route)) {
    errors.push(`"route" debe ser uno de: ${VALID_ROUTES.join(", ")}.`);
  } else {
    data.route = payload.route;
  }

  // ── Name ─────────────────────────────────────────────────────
  const name = String(payload.name || "").trim();
  errors.push(...apply(name, "name", [
    (v) => required(v, "nombre"),
    (v) => minLength(v, 2, "nombre"),
    (v) => maxLength(v, 100, "nombre"),
  ]));
  if (!errors.some((e) => e.includes("nombre"))) data.name = name;

  // ── Email ────────────────────────────────────────────────────
  const email = String(payload.email || "").trim();
  errors.push(...apply(email, "email", [
    (v) => required(v, "email"),
    (v) => maxLength(v, 254, "email"),
  ]));
  if (email && !isValidEmail(email) && !errors.some((e) => e.includes("email"))) {
    errors.push("El email no tiene un formato válido.");
  }
  if (!errors.some((e) => e.includes("email"))) data.email = email;

  // ── Company (B2B only) ──────────────────────────────────────
  if (data.route && data.route.startsWith("b2b")) {
    const company = String(payload.company || "").trim();
    errors.push(...apply(company, "company", [
      (v) => required(v, "empresa"),
      (v) => maxLength(v, 120, "empresa"),
    ]));
    if (!errors.some((e) => e.includes("empresa"))) data.company = company;
  }

  // ── Country (b2b-sales only) ─────────────────────────────────
  if (data.route === "b2b-sales") {
    const countryErr = required(payload.country, "country");
    if (countryErr) {
      errors.push(countryErr);
    } else if (!VALID_COUNTRIES.includes(payload.country)) {
      errors.push(`"country" debe ser uno de: ${VALID_COUNTRIES.join(", ")}.`);
    } else {
      data.country = payload.country;
    }
  }

  // ── Reason ───────────────────────────────────────────────────
  const reasonErr = required(payload.reason, "reason");
  if (reasonErr) {
    errors.push(reasonErr);
  } else if (!VALID_REASONS.includes(payload.reason)) {
    errors.push(`"reason" debe ser uno de: ${VALID_REASONS.join(", ")}.`);
  } else {
    data.reason = payload.reason;
  }

  // ── Tracking number (conditional) ────────────────────────────
  const trackingRelevant =
    data.route === "b2c" ||
    (data.route === "b2b-support" && data.reason === "shipment") ||
    (data.route === "b2b-support" && data.reason === "delivery");

  if (trackingRelevant) {
    const tracking = String(payload.tracking || "").trim();
    errors.push(...apply(tracking, "tracking", [
      (v) => required(v, "número de seguimiento"),
      (v) => maxLength(v, 100, "número de seguimiento"),
    ]));
    if (!errors.some((e) => e.includes("seguimiento"))) data.tracking = tracking;
  }

  // ── Message ──────────────────────────────────────────────────
  const message = String(payload.message || "").trim();
  errors.push(...apply(message, "message", [
    (v) => required(v, "mensaje"),
    (v) => minLength(v, 10, "mensaje"),
    (v) => maxLength(v, 1500, "mensaje"),
  ]));
  if (!errors.some((e) => e.includes("mensaje"))) data.message = message;

  return {
    valid: errors.length === 0,
    errors,
    data: errors.length === 0 ? data : null,
  };
}

function apply(value, label, validators) {
  const errs = [];
  for (const fn of validators) {
    const e = fn(value);
    if (e) errs.push(e);
  }
  return errs;
}

module.exports = { validateContact };