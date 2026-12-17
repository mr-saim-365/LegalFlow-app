import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// LegalFlow runs on 5177, next to FinanceFlow AI (5176) and the EstateSphere apps (5173 to 5175).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5177 },
})
