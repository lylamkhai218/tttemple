export const FIRST_PERSON_STRIKE_MS = 900;

export function getStrikeSwing(now, endsAt, reducedMotion = false) {
  if (reducedMotion || !Number.isFinite(now) || !Number.isFinite(endsAt)) return 0;
  const progress = 1 - (endsAt - now) / FIRST_PERSON_STRIKE_MS;
  if (progress < 0 || progress >= 1) return 0;
  return Math.sin(progress * Math.PI);
}

export function getFirstPersonMalletPose(swing) {
  const strength = Number.isFinite(swing) ? Math.min(1, Math.max(0, swing)) : 0;
  return {
    x: 0.45 + strength * 0.08,
    y: -0.45 - strength * 0.2,
    rotationZ: -0.48 + strength * 1.65,
  };
}
