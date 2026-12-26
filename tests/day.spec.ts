import { expect, test, type Page } from "@playwright/test";

// «Un día con tu web»: el negocio que escribe el visitante recorre las cuatro
// escenas de la portada, las fichas de servicio y el formulario.

/** React ya en marcha: antes, lo escrito se perdería al arrancar. */
const ready = (page: Page) => expect(page.locator("html")).toHaveAttribute("data-intro", "on");
const pick = async (page: Page, name: string) => {
  const option = page.locator(".choice__option", { hasText: name }).first().locator("input");
  await option.click();
  await expect(option).toBeChecked();
};

test("el nombre escrito sale en las cuatro escenas y sigue en las fichas", async ({ page }) => {
  await page.goto("/");
  await ready(page);
  await expect(page.locator(".browser .sketch__brand")).toHaveText("Casa Lumbre");
  await page.locator(".name-field input").fill("Peñas Altas");
  await expect(page.locator(".browser .sketch__brand")).toHaveText("Peñas Altas");
  await expect(page.locator(".browser__url")).toHaveText("penasaltas.com");
  await expect(page.locator(".search__row--you strong")).toHaveText("Peñas Altas");
  await expect(page.locator(".call__line").first()).toContainText("Peñas Altas, buenas noches");
  await expect(page.locator(".watch li").first()).toContainText("Peñas Altas");
  await page.goto("/servicios/seo");
  await expect(page.locator(".search__row--you strong")).toHaveText("Peñas Altas");
});

test("el tipo de negocio y el estilo cambian el boceto, y el mensaje llega al formulario", async ({ page }) => {
  await page.goto("/servicios/web");
  await ready(page);
  await page.locator(".name-field input").fill("Clínica Sur");
  await pick(page, "Clínica");
  await pick(page, "Atrevido");
  await expect(page.locator(".browser .sketch")).toHaveAttribute("data-look", "bold");
  await expect(page.locator(".browser .sketch__cta")).toHaveText("Pedir cita");
  await page.locator(".demo__foot .btn-primary").click();
  await expect(page).toHaveURL(/\/contacto\?mensaje=/);
  await expect(page.locator("#cf-message")).toHaveValue(/Nombre: Clínica Sur\nTipo de negocio: Clínica\nEstilo que me gusta: Atrevido/);
});

test("el tiempo del buscador se mueve con el teclado y nunca promete el primer puesto", async ({ page }) => {
  await page.goto("/servicios/seo");
  await ready(page);
  const slider = page.getByRole("slider", { name: "Meses de trabajo" });
  await slider.focus();
  await page.keyboard.press("End");
  await expect(slider).toHaveAttribute("aria-valuetext", /Mes 12\. Posición 2 /);
  await page.keyboard.press("Home");
  await expect(slider).toHaveAttribute("aria-valuetext", /Antes de empezar/);
});

test("la llamada cambia según lo que pide quien llama", async ({ page }) => {
  await page.goto("/servicios/asistente-ia");
  await ready(page);
  await pick(page, "Hablar con una persona");
  await expect(page.locator(".call__note")).toContainText("Urgente");
});

test("el reloj corre al bajar y cada escena se para en su hora", async ({ page, isMobile }) => {
  test.skip(isMobile, "en móvil cada escena lleva su hora encima");
  await page.goto("/");
  await ready(page);
  for (const [slug, hour] of [["seo", "12:00"], ["mantenimiento", "03:00"]]) {
    await page.locator(`#hora-${slug}`).evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: "instant" }));
    await expect(page.locator(".dial__clock")).toHaveText(hour);
    await expect(page.locator(`.dial__stop[href="#hora-${slug}"]`)).toHaveAttribute("data-now", "true");
  }
});

for (const path of ["/", "/servicios", "/de/servicios/web", "/de/servicios/seo", "/servicios/asistente-ia", "/estudio", "/contacto"]) {
  test(`${path} no se desborda a lo ancho`, async ({ page }) => {
    // Un nombre largo y sin espacios es el peor caso.
    await page.addInitScript(() => sessionStorage.setItem("aterna:guest", JSON.stringify({ name: "Donaudampfschifffahrtskapitän".slice(0, 28), sector: "stay", look: "bold" })));
    await page.goto(path);
    await ready(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}
