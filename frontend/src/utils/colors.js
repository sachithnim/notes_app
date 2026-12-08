// How each stored colour name looks. Full class names are written out (not
// built like `bg-${name}-50`) because Tailwind only generates classes it can
// find as complete strings in the source code.
export const NOTE_COLORS = [
  {
    name: "default",
    label: "Default",
    card: "bg-white border-slate-200 dark:bg-slate-900 dark:border-slate-700",
    swatch: "bg-white",
  },
  {
    name: "red",
    label: "Red",
    card: "bg-red-50 border-red-200 dark:bg-red-950/40 dark:border-red-900",
    swatch: "bg-red-200",
  },
  {
    name: "orange",
    label: "Orange",
    card: "bg-orange-50 border-orange-200 dark:bg-orange-950/40 dark:border-orange-900",
    swatch: "bg-orange-200",
  },
  {
    name: "yellow",
    label: "Yellow",
    card: "bg-yellow-50 border-yellow-200 dark:bg-yellow-950/40 dark:border-yellow-900",
    swatch: "bg-yellow-200",
  },
  {
    name: "green",
    label: "Green",
    card: "bg-green-50 border-green-200 dark:bg-green-950/40 dark:border-green-900",
    swatch: "bg-green-200",
  },
  {
    name: "blue",
    label: "Blue",
    card: "bg-blue-50 border-blue-200 dark:bg-blue-950/40 dark:border-blue-900",
    swatch: "bg-blue-200",
  },
  {
    name: "purple",
    label: "Purple",
    card: "bg-purple-50 border-purple-200 dark:bg-purple-950/40 dark:border-purple-900",
    swatch: "bg-purple-200",
  },
  {
    name: "pink",
    label: "Pink",
    card: "bg-pink-50 border-pink-200 dark:bg-pink-950/40 dark:border-pink-900",
    swatch: "bg-pink-200",
  },
];

// Dark mode uses deep, see-through shades of the same colour, so notes keep
// their colour without glowing on a dark background.

// Unknown or missing names (e.g. notes saved before colours existed) look default.
export const getNoteColor = (name) =>
  NOTE_COLORS.find((color) => color.name === name) ?? NOTE_COLORS[0];
