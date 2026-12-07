// Utilidades para convertir una tarjeta HTML en imagen descargable o compartible.
export async function captureElement(el) {
  const html2canvas = (await import('html2canvas')).default;
  return html2canvas(el, { scale: 3, backgroundColor: '#ffffff', useCORS: true });
}

export const canvasToBlob = (canvas, type = 'image/jpeg', quality = 0.95) =>
  new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('No se pudo generar la imagen.'))), type, quality));

export function downloadBlob(blob, filename) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

// Comparte la imagen con el menú nativo del teléfono (permite elegir WhatsApp). Devuelve false si no hay soporte.
export async function shareImage(blob, filename, text) {
  const file = new File([blob], filename, { type: blob.type });
  if (!navigator.canShare || !navigator.canShare({ files: [file] })) return false;
  try {
    await navigator.share({ files: [file], text });
    return true;
  } catch (e) {
    if (e && e.name === 'AbortError') return true; // el usuario cerró el menú
    throw e;
  }
}
