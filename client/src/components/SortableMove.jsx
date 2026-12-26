import React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Trash2 } from "lucide-react";

export default function SortableMove({ move, index, onRename, onRemove, canRemove }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: move });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.55 : 1 };
  return (
    <div ref={setNodeRef} style={style} className="move-setting-row">
      <button className="icon-button drag-handle" title="Drag to reorder" {...attributes} {...listeners}><GripVertical size={19}/></button>
      <span className="move-number">{String(index + 1).padStart(2, "0")}</span>
      <input className="form-control move-name-input" value={move} maxLength={30}
        onChange={(e) => onRename(move, e.target.value)} aria-label={`Move ${index + 1} name`} />
      <button className="icon-button danger-icon" disabled={!canRemove} title="Remove move" onClick={() => onRemove(move)}><Trash2 size={17}/></button>
    </div>
  );
}
