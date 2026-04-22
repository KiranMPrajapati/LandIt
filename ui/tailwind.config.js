export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyan: {
          DEFAULT: "hsl(187, 74%, 32%)",
          light: "hsl(187, 74%, 42%)",
          dark: "hsl(187, 74%, 22%)",
        },
        purple: {
          DEFAULT: "hsl(270, 70%, 45%)",
          light: "hsl(270, 70%, 55%)",
          dark: "hsl(270, 70%, 35%)",
        },
        terminal: {
          bg: "#050505",
          panel: "#0a0a0a",
          border: "#1a1a1a",
          text: "#e0e0e0",
          dim: "#808080",
        }
      },
      fontFamily: {
        mono: ["'JetBrains Mono'", "monospace"],
        sans: ["Inter", "sans-serif"],
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'matrix': 'matrix 20s linear infinite',
      },
      keyframes: {
        matrix: {
          '0%': { backgroundPosition: '0% 0%' },
          '100%': { backgroundPosition: '0% 100%' },
        }
      }
    },
  },
  plugins: [],
}
