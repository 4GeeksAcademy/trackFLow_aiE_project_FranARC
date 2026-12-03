const fs = require("fs");
const path = require("path");
const { log } = require("./logger");

const DATA_DIR = path.join(__dirname, "..", "data");
const FILE_PATH = path.join(DATA_DIR, "submissions.json");

function ensureFile() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(FILE_PATH)) fs.writeFileSync(FILE_PATH, "[]", "utf-8");
}

function read() {
  ensureFile();
  try {
    return JSON.parse(fs.readFileSync(FILE_PATH, "utf-8"));
  } catch {
    return [];
  }
}

function write(data) {
  ensureFile();
  fs.writeFileSync(FILE_PATH, JSON.stringify(data, null, 2), "utf-8");
}

/**
 * Save a contact submission.
 * @param {Object} submission - Validated submission payload.
 * @returns {Object} The saved submission with generated id and timestamps.
 */
function save(submission) {
  const entries = read();
  const entry = {
    id: `TF-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    ...submission,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  entries.push(entry);
  write(entries);
  log.info(`Submission saved: ${entry.id}`);
  return entry;
}

/**
 * List all submissions.
 */
function list() {
  return read();
}

/**
 * Get a single submission by id.
 */
function getById(id) {
  return read().find((e) => e.id === id) || null;
}

module.exports = { save, list, getById };