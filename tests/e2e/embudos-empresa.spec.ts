import { expect, test, type Page } from '@playwright/test';

// Embudos de empresa: preguntas → resultado orientativo → datos mínimos → /api/consulta (la recepción de producción, con su registro de prueba).
const registro = async (page: Page) => (await page.request.get('/__mock-forms/registro')).json();
const esperarTiempoMinimo = (page: Page) => page.waitForTimeout(3100);

test.beforeEach(async ({ page }) => {
  await page.request.post('/__mock-forms/reset');
});

test('sin respuestas suficientes no hay resultado', async ({ page }) => {
  await page.goto('/transparencia-retributiva-empresas/');
  await page.locator('#embudo').getByRole('button', { name: 'Ver el resultado' }).click();
  await expect(page.locator('#embudo').getByRole('alert')).toContainText('Responde al menos a la mitad');
});

test('laboral (Bélgica): la consulta llega al área laboral como empresa', async ({ page }) => {
  await page.goto('/desplazar-trabajadores-belgica-limosa/');
  const embudo = page.locator('#embudo');
  await embudo.getByRole('radio', { name: 'Obra o trabajos de construcción' }).check();
  await embudo.getByRole('radio', { name: 'Entre 4 y 10' }).check();
  await embudo.getByRole('radio', { name: 'Hasta 12 meses' }).check();
  await embudo.getByRole('button', { name: 'Ver el resultado' }).click();
  await embudo.getByRole('button', { name: 'Revisar mi caso' }).click();
  await embudo.getByLabel('Nombre y empresa').fill('Persona de prueba');
  await embudo.getByRole('radio', { name: 'Llamada' }).check();
  await embudo.getByLabel(/^Teléfono/).fill('600 000 000');
  await embudo.getByLabel(/política de privacidad/).check();
  await esperarTiempoMinimo(page);
  await embudo.getByRole('button', { name: 'Enviar' }).click();
  await expect(page.getByRole('heading', { name: 'Hemos recibido tu consulta' })).toBeVisible();
  expect((await registro(page))[0]).toMatchObject({ 'form-name': 'contacto-laboral' });
});
