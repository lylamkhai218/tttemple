export function attachWebGLContextLifecycle(canvas, { onLost = () => {}, onRestored = () => {} } = {}) {
  if (!canvas?.addEventListener || !canvas?.removeEventListener) {
    throw new TypeError('A canvas event target is required');
  }

  const handleLost = event => {
    event.preventDefault();
    onLost();
  };
  const handleRestored = () => onRestored();

  canvas.addEventListener('webglcontextlost', handleLost);
  canvas.addEventListener('webglcontextrestored', handleRestored);

  return () => {
    canvas.removeEventListener('webglcontextlost', handleLost);
    canvas.removeEventListener('webglcontextrestored', handleRestored);
  };
}
