import React from "react";
import ReactDOM from "react-dom/client";

import { BrowserRouter } from "react-router-dom";

import { Toaster } from "react-hot-toast";

import App from "./App.jsx";

import { AuthProvider } from "./context/AuthContext.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";

import "./styles/variables.css";
import "./styles/global.css";
import "./styles/animations.css";
import "./styles/buttons.css";
import "./styles/scrollbar.css";
import "./styles/skeleton.css";
import "./styles/loading.css";
import "./styles/markdown.css";
import "./styles/heatmap.css";
import "./styles/editor.css";
import "./styles/FileViewer.css";

ReactDOM.createRoot(
  document.getElementById("root")
).render(
  <React.StrictMode>
    <BrowserRouter>

      <AuthProvider>
        <ThemeProvider>
          <App />
        </ThemeProvider>

        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,

            style: {
              background: "#161b22",
              color: "#f0f6fc",
              border:
                "1px solid rgba(255,255,255,0.08)",

              borderRadius: "14px",

              backdropFilter:
                "blur(12px)",
            },
          }}
        />

      </AuthProvider>

    </BrowserRouter>
  </React.StrictMode>
);
