import { useState } from "react";
import Modal from "react-modal";
import { MdAutoAwesome, MdClose } from "react-icons/md";
import axiosInstance, { getErrorMessage } from "../../utils/axiosInstance";

export const MAX_QUESTION_LENGTH = 500;
// Claude needs a few seconds, more when many notes are new to the AI, so
// this request gets longer than the usual 10-second timeout.
const ASK_TIMEOUT_MS = 60000;

// "Ask my notes": a question goes to the API, which answers from the
// user's notes (see POST /ask-notes) and lists the notes it used.
// The parent mounts it fresh for each opening, so it starts empty.
const AskNotesDialog = ({ isOpen, onClose, onOpenNote }) => {
  const [question, setQuestion] = useState("");
  // idle | asking | answered | failed
  const [status, setStatus] = useState("idle");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const ask = async (event) => {
    event.preventDefault();
    if (!question.trim() || status === "asking") return;
    setStatus("asking");
    setError("");
    try {
      const { data } = await axiosInstance.post(
        "/ask-notes",
        { question: question.trim() },
        { timeout: ASK_TIMEOUT_MS },
      );
      setResult({ answer: data.answer, notes: data.notes });
      setStatus("answered");
    } catch (err) {
      setError(
        getErrorMessage(err, "Couldn't get an answer. Please try again."),
      );
      setStatus("failed");
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onClose}
      overlayClassName="modal-overlay"
      contentLabel="Ask my notes"
      className="w-[92%] md:w-[60%] lg:w-[40%] max-h-[85vh] bg-white dark:bg-slate-900 rounded-md mx-auto mt-14 p-6 overflow-y-auto outline-hidden"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-base font-medium flex items-center gap-2">
          <MdAutoAwesome className="text-primary" aria-hidden="true" />
          Ask my notes
        </h2>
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

      <form onSubmit={ask} className="mt-4">
        <label
          htmlFor="ask-question"
          className="text-xs text-slate-500 dark:text-slate-400"
        >
          Ask a question; the answer comes only from your notes.
        </label>
        <textarea
          id="ask-question"
          aria-label="Question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            // Enter asks; Shift+Enter starts a new line.
            if (e.key === "Enter" && !e.shiftKey) ask(e);
          }}
          maxLength={MAX_QUESTION_LENGTH}
          rows={2}
          placeholder="e.g. What did I decide about the trip budget?"
          className="w-full mt-1 text-sm bg-slate-50 dark:bg-slate-800 p-2 rounded-sm outline-hidden resize-none"
          autoFocus
        />
        <button
          type="submit"
          disabled={!question.trim() || status === "asking"}
          className="btn-primary mt-2 disabled:opacity-50"
        >
          {status === "asking" ? "Thinking…" : "Ask"}
        </button>
      </form>

      {/* aria-live: screen readers read the answer when it arrives. */}
      <div aria-live="polite" className="mt-4">
        {status === "failed" && (
          <p className="text-xs text-red-500" role="alert">
            {error}
          </p>
        )}
        {status === "answered" && (
          <section aria-label="Answer">
            <p className="text-sm text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
              {result.answer}
            </p>
            {result.notes.length > 0 && (
              <>
                <h3 className="text-xs text-slate-500 dark:text-slate-400 mt-4">
                  From these notes
                </h3>
                <ul className="mt-1 flex flex-col gap-1">
                  {result.notes.map((note) => (
                    <li key={note._id}>
                      <button
                        type="button"
                        onClick={() => onOpenNote(note)}
                        className="text-sm text-primary hover:underline text-left"
                      >
                        {note.title}
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        )}
      </div>
    </Modal>
  );
};

export default AskNotesDialog;
