/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Varsayılan font ailesini 'Inter' yapıyoruz
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      // (Opsiyonel) Marka renklerini de buraya ekleyebilirsin
      colors: {
        primary: '#000000', // Siyah tema kullanıyorsun sanırım
        secondary: '#f3f4f6', 
      }
    },
  },
  plugins: [],
}