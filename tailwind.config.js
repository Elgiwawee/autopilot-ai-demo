/** @type {import('tailwindcss').Config} */

function withOpacity(variable) {
  return ({ opacityValue }) => {
    if (opacityValue !== undefined) {
      return `rgb(var(${variable}) / ${opacityValue})`;
    }
    return `rgb(var(${variable}))`;
  };
}

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        background: withOpacity("--background-rgb"),
        surface: withOpacity("--surface-rgb"),
        card: withOpacity("--surface-rgb"),
        panel: withOpacity("--surface-rgb"),
        border: withOpacity("--border-rgb"),
        foreground: withOpacity("--foreground-rgb"),
        muted: {
          DEFAULT: withOpacity("--muted-rgb"),
          foreground: withOpacity("--muted-rgb"),
        },
        primary: {
          DEFAULT: withOpacity("--primary-rgb"),
          foreground: "#ffffff",
          soft: withOpacity("--primary-soft-rgb"),
        },
        success: withOpacity("--success-rgb"),
        warning: withOpacity("--warning-rgb"),
        danger: withOpacity("--danger-rgb"),
      },
      boxShadow: {
        card: "0 1px 2px rgba(0,0,0,0.06)",
        cardHover: "0 10px 30px rgba(0,0,0,0.14)",
      },
      borderRadius: {
        "2.5xl": "1.75rem",
      },
    },
  },
  plugins: [],
};
