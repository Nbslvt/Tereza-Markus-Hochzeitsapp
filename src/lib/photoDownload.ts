import JSZip from 'jszip';
import type { WeddingPhoto } from '../types/wedding';

function sanitizeSegment(input: string, fallback: string): string {
  const cleaned = input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return cleaned || fallback;
}

function extensionFromMime(mime: string, url: string): string {
  const normalized = mime.toLowerCase();
  if (normalized.includes('png')) return 'png';
  if (normalized.includes('webp')) return 'webp';
  if (normalized.includes('gif')) return 'gif';
  if (url.toLowerCase().includes('.png')) return 'png';
  if (url.toLowerCase().includes('.webp')) return 'webp';
  return 'jpg';
}

function dataUrlToBlob(dataUrl: string): Blob | null {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return null;
  const header = dataUrl.slice(0, commaIdx);
  const base64 = dataUrl.slice(commaIdx + 1);
  const mimeMatch = header.match(/data:([^;]+)/i);
  const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

export interface DownloadPhotosResult {
  downloaded: number;
  failed: number;
}

export async function downloadAllWeddingPhotosZip(
  photos: WeddingPhoto[],
  onProgress?: (done: number, total: number) => void,
): Promise<DownloadPhotosResult> {
  const zip = new JSZip();
  let downloaded = 0;
  let failed = 0;

  for (let i = 0; i < photos.length; i += 1) {
    const photo = photos[i];
    try {
      let blob: Blob | null = null;
      if (photo.imageUrl.startsWith('data:')) {
        blob = dataUrlToBlob(photo.imageUrl);
      } else {
        const res = await fetch(photo.imageUrl);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        blob = await res.blob();
      }
      if (!blob || blob.size === 0) {
        throw new Error('Empty image data');
      }

      const ext = extensionFromMime(blob.type, photo.imageUrl);
      const idx = String(i + 1).padStart(3, '0');
      const uploader = sanitizeSegment(photo.uploaderName || 'gast', 'gast');
      const category = sanitizeSegment(photo.category || 'foto', 'foto');
      zip.file(`${idx}_${uploader}_${category}.${ext}`, blob);
      downloaded += 1;
    } catch (err) {
      console.error('Could not include photo in ZIP:', photo.id, err);
      failed += 1;
    }
    onProgress?.(i + 1, photos.length);
  }

  if (downloaded === 0) {
    return { downloaded: 0, failed };
  }

  const zipBlob = await zip.generateAsync({ type: 'blob', compression: 'STORE' });
  const dateStamp = new Date().toISOString().slice(0, 10);
  const url = URL.createObjectURL(zipBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `tereza-markus-hochzeitsfotos-${dateStamp}.zip`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);

  return { downloaded, failed };
}
