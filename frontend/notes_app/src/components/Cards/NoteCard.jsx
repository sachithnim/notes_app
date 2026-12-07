import { MdOutlinePushPin, MdCreate, MdDelete } from "react-icons/md";
import { formatDate } from "../../utils/helper";

const NoteCard = ({
  title,
  date,
  content,
  tags,
  isPinned,
  onEdit,
  onDelete,
  onPinNote,
}) => {
  return (
    <div className="border rounded-sm p-4 bg-white hover:shadow-xl transition-all ease-in-out">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h6 className="text-sm font-medium truncate">{title}</h6>
          <span className="text-xs text-slate-500">{formatDate(date)}</span>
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
        <div className="text-xs text-slate-500 truncate">
          {tags.map((tag) => `#${tag}`).join(" ")}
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
