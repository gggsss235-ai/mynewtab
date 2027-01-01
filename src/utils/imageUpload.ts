/**
 * Reads an image file and downscales it gently so multiple custom per-page
 * wallpapers fit comfortably inside browser localStorage.
 */
export function readImageAsDataUrl(
  file: File,
  maxDimension = 1600,
  quality = 0.82,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('تعذر قراءة ملف الصورة.'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('ملف الصورة فارغ.'));
        return;
      }

      // Skip canvas re-encoding for tiny images or SVGs
      if (file.type === 'image/svg+xml' || file.size < 160_000) {
        resolve(result);
        return;
      }

      const img = new Image();
      img.onerror = () => resolve(result);
      img.onload = () => {
        const largest = Math.max(img.width, img.height);
        if (largest <= maxDimension && file.size < 650_000) {
          resolve(result);
          return;
        }
        const scale = Math.min(1, maxDimension / largest);
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        try {
          const compressed = canvas.toDataURL('image/webp', quality);
          resolve(compressed.startsWith('data:image/webp') ? compressed : canvas.toDataURL('image/jpeg', quality));
        } catch {
          resolve(result);
        }
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}
