function write(stream, level, message) {
  const timestamp = new Date().toISOString();
  stream(`[${timestamp}] [${level}] ${message}`);
}

export const logger = {
  info: (message) => write(console.log, "INFO", message),
  warn: (message) => write(console.warn, "WARN", message),
  error: (message) => write(console.error, "ERROR", message),
};
