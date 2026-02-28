export default function GrandTotal({ total }) {
    return (
        <div className="grand-total">
            Total: ₹ <span id="grandTotal">{total.toFixed(2)}</span>
        </div>
    );
}
