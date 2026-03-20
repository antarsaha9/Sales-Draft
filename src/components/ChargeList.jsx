import { useRef, createRef } from "react";
import { TransitionGroup, CSSTransition } from "react-transition-group";
import ChargeRow from "./ChargeRow";

export default function ChargeList({ charges, expandedId, onToggle, onUpdate, onRemove }) {
    const nodeRefs = useRef({});
    charges.forEach(c => {
        if (!nodeRefs.current[c.id]) {
            nodeRefs.current[c.id] = createRef();
        }
    });

    if (charges.length === 0) return null;

    return (
        <div className="charge-section">
            <div className="charge-section-label">Additional Charges</div>
            <TransitionGroup>
                {charges.map(c => (
                    <CSSTransition
                        key={c.id}
                        nodeRef={nodeRefs.current[c.id]}
                        timeout={250}
                        classNames="item"
                    >
                        <ChargeRow
                            ref={nodeRefs.current[c.id]}
                            charge={c}
                            expanded={expandedId === c.id}
                            onToggle={onToggle}
                            onUpdate={onUpdate}
                            onRemove={onRemove}
                        />
                    </CSSTransition>
                ))}
            </TransitionGroup>
        </div>
    );
}
