import { useRef } from "react";
import { itemCatalog, computeRowTotal } from "../catalog";

export default function ItemRow({ item, expanded, onToggle, onUpdate, onRemove }) {
    const touchStartX = useRef(0);

    const { id, name, qty, rate, qtyUnit, rateUnit } = item;
    const total = computeRowTotal(Number(qty) || 0, Number(rate) || 0, qtyUnit, rateUnit);

    function handleItemChange(e) {
        const newName = e.target.value;
        const catalog = itemCatalog[newName];
        if (catalog) {
            onUpdate(id, { name: newName, rate: catalog.price, qtyUnit: catalog.baseUnit, rateUnit: catalog.baseUnit });
        } else {
            onUpdate(id, { name: newName });
        }
    }

    function handleTouchStart(e) {
        touchStartX.current = e.touches[0].clientX;
    }

    function handleTouchEnd(e) {
        const endX = e.changedTouches[0].clientX;
        if (touchStartX.current - endX > 80) {
            onRemove(id);
        }
    }

    return (
        <div
            className="row"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
        >
            {expanded ? (
                /* EDIT MODE */
                <div className="edit">
                    <div className="top">
                        <input
                            list="itemList"
                            value={name}
                            placeholder="Item"
                            onChange={handleItemChange}
                            autoFocus
                        />
                        <button className="remove" onClick={() => onRemove(id)}>✕</button>
                    </div>

                    <div className="bottom">
                        <div className="mini">
                            <input
                                type="number"
                                value={qty}
                                placeholder="Qty"
                                onChange={e => onUpdate(id, { qty: e.target.value })}
                            />
                            <select value={qtyUnit} onChange={e => onUpdate(id, { qtyUnit: e.target.value })}>
                                <option value="piece">pcs</option>
                                <option value="dozen">dz</option>
                                <option value="pair">pair</option>
                            </select>
                        </div>

                        <div className="mini">
                            <input
                                type="number"
                                value={rate}
                                placeholder="Rate"
                                onChange={e => onUpdate(id, { rate: e.target.value })}
                            />
                            <select value={rateUnit} onChange={e => onUpdate(id, { rateUnit: e.target.value })}>
                                <option value="piece">/pcs</option>
                                <option value="dozen">/dz</option>
                                <option value="pair">/pair</option>
                            </select>
                        </div>

                        <div className="total">{total.toFixed(2)}</div>
                    </div>

                    <button className="done-btn" onClick={() => onToggle(id)}>Done</button>
                </div>
            ) : (
                /* VIEW MODE */
                <div className="view" onClick={() => onToggle(id)}>
                    <span
                        className="summary"
                        dangerouslySetInnerHTML={{
                            __html: name
                                ? `${name} • <span class="qty">${qty || 0} ${qtyUnit}</span> × <span class="rate">₹${rate || 0}/${rateUnit}</span>`
                                : "Tap to edit",
                        }}
                    />
                    <span className="amount">₹{total.toFixed(2)}</span>
                </div>
            )}
        </div>
    );
}
