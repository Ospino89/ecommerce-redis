/** @type {import('tailwindcss').Config} */
export default {
    content: ['./index.html', './src/**/*.{js,jsx}'],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Plus Jakarta Sans', 'sans-serif'],
            },
            colors: {
                brand: {
                    50: '#fff1f1',
                    100: '#ffe1e1',
                    500: '#E24B4A',
                    600: '#cc3b3a',
                    700: '#aa2a2a',
                },
            },
            keyframes: {
                'slide-up': {
                    from: { transform: 'translateY(100%)', opacity: '0' },
                    to: { transform: 'translateY(0)', opacity: '1' },
                },
                'fade-in': {
                    from: { opacity: '0' },
                    to: { opacity: '1' },
                },
            },
            animation: {
                'slide-up': 'slide-up 0.35s cubic-bezier(0.32, 0.72, 0, 1)',
                'fade-in': 'fade-in 0.2s ease',
            },
        },
    },
    plugins: [],
}