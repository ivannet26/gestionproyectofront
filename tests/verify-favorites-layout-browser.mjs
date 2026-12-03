import assert from "node:assert/strict";
import fs from "node:fs";
import { pathToFileURL } from "node:url";

const { chromium } = await import(
  pathToFileURL(process.env.GM_PLAYWRIGHT_MODULE)
);
const qa = JSON.parse(fs.readFileSync(process.env.GM_QA_SECRETS_PATH, "utf8"));
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1600, height: 900 },
    colorScheme: "light",
  });
  const nav = page.getByRole("navigation", { name: "Favoritos", exact: true });
  const toggle = nav.getByRole("button", {
    name: /^(Plegar|Mostrar) favoritos$/,
  });
  const project = qa.context.project;
  let items = [
    { name: "Tarea Quinta", project_id: project, task_id: qa.context.first },
  ];
  await page.route("**/api/projects/favorites/", (route) =>
    route.fulfill({ json: items }),
  );
  await page.goto(
    (process.env.GM_BROWSER_ORIGIN ?? "http://localhost:5189") +
      "/proyectos/" +
      project +
      "?vista=gantt",
  );
  await page.getByLabel("Correo electrónico").fill(qa.admin.email);
  await page.getByLabel("Contraseña", { exact: true }).fill(qa.admin.password);
  await page.getByRole("button", { name: "Ingresar", exact: true }).click();
  const chart = page.locator(".gm-task-gantt .wx-chart");
  const metrics = async () => {
    await chart.waitFor();
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          globalThis.requestAnimationFrame(() =>
            globalThis.requestAnimationFrame(resolve),
          ),
        ),
    );
    const [bar, main, grid, footer] = await Promise.all(
      [
        nav,
        page.locator("main").first(),
        chart,
        page.locator("footer").last(),
      ].map((node) => node.boundingBox()),
    );
    assert.ok(main.y >= bar.y + bar.height - 1);
    assert.ok(grid.y + grid.height <= footer.y + 1);
    return { bar, main, grid, footer };
  };
  const check = async () => {
    const initial = await metrics();
    await page.mouse.move(1, 1);
    await toggle.hover();
    const hover = await metrics();
    assert.deepEqual(hover, initial);
    const chevron = toggle.locator("svg").last();
    assert.ok(await chevron.isVisible());
    await toggle.click();
    const folded = await metrics();
    assert.equal(await toggle.getAttribute("aria-expanded"), "false");
    assert.equal(initial.bar.height, initial.footer.height);
    assert.ok(folded.bar.height < initial.bar.height / 2);
    assert.deepEqual(folded.footer, initial.footer);
    assert.equal(folded.grid.width, initial.grid.width);
    assert.equal(
      folded.main.height - initial.main.height,
      initial.bar.height - folded.bar.height,
    );
    await toggle.press("Enter");
    assert.deepEqual(await metrics(), initial);
    const priorities = page
      .getByRole("contentinfo", { name: "Prioridades" })
      .getByRole("button", { name: /prioridades$/ });
    await priorities.hover();
    assert.deepEqual(await metrics(), initial);
    assert.ok(await priorities.locator("svg").last().isVisible());
    await priorities.click();
    const bottomFolded = await metrics();
    assert.deepEqual(bottomFolded.bar, initial.bar);
    assert.equal(bottomFolded.footer.height, folded.bar.height);
    assert.equal(bottomFolded.main.height, folded.main.height);
    assert.equal(bottomFolded.grid.width, initial.grid.width);
    await priorities.press("Space");
    assert.deepEqual(await metrics(), initial);
    console.log(
      "Favoritos abierta/plegada, alto de Prioridades",
      initial.bar.height,
      folded.bar.height,
      initial.footer.height,
    );
  };
  await nav.getByRole("link", { name: "Tarea Quinta" }).waitFor();
  await check();
  await page.locator("aside header button").first().click();
  await check();
  {
    await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
    items = Array.from({ length: 18 }, (_, i) => ({
      ...items[0],
      task_id: i + 1,
      name: "Favorito de prueba " + i,
    }));
    await page.reload();
    await nav.getByRole("button", { name: "Más favoritos" }).click();
    await nav.getByRole("link", { name: "Favorito de prueba 17" }).waitFor();
    await toggle.click();
    await toggle.press("Space");
    assert.equal(
      await nav
        .getByRole("button", { name: "Más favoritos" })
        .getAttribute("aria-expanded"),
      "false",
    );
    await check();
    items = [];
    await page.reload();
    await page.setViewportSize({ width: 960, height: 750 });
    await check();
    for (const view of ["Lista", "Tablero", "Overview"]) {
      await page.getByRole("link", { name: view, exact: true }).click();
      const main = page.locator("main").first();
      const before = await main.boundingBox();
      await page.getByRole("button", { name: "Plegar prioridades" }).click();
      const after = await main.boundingBox();
      assert.equal(after.y, before.y);
      assert.equal(after.width, before.width);
      assert.equal(after.height - before.height, 28);
      await page
        .getByRole("button", { name: "Mostrar prioridades" })
        .press("Enter");
      assert.deepEqual(await main.boundingBox(), before);
    }
  }
} finally {
  await browser.close();
}
