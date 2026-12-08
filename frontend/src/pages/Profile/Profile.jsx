import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MdArrowBack } from "react-icons/md";
import Navbar from "../../components/Navbar/Navbar";
import axiosInstance, { getErrorMessage } from "../../utils/axiosInstance";
import ChangeNameForm from "./ChangeNameForm";
import ChangePasswordForm from "./ChangePasswordForm";
import DeleteAccount from "./DeleteAccount";
import LogoutEverywhere from "./LogoutEverywhere";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loadError, setLoadError] = useState("");

  // Same pattern as Home: `ignore` drops a response that arrives after unmount.
  useEffect(() => {
    let ignore = false;

    axiosInstance
      .get("/get-user")
      .then(({ data }) => {
        if (!ignore) setUser(data.user);
      })
      .catch((err) => {
        // A 401 is handled by the Axios interceptor (logs the user out).
        if (!ignore) setLoadError(getErrorMessage(err));
      });

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <>
      <title>Profile · Notes</title>
      <Navbar userInfo={user} />

      <main className="container max-w-xl mx-auto px-4 py-8">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1 text-sm text-slate-600 dark:text-slate-300 hover:text-primary"
        >
          <MdArrowBack aria-hidden="true" /> Back to notes
        </Link>

        <h1 className="text-2xl font-medium mt-4">Profile</h1>

        {loadError && (
          <p
            role="alert"
            className="text-sm text-red-600 dark:text-red-400 mt-4"
          >
            {loadError}
          </p>
        )}

        {!user && !loadError && (
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-4">
            Loading…
          </p>
        )}

        {user && (
          <>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Signed in as <span className="font-medium">{user.email}</span>
            </p>

            <div className="flex flex-col gap-6 mt-6">
              {/* setUser also updates the name and initials in the navbar. */}
              <ChangeNameForm currentName={user.fullName} onSaved={setUser} />
              <ChangePasswordForm />
              <LogoutEverywhere />
              <DeleteAccount />
            </div>
          </>
        )}
      </main>
    </>
  );
};

export default Profile;
