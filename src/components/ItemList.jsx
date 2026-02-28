import { useRef, createRef } from "react";
import { TransitionGroup, CSSTransition } from "react-transition-group";
import ItemRow from "./ItemRow";

export default function ItemList({ items, expandedId, onToggle, onUpdate, onRemove }) {
    // Keep a stable ref per item id so CSSTransition can use nodeRef (required in React 18)
    const nodeRefs = useRef({});
    items.forEach(item => {
        if (!nodeRefs.current[item.id]) {
            nodeRefs.current[item.id] = createRef();
        }
    });

    return (
        <TransitionGroup id="items">
            {items.map(item => (
                <CSSTransition
                    key={item.id}
                    nodeRef={nodeRefs.current[item.id]}
                    timeout={250}
                    classNames="item"
                >
                    <ItemRow
                        ref={nodeRefs.current[item.id]}
                        item={item}
                        expanded={expandedId === item.id}
                        onToggle={onToggle}
                        onUpdate={onUpdate}
                        onRemove={onRemove}
                    />
                </CSSTransition>
            ))}
        </TransitionGroup>
    );
}
