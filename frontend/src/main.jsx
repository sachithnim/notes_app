import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import Modal from "react-modal";
import App from "./App.jsx";

// Lets react-modal hide the page from screen readers while a dialog is open.
Modal.setAppElement("#root");

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
