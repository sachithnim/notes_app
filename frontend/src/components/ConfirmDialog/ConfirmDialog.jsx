import Modal from "react-modal";
import { MdDeleteOutline } from "react-icons/md";

const ConfirmDialog = ({
  isOpen,
  title,
  message,
  confirmLabel = "Delete",
  isBusy = false,
  onConfirm,
  onCancel,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onCancel}
      overlayClassName="modal-overlay"
      contentLabel={title}
      className="w-[92%] sm:w-96 bg-white dark:bg-slate-900 rounded-md mx-auto mt-32 p-6 outline-hidden"
    >
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 shrink-0 flex items-center justify-center rounded-full bg-red-50 dark:bg-red-950/40">
          <MdDeleteOutline className="text-xl text-red-500" />
        </div>
        <div>
          <h3 className="text-base font-medium text-slate-900 dark:text-slate-100">
            {title}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            {message}
          </p>
        </div>
      </div>

      <div className="flex justify-end gap-3 mt-6">
        <button
          className="text-sm px-4 py-2 rounded-sm border text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
          onClick={onCancel}
          autoFocus
        >
          Cancel
        </button>
        <button
          className="text-sm px-4 py-2 rounded-sm bg-red-600 text-white hover:bg-red-700 disabled:opacity-60"
          onClick={onConfirm}
          disabled={isBusy}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
};

export default ConfirmDialog;
