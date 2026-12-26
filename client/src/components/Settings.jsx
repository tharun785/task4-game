import React, { useMemo, useState } from "react";
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, arrayMove } from "@dnd-kit/sortable";
import { ArrowLeft, Plus, RotateCcw, Save, Shuffle } from "lucide-react";
import SortableMove from "./SortableMove";

const NAME_POOL = ["Osiris", "Phoenix", "Borg", "Thunder", "Comet", "Nova", "Hydra", "Ember", "Vortex", "Titan", "Mystic", "Blaze", "Orion", "Echo", "Frost", "Zephyr", "Astra", "Raven", "Cobra", "Quartz"];
const ICONS = ["✦", "🔥", "⚡", "☄️", "🌊", "🛡️", "❄️", "🌪️"];

function randomName(existing) {
  const available = NAME_POOL.filter((name) => !existing.some((m) => m.toLowerCase() === name.toLowerCase()));
  if (available.length) return available[Math.floor(Math.random() * available.length)];
  let name;
  do { name = `Nova ${Math.floor(100 + Math.random() * 900)}`; } while (existing.includes(name));
  return name;
}

export default function Settings({ moves, onSave, onBack }) {
  const [draft, setDraft] = useState([...moves]);
  const [error, setError] = useState("");
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const canAdd = draft.length < 101;
  const valid = draft.length >= 3 && draft.length % 2 === 1 && draft.every((m) => m.trim()) &&
    new Set(draft.map((m) => m.trim().toLowerCase())).size === draft.length;

  function rename(oldName, newName) {
    setDraft((list) => list.map((m) => m === oldName ? newName : m));
    setError("");
  }
  function remove(name) {
    if (draft.length <= 3) return setError("A game must have at least 3 moves.");
    setDraft((list) => list.filter((m) => m !== name));
    setError("");
  }
  function add() {
    if (!canAdd) return;
    if (draft.length % 2 === 1) return setError("Add moves in pairs so the total remains odd.");
    setDraft((list) => [...list, randomName(list)]);
    setError("");
  }
  function addPair() {
    if (draft.length + 2 > 101) return;
    setDraft((list) => {
      const first = randomName(list);
      return [...list, first, randomName([...list, first])];
    });
    setError("");
  }
  function handleDrag(event) {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setDraft((items) => arrayMove(items, items.indexOf(active.id), items.indexOf(over.id)));
    }
  }
  function save() {
    const cleaned = draft.map((m) => m.trim());
    if (cleaned.length < 3 || cleaned.length % 2 === 0) return setError("The total number of moves must be odd and at least 3.");
    if (cleaned.some((m) => !m || m.length > 30)) return setError("Each move needs a name of 1–30 characters.");
    if (new Set(cleaned.map((m) => m.toLowerCase())).size !== cleaned.length) return setError("Move names must be unique.");
    onSave(cleaned);
  }

  return <main className="page-shell">
    <div className="topbar"><button className="back-button" onClick={onBack}><ArrowLeft size={17}/> Back to game</button><span className="eyebrow">GAME CONFIGURATION</span></div>
    <section className="settings-wrap">
      <div className="section-kicker">MAKE IT YOURS</div>
      <h1 className="page-title">Game <span>settings</span></h1>
      <p className="muted-copy">Customize your arena. Move order defines the rules — drag to rearrange.</p>
      <div className="settings-card">
        <div className="settings-card-head"><div><h2>Your moves</h2><p>{draft.length} moves · {draft.length >= 3 && draft.length % 2 === 1 ? "Valid configuration" : "Odd number required"}</p></div><span className="count-pill">{draft.length} / 101</span></div>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDrag}>
          <SortableContext items={draft} strategy={verticalListSortingStrategy}>
            <div className="move-list">{draft.map((move, i) => <SortableMove key={move} move={move} index={i} onRename={rename} onRemove={remove} canRemove={draft.length > 3}/>)}</div>
          </SortableContext>
        </DndContext>
        <div className="add-actions">
          <button className="btn-outline-game" onClick={addPair} disabled={!canAdd || draft.length + 2 > 101}><Plus size={17}/> Add 2 moves</button>
          <span className="tiny-note">Moves must be added in pairs to keep the total odd.</span>
        </div>
        {error && <div className="alert alert-danger py-2 mt-3 mb-0">{error}</div>}
      </div>
      <div className="rule-info"><div className="rule-icon"><Shuffle size={20}/></div><div><strong>How the rules work</strong><p>Each move beats the next half of the moves in the circular order. Reordering changes the matchups. Every move beats and loses to an equal number of moves.</p></div></div>
      <div className="settings-footer"><button className="btn-ghost" onClick={() => setDraft([...moves])}><RotateCcw size={16}/> Reset changes</button><button className="btn-primary-game" onClick={save} disabled={!valid}><Save size={17}/> Save configuration</button></div>
    </section>
  </main>;
}
