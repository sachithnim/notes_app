import { Link } from "react-router-dom";

const NotFound = () => (
  <div className="flex flex-col items-center justify-center h-screen gap-4">
    <title>Page not found · Notes</title>
    <h1 className="text-6xl font-semibold text-primary">404</h1>
    <p className="text-slate-600 dark:text-slate-300">
      This page does not exist.
    </p>
    <Link to="/" className="text-sm font-medium text-primary underline">
      Back to my notes
    </Link>
  </div>
);

export default NotFound;
