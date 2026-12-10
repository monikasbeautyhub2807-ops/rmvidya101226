import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  appType: 'mpa',
  server: {
    host: '0.0.0.0',
    port: 3000,
    hmr: false,
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        register: resolve(__dirname, 'register.html'),
        login: resolve(__dirname, 'login.html'),
        mcqDashboard: resolve(__dirname, 'mcq-dashboard.html'),
        mcqTest: resolve(__dirname, 'mcq-test.html'),
        typingTest: resolve(__dirname, 'typing-test.html'),
        msOffice: resolve(__dirname, 'ms-office.html'),
        stenographyTest: resolve(__dirname, 'stenography-test.html'),
        results: resolve(__dirname, 'results.html'),
        competitiveExams: resolve(__dirname, 'competitive-exams.html'),
        adminLogin: resolve(__dirname, 'admin-login.html'),
        admin: resolve(__dirname, 'admin.html'),
      },
    },
  },
});
