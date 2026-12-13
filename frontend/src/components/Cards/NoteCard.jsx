import {
  MdOutlinePushPin,
  MdCreate,
  MdDelete,
  MdOutlineArchive,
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

// How many checklist items a card shows; the rest are in the note view.
export const CARD_ITEM_LIMIT = 5;

const NoteCard = ({
  title,
  date,
  updatedDate,
  now,
  content,
  type = "text",
  items = [],
  tags,
  isPinned,
  isArchived = false,
  deletedAt = null,
  color,
  onEdit,
  onDelete,
  onPinNote,
  onArchive,
  onTagClick,
  onOpen,
  onToggleItem,
  onRestore,
  onDeleteForever,
}) => {
  // A note in Trash can only be read, restored or deleted for good.
  const isTrashed = Boolean(deletedAt);

  // The card's own buttons must not also open the note.
  const only = (handler) => (e) => {
    e.stopPropagation();
    handler();
  };

  return (
    // Clicking anywhere on the card opens the note (mouse convenience). Keyboard
    // users get the same through the title, which is a real button.
    // An <article> named by its title: screen readers can list the notes and
    // jump between them, and tests can find "the card for note X".
    <article
      aria-label={title}
      onClick={onOpen}
      className={`border rounded-sm p-4 hover:shadow-xl transition-all ease-in-out cursor-pointer ${getNoteColor(color).card}`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-sm font-medium truncate">
            <button
              type="button"
              onClick={only(onOpen)}
              className="max-w-full truncate text-left hover:underline"
            >
              {title}
            </button>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {isTrashed ? (
              <>
                <time dateTime={deletedAt} title={formatDateTime(deletedAt)}>
                  Deleted {timeAgo(deletedAt, now)}
                </time>
                {` · ${trashTimeLeft(deletedAt, now)}`}
              </>
            ) : (
              <>
                <time dateTime={date} title={formatDateTime(date)}>
                  {formatDate(date)}
                </time>
                {isEdited(date, updatedDate) && (
                  <>
                    {" · "}
                    <time
                      dateTime={updatedDate}
                      title={`Edited ${formatDateTime(updatedDate)}`}
                    >
                      Edited {timeAgo(updatedDate, now)}
                    </time>
                  </>
                )}
              </>
            )}
          </p>
        </div>

        {/* Archived notes are never pinned, so there is no pin button there. */}
        {!isArchived && !isTrashed && (
          <button
            type="button"
            onClick={only(onPinNote)}
            aria-label={isPinned ? "Unpin note" : "Pin note"}
            className="touch-target rounded-sm"
          >
            <MdOutlinePushPin
              className={`icon-btn ${isPinned ? "text-primary" : "text-slate-500 dark:text-slate-400"}`}
            />
          </button>
        )}
      </div>

      {type === "checklist" ? (
        <div className="mt-2">
          <ChecklistItems
            items={items}
            onToggle={isTrashed ? undefined : onToggleItem}
            limit={CARD_ITEM_LIMIT}
            size="xs"
          />
        </div>
      ) : (
        // Up to 3 lines; the full text is in the note view.
        <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 whitespace-pre-line break-words line-clamp-3">
          {content}
        </p>
      )}

      <div className="flex items-center justify-between mt-2 gap-2">
        <div className="flex flex-wrap gap-x-2 text-xs text-slate-500 dark:text-slate-400 min-w-0">
          {tags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={only(() => onTagClick(tag))}
              className="touch-target pointer-coarse:min-w-0 hover:text-primary hover:underline"
              aria-label={`Show notes tagged ${tag}`}
            >
              #{tag}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 pointer-coarse:gap-0 shrink-0">
          {isTrashed ? (
            <>
              <button
                type="button"
                onClick={only(onRestore)}
                aria-label="Restore note"
                className="touch-target rounded-sm"
                title="Restore"
              >
                <MdRestoreFromTrash className="icon-btn hover:text-primary" />
              </button>
              <button
                type="button"
                onClick={only(onDeleteForever)}
                aria-label="Delete forever"
                className="touch-target rounded-sm"
                title="Delete forever"
              >
                <MdDeleteForever className="icon-btn hover:text-red-500" />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={only(onArchive)}
                aria-label={isArchived ? "Restore note" : "Archive note"}
                className="touch-target rounded-sm"
                title={isArchived ? "Restore" : "Archive"}
              >
                {isArchived ? (
                  <MdOutlineUnarchive className="icon-btn hover:text-primary" />
                ) : (
                  <MdOutlineArchive className="icon-btn hover:text-primary" />
                )}
              </button>
              <button
                type="button"
                onClick={only(onEdit)}
                aria-label="Edit note"
                className="touch-target rounded-sm"
              >
                <MdCreate className="icon-btn hover:text-green-600" />
              </button>
              <button
                type="button"
                onClick={only(onDelete)}
                aria-label="Delete note"
                className="touch-target rounded-sm"
              >
                <MdDelete className="icon-btn hover:text-red-500" />
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
};

export default NoteCard;
