import { MdCheck } from "react-icons/md";
import { NOTE_COLORS } from "../../utils/colors";

// Native radio buttons, visually replaced by swatches: arrow keys move between
// colours and screen readers announce "Yellow, radio button, 4 of 8".
const ColorPicker = ({ value, onChange }) => (
  <fieldset>
    <legend className="input-label">COLOUR</legend>
    <div className="flex flex-wrap gap-2 mt-2">
      {NOTE_COLORS.map((color) => (
        <label key={color.name} title={color.label} className="cursor-pointer">
          <input
            type="radio"
            name="note-color"
            value={color.name}
            checked={value === color.name}
            onChange={() => onChange(color.name)}
            aria-label={color.label}
            className="peer sr-only"
          />
          <span
            className={`w-7 h-7 rounded-full border border-slate-300 dark:border-slate-600 flex items-center justify-center ${color.swatch} peer-checked:ring-2 peer-checked:ring-primary peer-checked:ring-offset-1 peer-focus-visible:outline-2 peer-focus-visible:outline-primary peer-focus-visible:outline-offset-2`}
          >
            {value === color.name && (
              <MdCheck
                className="text-slate-700 dark:text-slate-300"
                aria-hidden="true"
              />
            )}
          </span>
        </label>
      ))}
    </div>
  </fieldset>
);

export default ColorPicker;
