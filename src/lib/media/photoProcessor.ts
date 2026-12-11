/**
 * Crops any uploaded image to an exact 3:4 portrait aspect ratio (354x472 px @ 300 DPI)
 * and compresses it to a compact JPEG data URL (~40-100 KB) suitable for localStorage,
 * PDF, and Word (.docx) embedding.
 */
export async function processPortraitPhoto(
  file: File,
  zoom: number = 1,
  offsetYPercent: number = 0,
): Promise<string> {
  const imageUrl = URL.createObjectURL(file);
  try {
    const img = await loadImage(imageUrl);
    const targetW = 354;
    const targetH = 472;
    const targetAspect = targetW / targetH; // 0.75 (3:4)

    const srcAspect = img.naturalWidth / img.naturalHeight;
    let cropW = img.naturalWidth;
    let cropH = img.naturalHeight;

    if (srcAspect > targetAspect) {
      cropW = img.naturalHeight * targetAspect;
    } else {
      cropH = img.naturalWidth / targetAspect;
    }

    const safeZoom = Math.max(1, Math.min(3, zoom));
    cropW = cropW / safeZoom;
    cropH = cropH / safeZoom;

    const sx = (img.naturalWidth - cropW) / 2;
    const maxOffsetY = (img.naturalHeight - cropH) / 2;
    const sy = Math.max(
      0,
      Math.min(
        img.naturalHeight - cropH,
        maxOffsetY + (offsetYPercent / 100) * maxOffsetY,
      ),
    );

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas konteksti topilmadi.');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, sx, sy, cropW, cropH, 0, 0, targetW, targetH);

    return canvas.toDataURL('image/jpeg', 0.82);
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Rasmni yuklab bo‘lmadi.'));
    img.src = src;
  });
}
