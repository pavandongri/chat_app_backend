import bcrypt from "bcrypt";

const SALT_ROUNDS = 10;

export function hashValue(value) {
  return bcrypt.hash(value, SALT_ROUNDS);
}

export function compareValue(value, hash) {
  return bcrypt.compare(value, hash);
}
