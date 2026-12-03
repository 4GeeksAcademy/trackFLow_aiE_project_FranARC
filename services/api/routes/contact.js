const { Router } = require("express");
const { validateContact } = require("../lib/validation");
const storage = require("../lib/storage");
const { log } = require("../lib/logger");

const router = Router();

/**
 * POST /api/contact
 *
 * Receives a contact form submission, validates it on the server,
 * and stores it persistently.
 *
 * Body (JSON):
 *   route, name, email, company?, country?, reason, tracking?, message
 *
 * Success: 201 { success: true, id, ...data }
 * Validation error: 422 { success: false, errors: string[] }
 */
router.post("/", (req, res) => {
  const payload = req.body;
  log.debug(`POST /api/contact — route=${payload?.route}`);

  const { valid, errors, data } = validateContact(payload);

  if (!valid) {
    log.warn(`Validation failed: ${errors.join("; ")}`);
    return res.status(422).json({ success: false, errors });
  }

  const saved = storage.save(data);
  log.info(`Contact submission stored: ${saved.id}`);

  res.status(201).json({
    success: true,
    id: saved.id,
    message: "Solicitud recibida correctamente. Nos pondremos en contacto pronto.",
  });
});

/**
 * GET /api/contact
 *
 * List all submissions (admin use only — no auth in this demo).
 */
router.get("/", (_req, res) => {
  const all = storage.list();
  res.json({ success: true, count: all.length, data: all });
});

/**
 * GET /api/contact/:id
 *
 * Get a single submission by id.
 */
router.get("/:id", (req, res) => {
  const entry = storage.getById(req.params.id);
  if (!entry) {
    return res.status(404).json({ success: false, error: "Submission not found" });
  }
  res.json({ success: true, data: entry });
});

module.exports = router;