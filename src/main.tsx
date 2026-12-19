import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <Toaster
        position="bottom-right"
        gutter={10}
        toastOptions={{
          duration: 3200,
          style: {
            borderRadius: "14px",
            background: "#1b1712",
            color: "#f8fafc",
            fontSize: "14px",
            fontWeight: 600,
            padding: "10px 14px",
            boxShadow: "0 18px 40px -24px rgba(15, 23, 42, 0.6)",
          },
          success: { iconTheme: { primary: "#34d399", secondary: "#1b1712" } },
          error: { iconTheme: { primary: "#fb7185", secondary: "#1b1712" } },
        }}
      />
      <App />
    </AuthProvider>
  </StrictMode>,
);
