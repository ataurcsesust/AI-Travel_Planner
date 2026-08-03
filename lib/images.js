const UNSPLASH_ACCESS_KEY = process.env.UNSPLASH_ACCESS_KEY;
const UNSPLASH_SEARCH_URL = "https://api.unsplash.com/search/photos";

const FALLBACK_BACKGROUND =
  "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1600&q=80";
const FALLBACK_GALLERY = [
  "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=800&q=80",
];

/**
 * Fetches a background image + a small gallery of images for a destination
 * from Unsplash. Falls back to generic travel stock photos if the API key
 * is missing or the request fails, so plan generation never hard-fails
 * just because of an image provider issue.
 */
export async function fetchDestinationImages(destination) {
  if (!UNSPLASH_ACCESS_KEY) {
    console.warn("UNSPLASH_ACCESS_KEY not set — using fallback images.");
    return { background: FALLBACK_BACKGROUND, gallery: FALLBACK_GALLERY };
  }

  try {
    const url = `${UNSPLASH_SEARCH_URL}?query=${encodeURIComponent(
      destination
    )}&per_page=6&orientation=landscape`;

    const res = await fetch(url, {
      headers: {
        Authorization: `Client-ID ${UNSPLASH_ACCESS_KEY}`,
        "Accept-Version": "v1",
      },
      // Images don't need to be re-fetched on every request; cache briefly.
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      throw new Error(`Unsplash API responded with status ${res.status}`);
    }

    const data = await res.json();
    const results = data.results || [];

    if (results.length === 0) {
      return { background: FALLBACK_BACKGROUND, gallery: FALLBACK_GALLERY };
    }

    const background = results[0]?.urls?.regular || FALLBACK_BACKGROUND;
    const gallery = results
      .slice(1, 5)
      .map((img) => img?.urls?.regular)
      .filter(Boolean);

    return {
      background,
      gallery: gallery.length > 0 ? gallery : FALLBACK_GALLERY,
    };
  } catch (err) {
    console.error("Unsplash fetch failed, using fallback images:", err.message);
    return { background: FALLBACK_BACKGROUND, gallery: FALLBACK_GALLERY };
  }
}
