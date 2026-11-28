export async function resumeAudioContext(context) {
  if (!context || typeof context.resume !== 'function' || context.state === 'running') return false;
  try {
    await context.resume();
    return context.state === 'running';
  } catch {
    return false;
  }
}
