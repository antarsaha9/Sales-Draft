import { forwardRef, useRef } from "react";

const ChargeRow = forwardRef(function ChargeRow({ charge, expanded, onToggle, onUpdate, onRemove }, ref) {
    const touchStartX = useRef(0);
    const { id, name, amount } = charge;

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
            ref={ref}
            className="row charge-row"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
        >
            {expanded ? (
                <div key="edit" className="edit panel-in">
                    <div className="top">
                        <input
                            value={name}
                            placeholder="e.g. Packaging, Transport…"
                            onChange={e => onUpdate(id, { name: e.target.value })}
                            autoFocus
                        />
                        <button className="remove" onClick={() => onRemove(id)}>✕</button>
                    </div>
                    <div className="charge-amount-row">
                        <span className="charge-amount-label">Amount (₹)</span>
                        <input
                            type="number"
                            value={amount}
                            placeholder="0"
                            onChange={e => onUpdate(id, { amount: e.target.value })}
                        />
                    </div>
                    <button className="done-btn" onClick={() => onToggle(id)}>Done</button>
                </div>
            ) : (
                <div key="view" className="view panel-in" onClick={() => onToggle(id)}>
                    <span className="summary charge-name">
                        {name || <em>Tap to edit</em>}
                    </span>
                    <span className="amount">₹{(Number(amount) || 0).toFixed(2)}</span>
                </div>
            )}
        </div>
    );
});

export default ChargeRow;
