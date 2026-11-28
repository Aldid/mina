// Large local model files are cached on the device to make later scans faster
// and to avoid re-downloading tens of megabytes on every reload.
// Bump the version when a pinned model file changes.
const CACHE_NAME = 'mina-models-v1';

async function download(url: string): Promise<ArrayBuffer> {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Model unavailable');
  return response.arrayBuffer();
}

export async function fetchModelBytes(url: string): Promise<ArrayBuffer> {
  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(url);
      if (cached) return cached.arrayBuffer();
    } catch { /* A blocked cache read must not disable local analysis. */ }
  }
  const bytes = await download(url);
  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(url, new Response(bytes.slice(0), { headers: { 'Content-Type': 'application/octet-stream' } }));
    } catch { /* A full or blocked cache only means the next run downloads again. */ }
  }
  return bytes;
}
