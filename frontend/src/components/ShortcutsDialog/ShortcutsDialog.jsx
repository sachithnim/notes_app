import Modal from "react-modal";
import { MdClose } from "react-icons/md";
import { SHORTCUTS } from "./shortcuts";

const Key = ({ children }) => (
  <kbd className="min-w-7 inline-flex justify-center px-2 py-0.5 text-xs font-mono border border-slate-300 dark:border-slate-600 border-b-2 rounded-sm bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
    {children}
  </kbd>
);

const ShortcutsDialog = ({ isOpen, onClose }) => (
  <Modal
    isOpen={isOpen}
    onRequestClose={onClose}
    overlayClassName="modal-overlay"
    contentLabel="Keyboard shortcuts"
    className="w-[92%] sm:w-96 bg-white dark:bg-slate-900 rounded-md mx-auto mt-32 p-6 outline-hidden"
  >
    <div className="flex items-center justify-between">
      <h2 className="text-base font-medium">Keyboard shortcuts</h2>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="touch-target w-8 h-8 rounded-full flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-800"
      >
        <MdClose
          className="text-xl text-slate-500 dark:text-slate-400"
          aria-hidden="true"
        />
      </button>
    </div>
    <dl className="mt-4 space-y-3">
      {SHORTCUTS.map((shortcut) => (
        <div
          key={shortcut.action}
          className="flex items-center justify-between gap-4 text-sm"
        >
          <dt className="text-slate-700 dark:text-slate-300">
            {shortcut.action}
          </dt>
          <dd>
            {shortcut.keys.map((key) => (
              <Key key={key}>{key}</Key>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  </Modal>
);

export default ShortcutsDialog;
