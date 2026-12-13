import { useEffect, useState } from "react";
import axiosInstance from "../../utils/axiosInstance";

// Up to 3 notes similar in meaning to this one (GET /related-notes).
// Shows nothing while loading, when there are none, or if the AI fails:
// it's a bonus under the note, never something in the way of reading it.
// The parent gives it key={noteId}, so each note starts fresh.
const RelatedNotes = ({ noteId, onOpenNote }) => {
  const [notes, setNotes] = useState([]);

  useEffect(() => {
    let ignore = false;
    axiosInstance
      .get(`/related-notes/${noteId}`)
      .then(({ data }) => {
        if (!ignore) setNotes(data.notes);
      })
      .catch(() => {}); // quietly show nothing
    return () => {
      ignore = true;
    };
  }, [noteId]);

  if (notes.length === 0) return null;

  return (
    <section aria-label="Related notes" className="mt-5">
      <h3 className="text-xs text-slate-500 dark:text-slate-400">
        Related notes
      </h3>
      <ul className="mt-1 flex flex-col gap-1">
        {notes.map((note) => (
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
    </section>
  );
};

export default RelatedNotes;
