import ItemRow from "./ItemRow";

export default function ItemList({ items, expandedId, onToggle, onUpdate, onRemove }) {
    return (
        <div id="items">
            {items.map(item => (
                <ItemRow
                    key={item.id}
                    item={item}
                    expanded={expandedId === item.id}
                    onToggle={onToggle}
                    onUpdate={onUpdate}
                    onRemove={onRemove}
                />
            ))}
        </div>
    );
}
