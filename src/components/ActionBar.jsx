export default function ActionBar({ onAddRow, onAddSet, onShare }) {
    return (
        <div className="actions">
            <button onClick={onAddRow}>+ Item</button>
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
        </div>
    );
}
