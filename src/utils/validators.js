const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email) {
  return EMAIL_REGEX.test(email);
}

export function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}
