// Web version of ./photos.ts: there is no MediaStore in the browser, so the
// slideshow reads a JSON array of image URLs. By default that is
// /photos/index.json, generated from public/photos by `npm run photos:index`.
const PHOTOS_URL = process.env.EXPO_PUBLIC_PHOTOS_URL || "/photos/index.json";

export interface Photo {
  uri: string;
  width: number | null;
  height: number | null;
}

export interface AlbumOption {
  id: string;
  title: string;
  count: number;
}

export const supportsAlbums = false;

export async function requestPhotoPermission(): Promise<boolean> {
  return false;
}

export async function listAlbums(): Promise<AlbumOption[]> {
  return [];
}

export async function getSlideshowPhotos(): Promise<Photo[]> {
  const res = await fetch(PHOTOS_URL);
  if (!res.ok) return [];
  const data: unknown = await res.json();
  const urls = Array.isArray(data) ? data.filter((u): u is string => typeof u === "string") : [];
  return Promise.all(urls.map(measure));
}

// The JSON only has URLs, so the browser loads each image to read its size
// (naturalWidth/Height already follow the EXIF rotation)
function measure(uri: string): Promise<Photo> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => resolve({ uri, width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => resolve({ uri, width: null, height: null });
    img.src = uri;
  });
}
