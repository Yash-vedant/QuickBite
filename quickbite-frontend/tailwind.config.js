/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}"
  ],

  theme: {
    extend: {
      colors: {
        quickbite: {
          50: "#F4F7F5",
          100: "#E5ECE8",
          200: "#C8D8D0",
          300: "#A6C1B5",
          400: "#7FA695",
          500: "#527D6A",
          600: "#3F6454",
          700: "#304E41",
          800: "#243B32",
          900: "#172821"
        },

        accent: {
          50: "#FFF8EC",
          100: "#FDECCB",
          200: "#F9D79A",
          300: "#F3BE63",
          400: "#E9A33C",
          500: "#D98724",
          600: "#B86B1B",
          700: "#925119"
        }
      },

      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "sans-serif"
        ]
      },

      boxShadow: {
        soft: "0 10px 30px rgba(23, 40, 33, 0.08)",
        card: "0 8px 24px rgba(23, 40, 33, 0.10)"
      },

      borderRadius: {
        "4xl": "2rem"
      }
    }
  },

  plugins: []
};