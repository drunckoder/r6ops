/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx,vue}",
    ],
    theme: {
        extend: {
            colors: {
                // Default in-game team colors (Attackers: Blue #2E667D, Defenders: Red #A53A3C)
                attack: {
                    100: "#E4F0F5",
                    200: "#C1DFE9",
                    300: "#8CC0D5",
                    400: "#5A9EB9",
                    500: "#3D819E",
                    600: "#2E667D",
                    700: "#224D5E",
                },
                defense: {
                    100: "#FAE5E5",
                    200: "#F4C6C6",
                    300: "#E89294",
                    400: "#D85E61",
                    500: "#BF4447",
                    600: "#A53A3C",
                    700: "#95171A",
                },
            },
        },
    },
    plugins: [],
}

