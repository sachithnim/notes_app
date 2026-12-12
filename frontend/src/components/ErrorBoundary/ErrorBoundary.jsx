import { Component } from "react";
import { isOutdatedAppError } from "../../utils/outdated-app";

// Without this, an error while rendering any component unmounts the whole
// app and leaves a blank page. React only offers this as a class component
// (getDerivedStateFromError has no hook version).
class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // Shows in the browser console with the component stack. A real
    // error-tracking service (e.g. Sentry) would be called here.
    console.error(
      "The app crashed while rendering:",
      error,
      info.componentStack,
    );
  }

  render() {
    if (!this.state.error) return this.props.children;

    // After a deploy, an open tab can't load the old version's page files.
    // That isn't a bug in the page, so say what actually helps.
    const outdated = isOutdatedAppError(this.state.error);

    return (
      <div
        role="alert"
        className="flex flex-col items-center justify-center h-screen gap-4 px-6 text-center"
      >
        <title>
          {outdated ? "New version available" : "Something went wrong"} · Notes
        </title>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
          {outdated
            ? "A new version of Notes is available"
            : "Something went wrong"}
        </h1>
        <p className="text-slate-600 dark:text-slate-300 max-w-md">
          {outdated
            ? "Reload the page to get it."
            : "This page hit an unexpected error. Your notes are safe on the server."}
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            className="btn-primary w-auto px-5"
            onClick={() => window.location.reload()}
          >
            Reload page
          </button>
          {/* A plain link: a full page load starts the app afresh. */}
          <a
            href="/dashboard"
            className="text-sm font-medium text-primary underline self-center"
          >
            Back to my notes
          </a>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
