import Modal from "react-modal";
import {
  MdClose,
  MdCreate,
  MdDelete,
  MdOutlineArchive,
  MdOutlinePushPin,
  MdOutlineUnarchive,
  MdRestoreFromTrash,
  MdDeleteForever,
} from "react-icons/md";
import { formatDate } from "../../utils/helper";
import {
  formatDateTime,
  isEdited,
  timeAgo,
  trashTimeLeft,
} from "../../utils/time";
import { getNoteColor } from "../../utils/colors";
import ChecklistItems from "../ChecklistItems/ChecklistItems";
import RelatedNotes from "../RelatedNotes/RelatedNotes";

// View of one note, opened by clicking a note card.
const ViewNote = ({
  note,
  now,
  onClose,
  onEdit,
  onDelete,
  onPin,
  onArchive,
  onTagClick,
  onToggleItem,
  onRestore,
  onDeleteForever,
  aiEnabled = false,
  onOpenNote,
}) => (
  <Modal
    isOpen={Boolean(note)}
    onRequestClose={onClose}
    overlayClassName="modal-overlay"
    contentLabel={note?.title || "Note"}
    // Solid background here; the note's colour goes on the <article> inside.
    // Dark-mode note colours are see-through, which is fine on a card but
    // would let the page show through a dialog.
    className="w-[92%] md:w-[60%] lg:w-[40%] max-h-[85vh] bg-white dark:bg-slate-900 rounded-md mx-auto mt-14 overflow-y-auto outline-hidden"
  >
    {note && (
      <article
        className={`p-6 border rounded-md ${getNoteColor(note.color).card}`}
      >
        <header className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-xl font-medium text-slate-950 dark:text-slate-100 break-words">
              {note.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Created{" "}
              <time
                dateTime={note.createdOn}
                title={formatDateTime(note.createdOn)}
              >
                {formatDate(note.createdOn)}
              </time>
              {isEdited(note.createdOn, note.updatedOn) && (
                <>
                  {" · Edited "}
                  <time
                    dateTime={note.updatedOn}
                    title={formatDateTime(note.updatedOn)}
                  >
                    {timeAgo(note.updatedOn, now)}
                  </time>
                </>
              )}
              {note.deletedAt && (
                <>
                  {" · In Trash: "}
                  {trashTimeLeft(note.deletedAt, now).toLowerCase()}
                </>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="touch-target w-9 h-9 shrink-0 rounded-full flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <MdClose
              className="text-xl text-slate-500 dark:text-slate-400"
              aria-hidden="true"
            />
          </button>
        </header>

        {note.type === "checklist" ? (
          // The whole list; ticking is the one change made here.
          <div className="mt-5">
            <ChecklistItems
              items={note.items}
              onToggle={note.deletedAt ? undefined : onToggleItem}
            />
          </div>
        ) : (
          <p className="text-sm text-slate-800 dark:text-slate-200 mt-5 whitespace-pre-wrap break-words">
            {note.content}
          </p>
        )}

        {note.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-5">
            {note.tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => onTagClick(tag)}
                aria-label={`Show notes tagged ${tag}`}
                className="text-xs text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-sm hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                #{tag}
              </button>
            ))}
          </div>
        )}

        {/* Not for notes in Trash: the server doesn't look there. The key
            starts fresh for each note, so an old list never shows. */}
        {aiEnabled && !note.deletedAt && (
          <RelatedNotes
            key={note._id}
            noteId={note._id}
            onOpenNote={onOpenNote}
          />
        )}

        <footer className="flex justify-end gap-2 mt-6 pt-4 border-t">
          {/* A note in Trash can only be restored or deleted for good. */}
          {note.deletedAt ? (
            <>
              <button
                type="button"
                onClick={onRestore}
                className="flex items-center gap-1 text-sm px-3 py-2 rounded-sm border hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <MdRestoreFromTrash
                  className="text-slate-500 dark:text-slate-400"
                  aria-hidden="true"
                />
                Restore
              </button>
              <button
                type="button"
                onClick={onDeleteForever}
                className="flex items-center gap-1 text-sm px-3 py-2 rounded-sm border text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
              >
                <MdDeleteForever aria-hidden="true" />
                Delete forever
              </button>
            </>
          ) : (
            <>
              {/* Archived notes can't be pinned (archiving unpins them). */}
              {!note.isArchived && (
                <button
                  type="button"
                  onClick={onPin}
                  className="flex items-center gap-1 text-sm px-3 py-2 rounded-sm border hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <MdOutlinePushPin
                    className={
                      note.isPinned
                        ? "text-primary"
                        : "text-slate-500 dark:text-slate-400"
                    }
                    aria-hidden="true"
                  />
                  {note.isPinned ? "Unpin" : "Pin"}
                </button>
              )}
              <button
                type="button"
                onClick={onArchive}
                className="flex items-center gap-1 text-sm px-3 py-2 rounded-sm border hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                {note.isArchived ? (
                  <MdOutlineUnarchive
                    className="text-slate-500 dark:text-slate-400"
                    aria-hidden="true"
                  />
                ) : (
                  <MdOutlineArchive
                    className="text-slate-500 dark:text-slate-400"
                    aria-hidden="true"
                  />
                )}
                {note.isArchived ? "Restore" : "Archive"}
              </button>
              <button
                type="button"
                onClick={onEdit}
                className="flex items-center gap-1 text-sm px-3 py-2 rounded-sm border hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <MdCreate
                  className="text-slate-500 dark:text-slate-400"
                  aria-hidden="true"
                />
                Edit
              </button>
              <button
                type="button"
                onClick={onDelete}
                className="flex items-center gap-1 text-sm px-3 py-2 rounded-sm border text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
              >
                <MdDelete aria-hidden="true" />
                Delete
              </button>
            </>
          )}
        </footer>
      </article>
    )}
  </Modal>
);

export default ViewNote;
