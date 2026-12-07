import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const { chromium } = await import(pathToFileURL(process.env.GM_PLAYWRIGHT_MODULE));
const origin = new URL(process.env.GM_BROWSER_ORIGIN);
assert.equal(origin.hostname, "127.0.0.1");
const fixture = JSON.parse(readFileSync(process.env.GM_QA_SECRETS_PATH, "utf8"));
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  const heading = page.getByRole("heading", { name: "Actividad de tareas" });
  const toggle = page.getByRole("button", { name: "Alternar navegación" });
  await page.goto(origin.href + "dashboard");
  await page.getByLabel("Correo electrónico").fill(fixture.admin.email);
  await page.getByLabel("Contraseña", { exact: true }).fill(fixture.admin.password);
  await page.getByRole("button", { name: "Ingresar", exact: true }).click();
  await page.getByRole("navigation", { name: "Favoritos" }).waitFor();
  await page.getByRole("link", { name: "Dashboard general" }).click();
  await heading.waitFor();
  for (const [width, height, theme, accent] of [
    [1440, 960, "light", "blue"],
    [1024, 768, "dark", "indigo"],
    [2560, 1080, "light", "emerald"],
    [768, 1024, "light", "blue"],
    [390, 844, "dark", "purple"],
    [320, 650, "light", "default"],
  ]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(
      ({ theme, accent }) => {
        localStorage.setItem("theme", theme);
        localStorage.setItem("accent_color", accent);
      },
      { theme, accent },
    );
    await page.reload();
    await heading.waitFor();
    const nav = page.getByRole("link", { name: "Dashboard general" });
    if (width < 768 && (await nav.isVisible())) await toggle.click();
    for (let layout = 0; layout < (width >= 768 ? 2 : 1); layout++) {
      if (layout) await toggle.click();
      const main = page.locator("main");
      await main
        .locator("canvas")
        .or(main.getByText("Sin altas ni cierres registrados en el periodo."))
        .first()
        .waitFor();
      await page.evaluate(
        () =>
          new Promise((resolve) =>
            globalThis.requestAnimationFrame(() => globalThis.requestAnimationFrame(resolve)),
          ),
      );
      const metrics = await main.evaluate((el) => {
        const viewport = el.firstElementChild;
        return {
          available: viewport.clientWidth,
          content: viewport.scrollWidth,
          headings: [...el.querySelectorAll("h1,h2")].map((h) => h.textContent),
        };
      });
      assert.ok(metrics.available > 200 && metrics.content <= metrics.available + 1, JSON.stringify(metrics));
      assert.equal(metrics.headings.length, 6);
      if (!layout && process.env.GM_BROWSER_REPORT_DIR) {
        await page.screenshot({
          path: join(process.env.GM_BROWSER_REPORT_DIR, `dashboard-${width}-${theme}.png`),
        });
      }
      console.log(width, theme, metrics.available, metrics.content);
    }
  }
  await page.setViewportSize({ width: 1440, height: 960 });
  const filter = page.getByLabel("Periodo de actividad");
  const updated = page.waitForResponse((r) => r.url().includes("/dashboard/statistics/") && r.ok());
  await filter.selectOption("7");
  const result = await (await updated).json();
  assert.equal(result.timeline.length, 7);
  assert.equal(
    result.kpis.active_projects.toString(),
    await page.locator("dl > div").first().locator("dd").first().innerText(),
  );
  await page.getByRole("button", { name: "Por responsable" }).click();
  await page.getByText("Tareas pendientes por persona asignada").waitFor();
  const project = page.getByLabel("Proyecto", { exact: true });
  const id = await project.locator("option").nth(1).getAttribute("value");
  await project.selectOption(id);
  await heading.waitFor();
  await page.reload();
  await heading.waitFor();
  assert.equal(await project.inputValue(), id);
  await page.goto(origin.href + "dashboard?project_id=999999999");
  await page.getByText("Sin proyectos para estos filtros.").waitFor();
  await page.goto(origin.href + "dashboard");
  await heading.waitFor();
  const attention = page
    .locator("section")
    .filter({ has: page.getByRole("heading", { name: "Atención operativa" }) });
  await attention.locator("summary").filter({ hasText: "Sin responsable" }).click();
  const task = attention.getByRole("link").first();
  await task.click();
  await page.getByRole("dialog", { name: "Detalle de tarea" }).waitFor();
  await page.goBack();
  await heading.waitFor();
  for (const [label, param] of [
    ["Área", "area_id"],
    ["Responsable", "responsible_id"],
  ]) {
    const select = page.getByLabel(label, { exact: true });
    const value = await select.locator("option").nth(1).getAttribute("value");
    const filtered = page.waitForResponse(
      (r) =>
        new URL(r.url()).searchParams.get(param) === value &&
        r.url().includes("/dashboard/statistics/") &&
        r.ok(),
    );
    await select.selectOption(value);
    await filtered;
    await heading.waitFor();
  }
  const workerPage = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await workerPage.goto(origin.href + "dashboard");
  await workerPage.getByLabel("Correo electrónico").fill(fixture.worker.email);
  await workerPage.getByLabel("Contraseña", { exact: true }).fill(fixture.worker.password);
  await workerPage.getByRole("button", { name: "Ingresar", exact: true }).click();
  await workerPage.getByRole("navigation", { name: "Favoritos" }).waitFor();
  await workerPage.goto(origin.href + "dashboard");
  await workerPage.getByRole("heading", { name: "Actividad de tareas" }).waitFor();
  assert.ok((await workerPage.locator("main").boundingBox()).width > 300);
  await workerPage.getByRole("button", { name: "Alternar navegación" }).click();
  await workerPage.getByRole("link", { name: "Dashboard general" }).click();
  assert.ok((await workerPage.locator("main").boundingBox()).width > 300);
  await workerPage.close();
  const statsRoute = "**/api/projects/dashboard/statistics/**";
  await page.route(statsRoute, (route) => route.abort("failed"));
  await page.reload();
  await page.getByRole("button", { name: "Reintentar" }).waitFor();
  await page.unroute(statsRoute);
  await page.getByRole("button", { name: "Reintentar" }).click();
  await heading.waitFor();
  assert.equal(errors.length, 0, errors.join("\n"));
} finally {
  await browser.close();
}
