import Modal from "../ui/Modal";

export default function AllergyWarningModal({ warning, onProceed, onRemove }) {
  return (
    <Modal open={Boolean(warning)} title="⚠️ Allergy Warning" onClose={onRemove}>
      <p className="text-slate-700">
        This dish may contain <span className="font-black">{warning?.matches?.join(", ")}</span>. Proceed anyway?
      </p>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button className="btn-primary" onClick={onProceed}>
          Proceed
        </button>
        <button className="btn-secondary" onClick={onRemove}>
          Remove Item
        </button>
      </div>
    </Modal>
  );
}
