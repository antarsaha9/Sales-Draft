const PREFIX_V2 = "#v2/";
const PREFIX_V1 = "#v1/"; // legacy read-only support

// Unit abbreviations: piece→p, dozen→d, pair→r
const UNIT_TO_SHORT = { piece: "p", dozen: "d", pair: "r" };
const SHORT_TO_UNIT = { p: "piece", d: "dozen", r: "pair" };

/**
 * Encode title + items into the URL hash.
 * Payload: { t: title, i: [...compact items] }
 */
export function encodeState(title, items) {
    try {
        const payload = {
            t: title,
            i: items.map(({ name, qty, rate, qtyUnit, rateUnit }) => ({
                n: name,
                q: qty,
                r: rate,
                u: UNIT_TO_SHORT[qtyUnit] ?? qtyUnit,
                v: UNIT_TO_SHORT[rateUnit] ?? rateUnit,
            })),
        };
        const hash = PREFIX_V2 + btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
        history.replaceState(null, "", hash);
    } catch {
        // Silently ignore encoding errors
    }
}

function decodeCompactItem({ n, q, r, u, v }) {
    return {
        name: n ?? "",
        qty: q ?? "",
        rate: r ?? "",
        qtyUnit: SHORT_TO_UNIT[u] ?? u ?? "piece",
        rateUnit: SHORT_TO_UNIT[v] ?? v ?? "piece",
    };
}

/**
 * Decode title + items from the URL hash.
 * Returns { title, items } or null if absent/invalid.
 */
export function decodeState() {
    try {
        const hash = window.location.hash;

        // v2 format: { t, i }
        if (hash.startsWith(PREFIX_V2)) {
            const json = decodeURIComponent(escape(atob(hash.slice(PREFIX_V2.length))));
            const { t, i } = JSON.parse(json);
            if (!Array.isArray(i) || i.length === 0) return null;
            return { title: t ?? "Sales Draft", items: i.map(decodeCompactItem) };
        }

        // v1 legacy: flat items array, no title
        if (hash.startsWith(PREFIX_V1)) {
            const json = decodeURIComponent(escape(atob(hash.slice(PREFIX_V1.length))));
            const parsed = JSON.parse(json);
            if (!Array.isArray(parsed) || parsed.length === 0) return null;
            return { title: "Sales Draft", items: parsed.map(decodeCompactItem) };
        }

        return null;
    } catch {
        return null;
    }
}
