/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Plus Jakarta Sans", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Outfit", "Plus Jakarta Sans", "ui-sans-serif", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
      colors: {
        cream: "#FAF9F6",
      },
      maxWidth: {
        content: "56rem",
      },
      backgroundImage: {
        "paper-grid":
          "radial-gradient(circle, #e4e4e7 1px, transparent 1px)",
      },
      backgroundSize: {
        "paper-grid": "32px 32px",
      },
      boxShadow: {
        "premium-xs": "0 1px 3px #18181b0a, 0 1px 2px -1px #18181b05",
        "premium-sm": "0 4px 12px -2px #18181b0d, 0 2px 6px -1px #18181b05",
        "premium-md": "0 12px 28px -6px #18181b12, 0 4px 12px -2px #18181b08",
        "premium-lg": "0 20px 42px -10px #18181b17, 0 8px 18px -4px #18181b0a",
        "premium-xl": "0 28px 60px -12px #18181b1f, 0 12px 24px -6px #18181b0d",
        "card-dark": "0 20px 40px -15px #0006, 0 0 0 1px #ffffff14",
      },
    },
  },
  plugins: [],
};
