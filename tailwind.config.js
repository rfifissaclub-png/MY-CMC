import defaultTheme from 'tailwindcss/defaultTheme';

/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',
    content: [
        './frontend/src/**/*.{js,ts,jsx,tsx,vue,html}',
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/**/*.blade.php',
        './resources/**/*.js',
        './resources/**/*.vue',
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Figtree', ...defaultTheme.fontFamily.sans],
            },
            colors: {
                primary: '#0b4fd6',
                primaryLight: '#dbeafe',
                'secondary-dark': '#111827',
                'secondary-gray': '#6b7280',
                danger: '#dc2626',
                brandWhite: '#ffffff',
            },
            container: {
                center: true,
                padding: {
                    DEFAULT: '1rem',
                    sm: '1.5rem',
                    lg: '2rem',
                },
            },
            borderRadius: {
                xl: '0.75rem',
            },
            boxShadow: {
                card: '0 4px 14px rgba(2,6,23,0.08)'
            }
        },
    },
    plugins: [],
};
