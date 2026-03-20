export default function ActionBar({ onAddRow, onAddCharge, onAddSet, onShare, onShareImage }) {
    return (
        <div className="actions no-capture">
            <button onClick={onAddRow}>+ Item</button>
            <button className="charge-btn" onClick={onAddCharge}>+ Charge</button>
            <select
                onChange={e => {
                    onAddSet(e.target.value);
                    e.target.value = "";
                }}
                defaultValue=""
            >
                <option value="" disabled>+ Add Set</option>
                <option value="bumchum">Bumchum Sizes</option>
                <option value="shirt">Shirt Sizes</option>
                <option value="shoe">Shoe Sizes</option>
            </select>
            <button className="share-btn" onClick={onShare}>Share 🔗</button>
            <button className="share-img-btn" onClick={onShareImage}>Share Image 🖼️</button>
        </div>
    );
}
