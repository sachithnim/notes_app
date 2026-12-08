// One card on the profile page. The heading names the section for screen
// readers too (aria-labelledby), so each card is a landmark you can jump to.
const ProfileSection = ({
  id,
  title,
  description,
  danger = false,
  children,
}) => (
  <section
    aria-labelledby={id}
    className={`border rounded-md bg-white dark:bg-slate-900 p-6 ${
      danger ? "border-red-200 dark:border-red-900" : ""
    }`}
  >
    <h2
      id={id}
      className={`text-lg font-medium ${danger ? "text-red-600 dark:text-red-400" : ""}`}
    >
      {title}
    </h2>
    {description && (
      <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
        {description}
      </p>
    )}
    <div className="mt-4">{children}</div>
  </section>
);

export default ProfileSection;
