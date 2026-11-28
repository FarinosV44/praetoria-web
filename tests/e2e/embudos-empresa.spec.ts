import { expect, test, type Page } from '@playwright/test';

// Embudos de empresa: preguntas → resultado orientativo → datos mínimos → /api/consulta (la recepción de producción, con su registro de prueba).
const registro = async (page: Page) => (await page.request.get('/__mock-forms/registro')).json();
const esperarTiempoMinimo = (page: Page) => page.waitForTimeout(3100);

test.beforeEach(async ({ page }) => {
  await page.request.post('/__mock-forms/reset');
});

test('envases (ES): la situación llega preseleccionada, el resultado se muestra y la consulta llega con las respuestas', async ({ page }) => {
  await page.goto('/representante-autorizado-envases-espana/?situacion=empiezo#embudo');
  const embudo = page.locator('#embudo');
  await expect(embudo.getByRole('radio', { name: 'Empezamos a vender o un marketplace nos pide el número' })).toBeChecked();
  await embudo.getByRole('radio', { name: 'En otro país de la UE, sin sede en España' }).check();
  await embudo.getByRole('radio', { name: /^Marketplace/ }).check();
  await embudo.getByRole('radio', { name: 'El consumidor final' }).check();
  await embudo.getByRole('radio', { name: 'Domésticos' }).check();
  await embudo.getByRole('button', { name: 'Ver el resultado' }).click();
  await expect(embudo.getByRole('heading', { name: 'Probablemente necesitáis representante autorizado y alta en el registro' })).toBeVisible();
  await expect(embudo.getByText(/Resultado orientativo, sujeto a estudio/)).toBeVisible();
  await expect(embudo.getByRole('link', { name: 'Escribir por WhatsApp' })).toHaveAttribute('href', /^https:\/\/wa\.me\/\d+\?text=/);

  await embudo.getByRole('button', { name: 'Pedir presupuesto' }).click();
  await embudo.getByLabel('Nombre y empresa').fill('Persona de prueba, Empresa SA');
  await embudo.getByLabel(/^Correo electrónico/).fill('prueba@example.com');
  await embudo.getByLabel(/política de privacidad/).check();
  await esperarTiempoMinimo(page);
  await embudo.getByRole('button', { name: 'Enviar' }).click();
  await expect(page.getByRole('heading', { name: 'Hemos recibido tu consulta' })).toBeVisible();
  const r = await registro(page);
  expect(r).toHaveLength(1);
  expect(r[0]).toMatchObject({ 'form-name': 'contacto', area: 'Mercantil y sociedades', preferencia: 'Correo' });
  expect(r[0].mensaje).toContain('[envases-es]');
  expect(r[0].mensaje).toContain('Petición: Pedir presupuesto');
});

test('envases (EN): página en inglés con hreflang y textos del embudo traducidos', async ({ page }) => {
  await page.goto('/packaging-epr-authorised-representative-spain/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('link[rel="alternate"][hreflang="fr"]')).toHaveAttribute('href', /\/mandataire-rep-emballages-espagne\/$/);
  await expect(page.getByRole('button', { name: 'See the result' })).toBeVisible();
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
