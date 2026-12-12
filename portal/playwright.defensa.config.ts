import { defineConfig } from '@playwright/test';
// Solo para el recorrido de pago de Defensa al Propietario contra un servidor ya arrancado (ver la cabecera de la prueba).
export default defineConfig({
  testDir: 'tests/e2e',
  testMatch: /defensa-pago/,
  workers: 1,
  retries: 0,
  timeout: 120_000,
  reporter: [['list']],
  projects: [
    { name: 'escritorio', use: { viewport: { width: 1366, height: 900 } } },
    { name: 'movil', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:3100',
    launchOptions: process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : undefined,
    locale: 'es-ES',
    timezoneId: 'Europe/Madrid',
  },
});
