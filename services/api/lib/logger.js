const LEVELS = { debug: 0, info: 1, warn: 2, error: 3 };

const currentLevel = LEVELS[process.env.LOG_LEVEL] ?? LEVELS.info;

function format(level, message) {
  const ts = new Date().toISOString();
  return `[${ts}] [${level.toUpperCase()}] ${message}`;
}

const log = {
  debug(message) {
    if (currentLevel <= LEVELS.debug) console.debug(format("debug", message));
  },
  info(message) {
    if (currentLevel <= LEVELS.info) console.log(format("info", message));
  },
  warn(message) {
    if (currentLevel <= LEVELS.warn) console.warn(format("warn", message));
  },
  error(message) {
    if (currentLevel <= LEVELS.error) console.error(format("error", message));
  },
};

module.exports = { log };