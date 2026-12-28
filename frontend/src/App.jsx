// src/App.jsx

import React from "react";
import ProjectRoutes from "./routes/AppRoutes";
import { Toaster } from "react-hot-toast";
import "./styles/global.css";

function App() {
  return (
    <div className="app-shell">
      <Toaster 
        position="top-right" 
        toastOptions={{
          style: {
            background: 'var(--bg-secondary)',
            color: 'var(--text-primary)',
            border: '1px solid #30363d',
            borderRadius: '6px',
            fontSize: '14px',
          },
          success: {
            iconTheme: {
              primary: 'var(--success)',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: 'var(--danger)',
              secondary: '#fff',
            },
          },
        }} 
      />
      <ProjectRoutes />
    </div>
  );
}

export default App;
