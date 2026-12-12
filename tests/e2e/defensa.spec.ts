import { expect, test, type Page } from '@playwright/test';

// Defensa al Propietario en la web generada (cobro apagado, como en la web publicada hasta su aprobación):
// precio y botón en el primer bloque, recorrido, alcance, preguntas, derivación de deudas previas y página de agencias.
// El recorrido de pago con Stripe en pruebas está en portal/tests/e2e/defensa-pago.spec.ts (necesita servidor y base de datos).
const registro = async (page: Page) => (await page.request.get('/__mock-forms/registro')).json();

test('página comercial: titular, precio con los dos importes y «Contratar» en el primer bloque', async ({ page }) => {
  await page.goto('/defensa-al-propietario/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tu contrato de alquiler y un abogado si el inquilino deja de pagar');
  const cabecera = page.locator('.page-head');
  await expect(cabecera).toContainText('9,90 €');
  await expect(cabecera).toContainText('118,80 € el primer año');
  await expect(cabecera.getByRole('link', { name: 'Contratar Defensa al Propietario' })).toBeVisible();
  await expect(cabecera).toContainText('no te paga ni te adelanta las rentas');
  // Tres pasos, alcance, negociación previa y lo que se presupuesta aparte
  await expect(page.locator('.defensa-pasos > li')).toHaveCount(3);
  await expect(page.locator('#negociacion-previa')).toContainText('requerimiento de pago y un intento de negociación no son lo mismo');
  for (const fase of ['Procurador', 'Oposición del inquilino y vista', 'Lanzamiento', 'Ejecución de la deuda', 'Recursos'])
    await expect(page.locator('#demanda')).toContainText(fase);
  // En la previsualización se dice expresamente que el precio de la demanda está pendiente, sin inventar un importe
  await expect(page.locator('#demanda')).toContainText('Pendiente de aprobación');
  // Las siete preguntas pedidas; la sigla MASC solo en su pregunta
  await expect(page.locator('.faq details')).toHaveCount(7);
  await expect(page.locator('.faq summary', { hasText: 'MASC' })).toHaveCount(1);
  const texto = (await page.locator('main').innerText()).toLowerCase();
  for (const palabra of ['seguro de', 'póliza', 'prima', 'cobertura', 'garantizamos']) expect(texto).not.toContain(palabra);
});

test('con el cobro apagado, «Contratar» lleva al formulario con el plan elegido (sin botones que acaben en error)', async ({ page }) => {
  await page.request.post('/__mock-forms/reset');
  await page.goto('/defensa-al-propietario/');
  await page.locator('.page-head').getByRole('link', { name: 'Contratar Defensa al Propietario' }).click();
  await expect(page).toHaveURL(/\/contacto\/\?servicio=civil-defensa-propietario$/);
  await expect(page.locator('#servicio')).toContainText('Defensa al Propietario');
  expect((await page.request.get('/defensa-al-propietario/contratar/')).status()).toBe(404);
});

test('«Mi inquilino ya me debe rentas» lleva al encargo puntual de desahucio por impago', async ({ page }) => {
  await page.goto('/defensa-al-propietario/');
  await page.locator('#ya-me-debe').getByRole('link', { name: 'Mi inquilino ya me debe rentas' }).click();
  await expect(page).toHaveURL(/\/contacto\/\?servicio=civil-desahucio-impago$/);
  await expect(page.locator('#servicio')).toContainText('Desahucio por impago');
});

test('el área civil y el desahucio enlazan al plan', async ({ page }) => {
  await page.goto('/derecho-civil/#defensa-al-propietario');
  const seccion = page.locator('#defensa-al-propietario');
  await expect(seccion).toBeInViewport();
  await expect(seccion).toContainText('9,90 €');
  await seccion.getByRole('link', { name: 'Ver el plan y el precio' }).click();
  await expect(page).toHaveURL(/\/defensa-al-propietario\/$/);
  await page.goto('/abogado-desahucio-impago-valencia/');
  await expect(page.locator('.relacionados').getByRole('link', { name: /Defensa al Propietario/ })).toHaveAttribute('href', '/defensa-al-propietario/');
});

test('condiciones: precio, desistimiento con su modelo y renovación marcada como propuesta en la previsualización', async ({ page }) => {
  await page.goto('/defensa-al-propietario/condiciones/');
  await expect(page.locator('main')).toContainText('118,80 €');
  await expect(page.locator('main')).toContainText('14 días naturales');
  await expect(page.locator('main')).toContainText('Modelo de formulario de desistimiento');
  await expect(page.locator('main')).toContainText('Propuesta pendiente de aprobación');
});

test('inmobiliarias: la solicitud de colaboración llega aparte de las consultas de particulares', async ({ page }) => {
  await page.request.post('/__mock-forms/reset');
  await page.goto('/defensa-al-propietario/');
  await page.getByRole('link', { name: 'Cómo colaborar con Praetoria' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ofrece a tus propietarios un contrato de alquiler revisado por un abogado');
  await expect(page.locator('main')).not.toContainText(/comisi[oó]n/i);
  const form = page.locator('#colaborar');
  await form.getByLabel('Nombre').fill('Persona de prueba');
  await form.getByLabel('Agencia o despacho').fill('Fincas de Prueba');
  await form.getByLabel('Actividad').selectOption('administrador');
  await form.getByLabel('Provincia').fill('Valencia');
  await form.getByLabel('Correo profesional').fill('prueba@gmail.com');
  await form.getByLabel(/Alquileres que gestionáis/).selectOption('11-50');
  await form.getByLabel(/política de privacidad/).check();
  await page.waitForTimeout(3100);
  await form.getByRole('button', { name: 'Quiero colaborar con Praetoria' }).click();
  await expect(page.locator('#err-col-email')).toContainText('correo profesional');
  expect(await registro(page)).toEqual([]);
  await form.getByLabel('Correo profesional').fill('prueba@fincasdeprueba.es');
  await form.getByRole('button', { name: 'Quiero colaborar con Praetoria' }).click();
  await expect(page.locator('.form-ok')).toContainText('Hemos recibido tu solicitud');
  const r = await registro(page);
  expect(r).toHaveLength(1);
  expect(r[0]).toMatchObject({ 'form-name': 'colaboracion-inmobiliaria', agencia: 'Fincas de Prueba', tipo: 'Administrador de fincas', volumen: 'De 11 a 50' });
});
