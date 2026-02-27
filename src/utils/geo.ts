
/**
 * Robust Google Maps coordinate extraction.
 * Handles: full URLs, short links, place URLs, embed URLs, raw coordinates, Plus Codes, and more.
 */

// ─── Direct URL Parsing ──────────────────────────────────────────────────────

export const extractLatLngFromMapsUrl = (url: string): { lat: number; lng: number } | null => {
    const text = url.trim();

    // 0. Raw coordinate input: "23.7, 90.3" or "23.7667159,90.3553069"
    const rawCoordRegex = /^(-?\d+\.?\d*)[,\s]+(-?\d+\.?\d*)$/;
    const rawMatch = text.match(rawCoordRegex);
    if (rawMatch) {
        const lat = parseFloat(rawMatch[1]);
        const lng = parseFloat(rawMatch[2]);
        if (isValidCoord(lat, lng)) return { lat, lng };
    }

    // 1. Standard @lat,lng format (most common in full URLs)
    const atRegex = /@(-?\d+\.?\d+),(-?\d+\.?\d+)/;
    const atMatch = text.match(atRegex);
    if (atMatch) {
        const lat = parseFloat(atMatch[1]);
        const lng = parseFloat(atMatch[2]);
        if (isValidCoord(lat, lng)) return { lat, lng };
    }

    // 2. !3dlat!4dlng format (common in data= parameters)
    const bangRegex = /!3d(-?\d+\.?\d+)!4d(-?\d+\.?\d+)/;
    const bangMatch = text.match(bangRegex);
    if (bangMatch) {
        const lat = parseFloat(bangMatch[1]);
        const lng = parseFloat(bangMatch[2]);
        if (isValidCoord(lat, lng)) return { lat, lng };
    }

    // 3. Query parameter formats: q=lat,lng  query=lat,lng  center=lat,lng  ll=lat,lng  sll=lat,lng
    const paramRegex = /[?&](?:q|query|center|s?ll|destination|origin)=(-?\d+\.?\d+)[,%2C+\s]+(-?\d+\.?\d+)/i;
    const paramMatch = text.match(paramRegex);
    if (paramMatch) {
        const lat = parseFloat(paramMatch[1]);
        const lng = parseFloat(paramMatch[2]);
        if (isValidCoord(lat, lng)) return { lat, lng };
    }

    // 4. /place/lat,lng or /dir/lat,lng format
    const placeRegex = /\/(?:place|dir|search)\/(-?\d+\.?\d+)[,+](-?\d+\.?\d+)/;
    const placeMatch = text.match(placeRegex);
    if (placeMatch) {
        const lat = parseFloat(placeMatch[1]);
        const lng = parseFloat(placeMatch[2]);
        if (isValidCoord(lat, lng)) return { lat, lng };
    }

    // 5. Encoded center in static maps / og:image URLs
    const encodedRegex = /center=(-?\d+\.?\d+)(?:%2C|,)(-?\d+\.?\d+)/i;
    const encodedMatch = text.match(encodedRegex);
    if (encodedMatch) {
        const lat = parseFloat(encodedMatch[1]);
        const lng = parseFloat(encodedMatch[2]);
        if (isValidCoord(lat, lng)) return { lat, lng };
    }

    // 6. Loose fallback: find any two decimal numbers that look like coordinates
    const looseRegex = /(-?\d+\.\d{4,})[,\s]+(-?\d+\.\d{4,})/;
    const looseMatch = text.match(looseRegex);
    if (looseMatch) {
        const lat = parseFloat(looseMatch[1]);
        const lng = parseFloat(looseMatch[2]);
        if (isValidCoord(lat, lng)) return { lat, lng };
    }

    return null;
};

// ─── HTML Content Parsing (for resolved short link pages) ────────────────────

export const extractLatLngFromHtml = (html: string): { lat: number; lng: number } | null => {
    // 1. Look for coordinates in meta tags, og:image, canonical URL, etc.
    //    These often contain center=lat%2Clng or @lat,lng
    const strategies = [
        /center=(-?\d+\.?\d+)(?:%2C|,)(-?\d+\.?\d+)/,          // og:image static map
        /@(-?\d+\.?\d+),(-?\d+\.?\d+)/,                         // canonical URL
        /!3d(-?\d+\.?\d+)!4d(-?\d+\.?\d+)/,                     // data parameters
        /\\"lat\\":(-?\d+\.?\d+),\\"lng\\":(-?\d+\.?\d+)/,      // JSON-embedded
        /\[null,null,(-?\d+\.?\d+),(-?\d+\.?\d+)\]/,            // Array format
        /place\/(-?\d+\.?\d+),(-?\d+\.?\d+)/,                   // place path
        /ll=(-?\d+\.?\d+),(-?\d+\.?\d+)/,                       // ll parameter
    ];

    for (const regex of strategies) {
        const match = html.match(regex);
        if (match) {
            const lat = parseFloat(match[1]);
            const lng = parseFloat(match[2]);
            if (isValidCoord(lat, lng)) return { lat, lng };
        }
    }

    return null;
};

// ─── Short Link Detection ────────────────────────────────────────────────────

export const isShortMapsLink = (url: string): boolean => {
    return /maps\.app\.goo\.gl|goo\.gl\/maps|g\.co\/maps/i.test(url);
};

// ─── Resolve Short Link via Multiple Strategies ──────────────────────────────

export const resolveShortLink = async (shortUrl: string): Promise<{ lat: number; lng: number } | null> => {
    console.log("[geo] Resolving short link:", shortUrl);

    // Strategy 1: Multiple CORS proxies
    const proxies = [
        (url: string) => `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`,
        (url: string) => `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}`,
        (url: string) => `https://corsproxy.io/?${encodeURIComponent(url)}`,
    ];

    for (const makeProxyUrl of proxies) {
        try {
            const proxyUrl = makeProxyUrl(shortUrl);
            console.log("[geo] Trying proxy:", proxyUrl);
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 5000);

            const res = await fetch(proxyUrl, { signal: controller.signal });
            clearTimeout(timeout);

            // Some proxies return JSON with the page content
            const contentType = res.headers.get('content-type') || '';
            let body: string;

            if (contentType.includes('application/json')) {
                const json = await res.json();
                body = json.contents || json.body || JSON.stringify(json);
            } else {
                body = await res.text();
            }

            if (body) {
                // Try to extract coords from the resolved page HTML
                let coords = extractLatLngFromHtml(body);
                if (coords) {
                    console.log("[geo] ✅ Resolved via proxy HTML!", coords);
                    return coords;
                }

                // Also try to find the redirect URL inside the response
                const redirectUrlMatch = body.match(/https?:\/\/(?:www\.)?google\.\w+\/maps[^\s"'<>]*/);
                if (redirectUrlMatch) {
                    coords = extractLatLngFromMapsUrl(redirectUrlMatch[0]);
                    if (coords) {
                        console.log("[geo] ✅ Resolved via redirect URL in proxy response!", coords);
                        return coords;
                    }
                }
            }
        } catch (err) {
            console.warn("[geo] Proxy attempt failed:", err);
        }
    }

    return null;
};

// ─── Geocode by Name (Nominatim) ─────────────────────────────────────────────

export const geocodeByName = async (landmark: string): Promise<{ lat: number; lng: number } | null> => {
    console.log("[geo] Geocoding by name:", landmark);

    const queries = [
        `${landmark}, Dhaka, Bangladesh`,
        `${landmark}, Bangladesh`,
        landmark,
        landmark.replace(/masjid|মসজিদ|mosque/gi, '').trim() + ", Dhaka",
    ].filter(q => q.trim().length > 0);

    for (const query of queries) {
        try {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 5000);

            const res = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`,
                {
                    signal: controller.signal,
                    headers: { 'User-Agent': 'IftarKothay/1.0' }
                }
            );
            clearTimeout(timeout);

            const data = await res.json();
            if (data && data.length > 0) {
                const lat = parseFloat(data[0].lat);
                const lng = parseFloat(data[0].lon);
                if (isValidCoord(lat, lng)) {
                    console.log("[geo] ✅ Resolved via Nominatim!", query, { lat, lng });
                    return { lat, lng };
                }
            }
        } catch (err) {
            console.warn("[geo] Nominatim failed for:", query, err);
        }
    }

    return null;
};

// ─── Master Resolver: tries everything ───────────────────────────────────────

export const resolveCoordinates = async (
    url: string,
    landmark: string
): Promise<{ lat: number; lng: number } | null> => {
    // Step 1: Direct parse (handles full URLs, raw coords, etc.)
    const direct = extractLatLngFromMapsUrl(url);
    if (direct) {
        console.log("[geo] ✅ Direct parse success!", direct);
        return direct;
    }

    // Step 2: If it's a short link, try proxy resolution
    if (isShortMapsLink(url)) {
        const resolved = await resolveShortLink(url);
        if (resolved) return resolved;
    }

    // Step 3: Geocode by landmark name (works for any input)
    if (landmark && landmark.trim().length > 0) {
        const geocoded = await geocodeByName(landmark);
        if (geocoded) return geocoded;
    }

    return null;
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

const isValidCoord = (lat: number, lng: number): boolean => {
    return !isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
};

// ─── Reverse Geocode: coords → address ───────────────────────────────────────

export const reverseGeocode = async (lat: number, lng: number): Promise<string | null> => {
    try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 5000);
        const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
            { signal: controller.signal, headers: { 'User-Agent': 'IftarKothay/1.0' } }
        );
        clearTimeout(timeout);
        const data = await res.json();
        if (data && data.display_name) {
            // Return a shorter version: take first 2-3 parts
            const parts = data.display_name.split(', ');
            return parts.slice(0, 3).join(', ');
        }
    } catch (err) {
        console.warn("[geo] Reverse geocode failed:", err);
    }
    return null;
};
