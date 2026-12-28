import React, { useState, useRef, useEffect } from "react";

const CustomDropdown = ({ options, value, onChange, placeholder = "Select an option" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <div
      ref={dropdownRef}
      style={{
        position: "relative",
        width: "100%",
        fontFamily: "inherit",
        fontSize: "14px",
      }}
    >
      <div
        onClick={() => setIsOpen(!isOpen)}
        style={{
          padding: "10px 14px",
          borderRadius: "var(--radius-md, 6px)",
          border: `1px solid ${isOpen ? "rgba(59, 130, 246, 0.5)" : "var(--border-color, #30363d)"}`,
          background: "rgba(255, 255, 255, 0.03)",
          color: "var(--text-primary, #c9d1d9)",
          cursor: "pointer",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          boxShadow: isOpen ? "0 0 0 3px rgba(59, 130, 246, 0.15)" : "none",
          transition: "all 0.2s ease",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          {selectedOption ? (
            <>
              {selectedOption.icon && <span style={{ display: "flex", alignItems: "center" }}>{selectedOption.icon}</span>}
              <span>{selectedOption.label}</span>
            </>
          ) : (
            <span style={{ color: "var(--text-muted, #8b949e)" }}>{placeholder}</span>
          )}
        </div>
        <svg
          width="12"
          height="12"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{
            transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 0.2s ease",
          }}
        >
          <path
            d="M4.22 6.22a.75.75 0 011.06 0L8 8.94l2.72-2.72a.75.75 0 111.06 1.06l-3.25 3.25a.75.75 0 01-1.06 0L4.22 7.28a.75.75 0 010-1.06z"
            fill="currentColor"
          />
        </svg>
      </div>

      {isOpen && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 6px)",
            left: 0,
            width: "100%",
            background: "linear-gradient(135deg, rgba(15,23,42,0.95), rgba(2,6,23,0.9))",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
            border: "1px solid var(--border-color, #30363d)",
            borderRadius: "var(--radius-md, 6px)",
            boxShadow: "0 8px 32px rgba(0, 0, 0, 0.4)",
            zIndex: 100,
            overflow: "hidden",
            animation: "fadeDown 0.15s ease forwards",
          }}
        >
          <style>
            {`
              @keyframes fadeDown {
                from { opacity: 0; transform: translateY(-4px); }
                to { opacity: 1; transform: translateY(0); }
              }
            `}
          </style>
          {options.map((opt) => (
            <div
              key={opt.value}
              onClick={() => {
                onChange(opt.value);
                setIsOpen(false);
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(59, 130, 246, 0.15)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "transparent";
              }}
              style={{
                padding: "8px 14px",
                cursor: "pointer",
                color: "var(--text-primary, #c9d1d9)",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                transition: "background 0.1s ease",
                borderLeft: opt.value === value ? "3px solid #3b82f6" : "3px solid transparent",
              }}
            >
              {opt.icon && <span style={{ display: "flex", alignItems: "center" }}>{opt.icon}</span>}
              <span>{opt.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CustomDropdown;
