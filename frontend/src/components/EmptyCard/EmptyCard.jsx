const EmptyCard = ({ icon: Icon, message }) => (
  <div className="flex flex-col items-center justify-center mt-20 px-6">
    <Icon
      className="text-8xl text-slate-300 dark:text-slate-600"
      aria-hidden="true"
    />
    <p className="w-full max-w-md text-sm font-medium text-slate-700 dark:text-slate-300 text-center leading-7 mt-5">
      {message}
    </p>
  </div>
);

export default EmptyCard;
