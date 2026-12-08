import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import Modal from "react-modal";
import App from "./App.jsx";

// Lets react-modal hide the rest of the page from screen readers while a
// dialog is open. Set once here, so dialogs on every page get it.
Modal.setAppElement("#root");

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
