import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import html2canvas from "html2canvas";
import ItemList from "./components/ItemList";
import ChargeList from "./components/ChargeList";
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

function makeCharge(overrides = {}) {
  return {
    id: nextId++,
    name: "",
    amount: "",
    type: "charge",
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
      charges: (decoded.charges || []).map(data => makeCharge(data)),
    };
  }
  return { title: "Sales Draft", items: [makeItem()], charges: [] };
}

export default function App() {
  const initial = getInitialState();
  const [title, setTitle] = useState(initial.title);
  const [items, setItems] = useState(initial.items);
  const [charges, setCharges] = useState(initial.charges);
  const [expandedId, setExpandedId] = useState(null);
  const [toast, setToast] = useState(false);
  const toastTimer = useRef(null);
  const draftRef = useRef(null);

  // Keep URL hash in sync whenever title or items change
  useEffect(() => {
    encodeState(title, items, charges);
  }, [title, items, charges]);

  const itemsTotal = useMemo(() => {
    return items.reduce((sum, item) => {
      return sum + computeRowTotal(Number(item.qty) || 0, Number(item.rate) || 0, item.qtyUnit, item.rateUnit);
    }, 0);
  }, [items]);

  const chargesTotal = useMemo(() => {
    return charges.reduce((sum, c) => sum + (Number(c.amount) || 0), 0);
  }, [charges]);

  const grandTotal = itemsTotal + chargesTotal;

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

  const handleUpdateCharge = useCallback((id, changes) => {
    setCharges(prev =>
      prev.map(c => c.id === id ? { ...c, ...changes } : c)
    );
  }, []);

  const handleRemoveCharge = useCallback((id) => {
    setCharges(prev => prev.filter(c => c.id !== id));
    setExpandedId(prev => prev === id ? null : prev);
  }, []);

  function handleAddRow() {
    const newItem = makeItem();
    setItems(prev => [...prev, newItem]);
    setExpandedId(newItem.id);
  }

  function handleAddCharge() {
    const newCharge = makeCharge();
    setCharges(prev => [...prev, newCharge]);
    setExpandedId(newCharge.id);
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

  async function handleShareImage() {
    if (!draftRef.current) return;
    const el = draftRef.current;

    // Temporarily hide UI-only elements before capture
    el.classList.add("capture-mode");

    try {
      const canvas = await html2canvas(el, {
        backgroundColor: "#f4f6f8",
        scale: 2,
        useCORS: true,
      });

      canvas.toBlob(async (blob) => {
        if (!blob) return;
        const file = new File([blob], `${title || "sales-draft"}.png`, { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title });
        } else {
          // Fallback: download the image
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `${title || "sales-draft"}.png`;
          a.click();
          URL.revokeObjectURL(url);
        }
      }, "image/png");
    } finally {
      el.classList.remove("capture-mode");
    }
  }

  function handleReset() {
    if (!window.confirm("Start a fresh draft? This will clear everything.")) return;
    nextId = 1;
    const fresh = makeItem();
    setTitle("Sales Draft");
    setItems([fresh]);
    setCharges([]);
    setExpandedId(null);
    history.replaceState(null, "", window.location.pathname);
  }

  return (
    <div className="container" ref={draftRef}>
      <div className="draft-header">
        <input
          className="draft-title"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Draft title…"
          spellCheck={false}
        />
        <button className="new-draft-btn no-capture" onClick={handleReset} title="Start a fresh draft">+ New</button>
      </div>

      <ItemList
        items={items}
        expandedId={expandedId}
        onToggle={handleToggle}
        onUpdate={handleUpdate}
        onRemove={handleRemove}
      />

      {/* Items subtotal — shown only when there are also charges */}
      {charges.length > 0 && (
        <div className="subtotal-bar">
          <span>Items Subtotal</span>
          <span>₹{itemsTotal.toFixed(2)}</span>
        </div>
      )}

      <ChargeList
        charges={charges}
        expandedId={expandedId}
        onToggle={handleToggle}
        onUpdate={handleUpdateCharge}
        onRemove={handleRemoveCharge}
      />

      <ActionBar
        onAddRow={handleAddRow}
        onAddCharge={handleAddCharge}
        onAddSet={handleAddSet}
        onShare={handleShare}
        onShareImage={handleShareImage}
      />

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
