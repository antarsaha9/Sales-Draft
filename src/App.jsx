import { useState, useMemo, useCallback } from "react";
import ItemList from "./components/ItemList";
import ActionBar from "./components/ActionBar";
import GrandTotal from "./components/GrandTotal";
import { itemCatalog, sets, computeRowTotal } from "./catalog";
import "./index.css";

let nextId = 1;

function makeItem(overrides = {}) {
  return {
    id: nextId++,
    name: "",
    qty: "",
    rate: "",
    qtyUnit: "piece",
    rateUnit: "piece",
    ...overrides,
  };
}

export default function App() {
  const [items, setItems] = useState([makeItem()]);
  const [expandedId, setExpandedId] = useState(1); // first item opens in edit mode

  const grandTotal = useMemo(() => {
    return items.reduce((sum, item) => {
      return sum + computeRowTotal(Number(item.qty) || 0, Number(item.rate) || 0, item.qtyUnit, item.rateUnit);
    }, 0);
  }, [items]);

  const handleUpdate = useCallback((id, changes) => {
    setItems(prev =>
      prev.map(item => item.id === id ? { ...item, ...changes } : item)
    );
  }, []);

  const handleRemove = useCallback((id) => {
    setItems(prev => prev.filter(item => item.id !== id));
    setExpandedId(prev => prev === id ? null : prev);
  }, []);

  const handleToggle = useCallback((id) => {
    setExpandedId(prev => prev === id ? null : id);
  }, []);

  function handleAddRow() {
    const newItem = makeItem();
    setItems(prev => [...prev, newItem]);
    setExpandedId(newItem.id);
  }

  function handleAddSet(setKey) {
    if (!sets[setKey]) return;
    const newItems = sets[setKey].map(name => {
      const catalog = itemCatalog[name] || { price: "", baseUnit: "piece" };
      return makeItem({ name, qty: 1, rate: catalog.price, qtyUnit: catalog.baseUnit, rateUnit: catalog.baseUnit });
    });
    setItems(prev => [...prev, ...newItems]);
  }

  return (
    <div className="container">
      <h2>Sales Draft</h2>

      <ItemList
        items={items}
        expandedId={expandedId}
        onToggle={handleToggle}
        onUpdate={handleUpdate}
        onRemove={handleRemove}
      />

      <ActionBar onAddRow={handleAddRow} onAddSet={handleAddSet} />

      <GrandTotal total={grandTotal} />

      <datalist id="itemList">
        {Object.keys(itemCatalog).map(name => (
          <option key={name} value={name} />
        ))}
      </datalist>
    </div>
  );
}
