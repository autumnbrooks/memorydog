/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{tsx,ts,html}",
    "./popup/**/*.{tsx,ts,html}",
    "./contents/**/*.{tsx,ts,html}"
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        cozy: {
          cream: "#FFF8F0",
          sand: "#F5E6D3",
          caramel: "#E8C4A0",
          cocoa: "#8B5E3C",
          bark: "#5C3D2E",
          blush: "#FFB5A7",
          mint: "#B8E0D2",
          lavender: "#D4C1EC",
          sky: "#A8D8EA",
          night: "#2D2438",
          plum: "#4A3F55"
        }
      },
      fontFamily: {
        display: ['"Nunito"', "system-ui", "sans-serif"],
        pixel: ['"Press Start 2P"', "monospace"]
      },
      boxShadow: {
        cozy: "0 4px 24px rgba(92, 61, 46, 0.12)",
        float: "0 8px 32px rgba(92, 61, 46, 0.18)"
      },
      animation: {
        "tail-wag": "tail-wag 0.6s ease-in-out infinite alternate",
        zzz: "zzz 2s ease-in-out infinite"
      },
      keyframes: {
        "tail-wag": {
          "0%": { transform: "rotate(-12deg)" },
          "100%": { transform: "rotate(12deg)" }
        },
        zzz: {
          "0%, 100%": { opacity: 0.3, transform: "translateY(0)" },
          "50%": { opacity: 1, transform: "translateY(-8px)" }
        }
      }
    }
  },
  plugins: []
}
