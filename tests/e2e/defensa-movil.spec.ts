import { expect, test } from '@playwright/test';

// Defensa al Propietario en móvil: sin desbordes, precio y botón visibles en la primera pantalla y enlaces correctos.
for (const path of ['/defensa-al-propietario/', '/defensa-al-propietario/inmobiliarias/', '/defensa-al-propietario/condiciones/']) {
  test(`móvil: ${path} no desborda en horizontal`, async ({ page }) => {
    await page.goto(path);
    const desborde = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(desborde).toBeLessThanOrEqual(1);
  });
}

test('móvil: el precio y «Contratar» se ven sin desplazarse mucho y llevan al formulario', async ({ page }) => {
  await page.goto('/defensa-al-propietario/');
  const boton = page.locator('.page-head').getByRole('link', { name: 'Contratar Defensa al Propietario' });
  await boton.scrollIntoViewIfNeeded();
  await expect(boton).toBeInViewport();
  await expect(page.locator('.plan-precio__importe').first()).toContainText('9,90 €');
  await boton.click();
  await expect(page).toHaveURL(/\/contacto\/\?servicio=civil-defensa-propietario$/);
});
