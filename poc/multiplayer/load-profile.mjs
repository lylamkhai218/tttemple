function readBoundedInteger(env, name, fallback, min, max) {
  const raw = env[name];
  if (raw === undefined || raw === '') return fallback;
  if (!/^\d+$/.test(raw)) throw new RangeError(`${name} must be an integer from ${min} to ${max}`);
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value < min || value > max) {
    throw new RangeError(`${name} must be an integer from ${min} to ${max}`);
  }
  return value;
}

export function readLocalLoadProfile(env = {}) {
  return {
    clients: readBoundedInteger(env, 'LOAD_CLIENTS', 20, 2, 20),
    rounds: readBoundedInteger(env, 'LOAD_ROUNDS', 5, 1, 50),
  };
}
