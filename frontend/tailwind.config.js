/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class', // Enable class-based dark mode
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                cream: {
                    50: '#FDFBF7',
                    100: '#FAF6EE',
                    200: '#F3ECE0',
                    300: '#E6DCCB',
                    400: '#D2C4AE',
                    500: '#B8A78E',
                    600: '#9A886F',
                    700: '#7C6C55',
                    800: '#5E513F',
                    900: '#42382B',
                },
                ocean: {
                    50: '#F0F6FC',
                    100: '#DCEBFA',
                    200: '#B9D7F5',
                    300: '#84B9EE',
                    400: '#4B96E4',
                    500: '#2274CD',
                    600: '#1759A8',
                    700: '#134686',
                    800: '#113A6E',
                    900: '#0D2B52',
                    950: '#071932',
                },
                coral: {
                    50: '#FFF4F1',
                    100: '#FFE6DF',
                    200: '#FFD0C4',
                    300: '#FFAE9B',
                    400: '#FF8166',
                    500: '#F96144',
                    600: '#E54628',
                    700: '#C0341A',
                    800: '#9E2D18',
                    900: '#822919',
                    950: '#471108',
                },
            },
        },
    },
    plugins: [],
}
