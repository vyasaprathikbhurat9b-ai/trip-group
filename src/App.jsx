import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { ensureSession } from "./lib/supabase.js";
import Landing from "./pages/Landing.jsx";
import NewGroup from "./pages/NewGroup.jsx";
import Join from "./pages/Join.jsx";
import Group from "./pages/Group.jsx";
import AddExpense from "./pages/AddExpense.jsx";
import SettleUp from "./pages/SettleUp.jsx";
import Summary from './pages/Summary.jsx'

// Shows "Loading..." or an error until the silent sign-in has finished.
function Gate({ status, message, children }) {
  if (status === "ready") return children;

  return (
    <div
      className="screen"
      style={{ justifyContent: "center", alignItems: "center", padding: 24 }}
    >
      {status === "loading" ? (
        <p className="muted">Loading...</p>
      ) : (
        <p className="error-text" style={{ textAlign: "center" }}>
          {message}
        </p>
      )}
    </div>
  );
}

export default function App() {
  const [status, setStatus] = useState("loading"); // 'loading' | 'ready' | 'error'
  const [message, setMessage] = useState("");

  useEffect(() => {
    ensureSession()
      .then(() => setStatus("ready"))
      .catch((err) => {
        console.error(err);
        setMessage(
          "Couldn't connect. Check your .env file, and that anonymous sign-ins are turned on in Supabase.",
        );
        setStatus("error");
      });
  }, []);

  const gated = (page) => (
    <Gate status={status} message={message}>
      {page}
    </Gate>
  );

  return (
      <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/new" element={gated(<NewGroup />)} />
      <Route path="/join/:code" element={gated(<Join />)} />
      <Route path="/g/:groupId" element={gated(<Group />)} />
      <Route path="/g/:groupId/add" element={gated(<AddExpense />)} />
      <Route path="/g/:groupId/settle" element={gated(<SettleUp />)} />
      <Route path="/g/:groupId/summary" element={gated(<Summary />)} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
