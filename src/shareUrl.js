const PREFIX_V3 = "#v3/";
const PREFIX_V2 = "#v2/";
const PREFIX_V1 = "#v1/"; // legacy read-only support

// Unit abbreviations: piece→p, dozen→d, pair→r
const UNIT_TO_SHORT = { piece: "p", dozen: "d", pair: "r" };
const SHORT_TO_UNIT = { p: "piece", d: "dozen", r: "pair" };

/**
 * Encode title + items + charges into the URL hash.
 * Payload: { t: title, i: [...compact items], c: [...compact charges] }
 */
export function encodeState(title, items, charges = []) {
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
            c: charges.map(({ name, amount }) => ({ n: name, a: amount })),
        };
        const hash = PREFIX_V3 + btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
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

function decodeCompactCharge({ n, a }) {
    return { name: n ?? "", amount: a ?? "" };
}

/**
 * Decode title + items + charges from the URL hash.
 * Returns { title, items, charges } or null if absent/invalid.
 */
export function decodeState() {
    try {
        const hash = window.location.hash;

        // v3 format: { t, i, c }
        if (hash.startsWith(PREFIX_V3)) {
            const json = decodeURIComponent(escape(atob(hash.slice(PREFIX_V3.length))));
            const { t, i, c } = JSON.parse(json);
            if (!Array.isArray(i) || i.length === 0) return null;
            return {
                title: t ?? "Sales Draft",
                items: i.map(decodeCompactItem),
                charges: Array.isArray(c) ? c.map(decodeCompactCharge) : [],
            };
        }

        // v2 format: { t, i } — no charges
        if (hash.startsWith(PREFIX_V2)) {
            const json = decodeURIComponent(escape(atob(hash.slice(PREFIX_V2.length))));
            const { t, i } = JSON.parse(json);
            if (!Array.isArray(i) || i.length === 0) return null;
            return { title: t ?? "Sales Draft", items: i.map(decodeCompactItem), charges: [] };
        }

        // v1 legacy: flat items array, no title or charges
        if (hash.startsWith(PREFIX_V1)) {
            const json = decodeURIComponent(escape(atob(hash.slice(PREFIX_V1.length))));
            const parsed = JSON.parse(json);
            if (!Array.isArray(parsed) || parsed.length === 0) return null;
            return { title: "Sales Draft", items: parsed.map(decodeCompactItem), charges: [] };
        }

        return null;
    } catch {
        return null;
    }
}
