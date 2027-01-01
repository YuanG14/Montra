import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// The landing page at /, the app at /app/, and the page Vercel shows for unknown addresses.
export default defineConfig({ plugins: [react()], build: { rollupOptions: { input: { landing: 'index.html', app: 'app/index.html', notFound: '404.html' } } } });
