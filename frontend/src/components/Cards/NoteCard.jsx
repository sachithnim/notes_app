import { MdOutlinePushPin, MdCreate, MdDelete } from "react-icons/md";
import { formatDate } from "../../utils/helper";
import { formatDateTime, isEdited, timeAgo } from "../../utils/time";

const NoteCard = ({
  title,
  date,
  updatedDate,
  now,
  content,
  tags,
  isPinned,
  onEdit,
  onDelete,
  onPinNote,
  onTagClick,
}) => {
  return (
    <div className="border rounded-sm p-4 bg-white hover:shadow-xl transition-all ease-in-out">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h6 className="text-sm font-medium truncate">{title}</h6>
          <p className="text-xs text-slate-500">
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
          </p>
        </div>

        <button
          onClick={onPinNote}
          aria-label={isPinned ? "Unpin note" : "Pin note"}
        >
          <MdOutlinePushPin
            className={`icon-btn ${isPinned ? "text-primary" : "text-slate-300"}`}
          />
        </button>
      </div>

      <p className="text-xs text-slate-600 mt-2 whitespace-pre-line">
        {content?.length > 60 ? `${content.slice(0, 60)}…` : content}
      </p>

      <div className="flex items-center justify-between mt-2 gap-2">
        <div className="flex flex-wrap gap-x-2 text-xs text-slate-500 min-w-0">
          {tags.map((tag) => (
            <button
              key={tag}
              onClick={() => onTagClick(tag)}
              className="hover:text-primary hover:underline"
              aria-label={`Show notes tagged ${tag}`}
            >
              #{tag}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button onClick={onEdit} aria-label="Edit note">
            <MdCreate className="icon-btn hover:text-green-600" />
          </button>
          <button onClick={onDelete} aria-label="Delete note">
            <MdDelete className="icon-btn hover:text-red-500" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default NoteCard;
