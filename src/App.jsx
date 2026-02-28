import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import ItemList from "./components/ItemList";
import ActionBar from "./components/ActionBar";
import GrandTotal from "./components/GrandTotal";
import { itemCatalog, sets, computeRowTotal } from "./catalog";
import { encodeState, decodeState } from "./shareUrl";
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

/** Restore state from URL hash on first mount, assigning fresh ids. */
function getInitialState() {
  const decoded = decodeState();
  if (decoded) {
    return {
      title: decoded.title,
      items: decoded.items.map(data => makeItem(data)),
    };
  }
  return { title: "Sales Draft", items: [makeItem()] };
}

export default function App() {
  const initial = getInitialState();
  const [title, setTitle] = useState(initial.title);
  const [items, setItems] = useState(initial.items);
  const [expandedId, setExpandedId] = useState(null);
  const [toast, setToast] = useState(false);
  const toastTimer = useRef(null);

  // Keep URL hash in sync whenever title or items change
  useEffect(() => {
    encodeState(title, items);
  }, [title, items]);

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

  function handleShare() {
    const url = window.location.href;
    if (navigator.share) {
      navigator.share({ title, url });
    } else {
      navigator.clipboard.writeText(url).then(() => {
        clearTimeout(toastTimer.current);
        setToast(true);
        toastTimer.current = setTimeout(() => setToast(false), 2000);
      });
    }
  }

  function handleReset() {
    if (!window.confirm("Start a fresh draft? This will clear everything.")) return;
    nextId = 1;
    const fresh = makeItem();
    setTitle("Sales Draft");
    setItems([fresh]);
    setExpandedId(null);
    history.replaceState(null, "", window.location.pathname);
  }

  return (
    <div className="container">
      <div className="draft-header">
        <input
          className="draft-title"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Draft title…"
          spellCheck={false}
        />
        <button className="new-draft-btn" onClick={handleReset} title="Start a fresh draft">+ New</button>
      </div>

      <ItemList
        items={items}
        expandedId={expandedId}
        onToggle={handleToggle}
        onUpdate={handleUpdate}
        onRemove={handleRemove}
      />

      <ActionBar onAddRow={handleAddRow} onAddSet={handleAddSet} onShare={handleShare} />

      <GrandTotal total={grandTotal} />

      {toast && <div className="toast">🔗 Link copied!</div>}

      <datalist id="itemList">
        {Object.keys(itemCatalog).map(name => (
          <option key={name} value={name} />
        ))}
      </datalist>
    </div>
  );
}

