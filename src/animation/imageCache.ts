const cache = new Map<string, HTMLImageElement>();

export async function preloadImages(urls: string[]): Promise<void> {
  const toLoad = urls.filter((u) => !cache.has(u));
  await Promise.allSettled(
    toLoad.map(
      (url) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.onload = () => {
            cache.set(url, img);
            resolve();
          };
          img.onerror = () => resolve(); // silently skip failures
          img.src = url;
        })
    )
  );
}

export function getCachedImage(url: string): HTMLImageElement | undefined {
  return cache.get(url);
}

export function isCached(url: string): boolean {
  return cache.has(url);
}
