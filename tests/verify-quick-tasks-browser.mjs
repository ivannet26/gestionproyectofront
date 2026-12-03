import assert from "node:assert/strict";
import { chooseGanttPeriod } from "./ganttBrowserControls.mjs";
import fs from "node:fs";
import { pathToFileURL } from "node:url";
const { chromium } = await import(
  pathToFileURL(process.env.GM_PLAYWRIGHT_MODULE)
);
const qa = JSON.parse(fs.readFileSync(process.env.GM_QA_SECRETS_PATH, "utf8"));
const origin = process.env.GM_BROWSER_ORIGIN ?? "http://localhost:5189";
let project = qa.context.project;
const browser = await chromium.launch({ channel: "chrome" });
const testName = "Acceso rápido QA " + Date.now();
let ids = [];
try {
  for (const role of ["admin", "worker"]) {
    const context = await browser.newContext({
      viewport: { width: 1360, height: 880 },
      colorScheme: role === "admin" ? "light" : "dark",
    });
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    const pageErrors = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    const request = (method, url, data) =>
      page.evaluate(
        async (params) => {
          const { httpClient } = await import("/src/core/api/httpClient.ts");
          const res = await httpClient.request(params);
          return res.data;
        },
        { method, url, data },
      );
    project = qa.context.project;
    let base = "projects/" + project + "/tasks/";
    const status = (method, url, data) =>
      page.evaluate(
        async (params) => {
          const { httpClient } = await import("/src/core/api/httpClient.ts");
          try {
            return (await httpClient.request(params)).status;
          } catch (error) {
            return error.status;
          }
        },
        { method, url, data },
      );
    const go = (view) =>
      page.goto(origin + "/proyectos/" + project + "?vista=" + view);
    await go("lista");
    await page.getByLabel("Correo electrónico").fill(qa[role].email);
    await page
      .getByLabel("Contraseña", { exact: true })
      .fill(qa[role].password);
    await page.getByRole("button", { name: "Ingresar", exact: true }).click();
    await page.locator("main [data-task-id]").first().waitFor();
    const dialog = page.locator(
      'dialog[open][aria-label]:not([aria-label="Detalle de tarea"])',
    );
    const button = (name) => dialog.getByRole("button", { name, exact: true });
    const open = async (id) => {
      const row = page.locator('main [data-task-id="' + id + '"]').first();
      await row.scrollIntoViewIfNeeded();
      await row.click({ button: "right", position: { x: 8, y: 8 } });
      await button("Marcar como favorito")
        .or(button("Quitar de favoritos"))
        .waitFor();
    };
    if (role === "worker") {
      await open(qa.context.first);
      await button("Marcar como favorito")
        .or(button("Quitar de favoritos"))
        .waitFor();
      const t = (await request("get", base + qa.context.first + "/")).task;
      assert.equal(
        await status("post", base + t.id + "/operations/", {
          action: "delete",
          revision: t.quick_revision,
          key: globalThis.crypto.randomUUID(),
        }),
        403,
      );
      assert.ok(await button("Eliminar").isDisabled());
      assert.ok(await button("Relaciones").isDisabled());
      if (await button("Marcar como favorito").isVisible()) {
        await button("Marcar como favorito").click();
        await dialog.waitFor({ state: "hidden" });
        await open(t.id);
        await button("Quitar de favoritos").click();
      } else await page.keyboard.press("Escape");
      assert.deepEqual(pageErrors, []);
      await context.close();
      continue;
    }
    for (const favorite of await request("get", "projects/favorites/")) {
      if (!favorite.task_id && favorite.name.startsWith("Acceso rápido QA "))
        await request(
          "delete",
          "projects/" + favorite.project_id + "/favorite/",
        );
      if (favorite.task_id && favorite.name.startsWith("Acceso rápido QA ")) {
        await request(
          "delete",
          "projects/" +
            favorite.project_id +
            "/tasks/" +
            favorite.task_id +
            "/favorite/",
        );
      }
    }
    project = (
      await request("post", "projects/", {
        name: testName,
        area_ids: [qa.context.area],
        mode: "available",
      })
    ).id;
    base = "projects/" + project + "/tasks/";
    for (let i = 0; i < 8; i++) {
      const t = await request("post", base, {
        name: testName + " " + i,
        start_date: qa.context.today,
        due_date: qa.context.today,
        priority: 3,
        state_code: "PENDIENTE",
      });
      ids.push(t.id);
    }
    await go("lista");
    const [a, b, c] = ids;
    const child = await request("post", base, {
      name: testName + " subtarea",
      parent_id: ids[7],
      start_date: qa.context.today,
      due_date: qa.context.today,
      state_code: "PENDIENTE",
      priority: 3,
    });
    const parent = (await request("get", base + ids[7] + "/")).task;
    assert.equal(
      await status("post", base + ids[7] + "/operations/", {
        action: "delete",
        revision: parent.quick_revision,
        key: globalThis.crypto.randomUUID(),
      }),
      400,
    );
    assert.equal(
      (await request("get", base + child.id + "/")).task.parent_id,
      parent.id,
    );
    const row = page.locator('main [data-task-id="' + a + '"]').first();
    await row.focus();
    await row.press("Shift+F10");
    await button("Marcar como favorito").waitFor();
    await page.keyboard.press("Escape");
    assert.ok(
      await row.evaluate((el) => el === globalThis.document.activeElement),
    );
    await row.dispatchEvent("contextmenu", {
      button: 2,
      clientX: 1359,
      clientY: 879,
    });
    await button("Marcar como favorito").waitFor();
    const bounds = await dialog.boundingBox();
    assert.ok(
      bounds.x >= 0 &&
        bounds.y >= 0 &&
        bounds.x + bounds.width <= 1360 &&
        bounds.y + bounds.height <= 880,
    );
    assert.ok(
      bounds.width < 360 && bounds.height < 340,
      JSON.stringify(bounds),
    );
    await page.mouse.click(
      bounds.x > 680 ? 24 : 1330,
      bounds.y > 440 ? 24 : 850,
    );
    await dialog.waitFor({ state: "hidden" });
    await page
      .getByRole("button", { name: "Marcar proyecto como favorito" })
      .click();
    await page
      .getByRole("navigation", { name: "Favoritos", exact: true })
      .getByRole("link", { name: testName, exact: true })
      .waitFor();
    await open(a);
    await button("Marcar como favorito").click();
    const nav = page.getByRole("navigation", {
      name: "Favoritos",
      exact: true,
    });
    await nav
      .getByRole("link", { name: testName + " 0", exact: true })
      .waitFor();
    for (const view of ["tablero", "gantt", "lista"]) {
      await go(view);
      const row = page
        .locator(
          view === "gantt"
            ? '[data-gantt-calendar-task="' + a + '"]'
            : 'main [data-task-id="' + a + '"]',
        )
        .first();
      await row.click({ button: "right" });
      await button("Quitar de favoritos").waitFor();
      await page.keyboard.press("Escape");
    }
    await open(a);
    await button("Cambiar el nombre").click();
    const renamed =
      testName + " con un nombre largo para verificar el truncado";
    await dialog.getByRole("textbox").fill(renamed);
    const url = "**/api/" + base + a + "/title/";
    await page.route(url, (r) =>
      r.fulfill({
        status: 400,
        contentType: "application/json",
        body: JSON.stringify({ detail: "Rechazo QA" }),
      }),
    );
    await dialog.getByRole("textbox").press("Enter");
    await dialog.getByRole("alert").waitFor();
    assert.equal(await dialog.getByRole("textbox").inputValue(), renamed);
    await page.unroute(url);
    await button("Guardar").click();
    await nav.getByRole("link", { name: renamed, exact: true }).waitFor();
    const relate = async (label, name, id) => {
      await open(a);
      await button("Relaciones").click();
      await button(label).click();
      if (name) await dialog.getByLabel("Nombre de la relación").fill(name);
      await dialog
        .getByLabel("Buscar tarea")
        .fill(testName + " " + ids.indexOf(id));
      await button(testName + " " + ids.indexOf(id)).click();
      await dialog.waitFor({ state: "hidden" });
    };
    await relate("Esta tarea bloquea…", "", b);
    await relate("Esta tarea está bloqueada por…", "", c);
    const relationName = testName + " relación";
    await relate("Crear relación", relationName, b);
    await relate(relationName, "", c);
    assert.equal(
      await status("post", base + b + "/dependencies/", {
        predecessor_id: a,
        dependency_type: "FS",
      }),
      400,
    );
    assert.equal(
      await status("post", base + a + "/dependencies/", {
        predecessor_id: b,
        dependency_type: "FS",
      }),
      400,
    );
    assert.equal(
      await status("post", base + a + "/relations/", {
        target_id: qa.context.first,
        name: relationName,
      }),
      404,
    );
    assert.equal(
      await status("post", base + a + "/relations/", {
        target_id: b,
        name: "  " + relationName.toUpperCase() + "  ",
      }),
      400,
    );
    const edges = await request("get", base + a + "/relations/");
    assert.ok(
      edges.items.some(
        (e) =>
          e.predecessor_id === a &&
          e.successor_id === b &&
          e.dependency_type === "FS",
      ),
    );
    assert.ok(
      edges.items.some((e) => e.predecessor_id === c && e.successor_id === a),
    );
    assert.equal(edges.items.filter((e) => e.name === relationName).length, 2);
    await open(a);
    await button("Desprogramar").click();
    await button("Desprogramar").click();
    await dialog.getByRole("alert").waitFor();
    await page.keyboard.press("Escape");
    await open(a);
    await button("Eliminar").click();
    await button("Eliminar").click();
    await row.waitFor({ state: "hidden" });
    await nav
      .getByRole("link", { name: renamed, exact: true })
      .waitFor({ state: "hidden" });
    await Promise.all([
      page.waitForResponse(
        (r) => r.url().endsWith("/undo/") && r.status() === 204,
      ),
      page.getByRole("button", { name: "Deshacer", exact: true }).click(),
    ]);
    await nav.getByRole("link", { name: renamed, exact: true }).waitFor();
    assert.equal(
      (await request("get", base + a + "/relations/")).items.length,
      edges.items.length,
    );
    await open(ids[3]);
    await button("Desprogramar").click();
    await button("Desprogramar").click();
    await page.getByRole("button", { name: "Deshacer", exact: true }).waitFor();
    assert.equal(
      (await request("get", base + ids[3] + "/")).task.start_date,
      null,
    );
    await Promise.all([
      page.waitForResponse(
        (r) => r.url().endsWith("/undo/") && r.status() === 204,
      ),
      page.getByRole("button", { name: "Deshacer", exact: true }).click(),
    ]);
    await page.waitForTimeout(250);
    assert.equal(
      (await request("get", base + ids[3] + "/")).task.start_date,
      qa.context.today,
    );
    const unschedule = async (id) => {
      await open(id);
      await button("Desprogramar").click();
      const [res] = await Promise.all([
        page.waitForResponse((r) => r.url().endsWith("/operations/") && r.ok()),
        button("Desprogramar").click(),
      ]);
      await dialog.waitFor({ state: "hidden" });
      return res.json();
    };
    await unschedule(ids[4]);
    await page.getByRole("button", { name: "Cerrar aviso" }).click();
    await go("gantt");
    const marker = page.locator('[data-gantt-missing-dates="' + ids[4] + '"]');
    await marker.waitFor();
    assert.equal(
      await page.locator('[data-gantt-calendar-task="' + ids[4] + '"]').count(),
      0,
    );
    await marker.click();
    await page.locator("input[name=start_date]").fill(qa.context.today);
    const due = new Date(qa.context.today + "T12:00:00Z");
    due.setUTCDate(due.getUTCDate() + 4);
    await page
      .locator("input[name=due_date]")
      .fill(due.toISOString().slice(0, 10));
    await page.getByRole("button", { name: "Guardar", exact: true }).click();
    await page
      .locator('[data-gantt-calendar-task="' + ids[4] + '"]')
      .first()
      .waitFor();
    await page.setViewportSize({ width: 1800, height: 900 });
    await chooseGanttPeriod(page, "month");
    const bar = page
      .locator('[data-gantt-calendar-task="' + ids[4] + '"]')
      .first();
    for (const mode of ["move", "end"]) {
      await bar.hover();
      const handle =
        mode === "move"
          ? bar
          : page.locator(
              '[data-gantt-edit-task="' +
                ids[4] +
                '"][data-gantt-calendar-mode="end"]',
            );
      const box = await handle.boundingBox();
      const x = box.x + box.width / 2,
        y = box.y + box.height / 2;
      const hit = await page.evaluate(
        ([x, y]) =>
          globalThis.document
            .elementFromPoint(x, y)
            ?.closest("[data-gantt-edit-task],[data-gantt-calendar-task]")
            ?.outerHTML.slice(0, 170),
        [x, y],
      );
      assert.ok(
        hit,
        "Superficie inaccesible " + mode + " " + JSON.stringify(box),
      );
      const committed = page.waitForResponse(
        (r) =>
          r.request().method() === "PATCH" &&
          r.url().endsWith("/tasks/" + ids[4] + "/"),
      );
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + 60, y, { steps: 12 });
      await page.mouse.up();
      const saved = await committed;
      assert.equal(saved.status(), 200);
    }
    await go("lista");
    const receipt = await unschedule(ids[5]);
    await page.getByRole("link", { name: "Tablero", exact: true }).click();
    await page.getByRole("button", { name: "Cerrar aviso" }).waitFor();
    await page
      .getByRole("button", { name: "Cerrar aviso" })
      .waitFor({ state: "hidden", timeout: 15000 });
    const expired = await page.evaluate(
      async (url) => {
        const { httpClient } = await import("/src/core/api/httpClient.ts");
        try {
          await httpClient.post(url);
          return 204;
        } catch (error) {
          return error.status;
        }
      },
      base + ids[5] + "/operations/" + receipt.key + "/undo/",
    );
    assert.equal(expired, 400);
    await go("lista");
    await open(ids[5]);
    await button("Cambiar el nombre").isEnabled();
    assert.ok(await button("Desprogramar").isDisabled());
    await page.keyboard.press("Escape");
    for (const id of ids.slice(1))
      await request("put", base + id + "/favorite/");
    await page.reload();
    await page.emulateMedia({ colorScheme: "dark" });
    await page.setViewportSize({ width: 630, height: 820 });
    await page.waitForFunction(() =>
      globalThis.document.documentElement.classList.contains("dark"),
    );
    await nav.getByRole("button", { name: "Más favoritos" }).click();
    const last = nav.getByRole("button", {
      name: "Quitar " + testName + " 7 de favoritos",
      exact: true,
    });
    await last.focus();
    await last.press("Enter");
    await last.waitFor({ state: "hidden" });
    await page.setViewportSize({ width: 2400, height: 900 });
    await nav
      .getByRole("button", { name: "Más favoritos" })
      .waitFor({ state: "hidden" });
    const links = await nav.getByRole("link").allTextContents();
    assert.deepEqual(
      links.filter((n) => n.startsWith(testName)),
      [
        testName,
        renamed,
        ...ids.slice(1, 7).map((_, i) => testName + " " + (i + 1)),
      ],
    );
    const x = nav.getByRole("button", {
      name: "Quitar " + renamed + " de favoritos",
      exact: true,
    });
    const chip = x.locator(".."),
      width = (await chip.boundingBox()).width;
    await nav.getByRole("link", { name: renamed }).hover();
    assert.equal(
      await x.evaluate((el) => globalThis.getComputedStyle(el).opacity),
      "0",
    );
    await x.hover();
    assert.equal(
      await x.evaluate((el) => globalThis.getComputedStyle(el).opacity),
      "1",
    );
    assert.equal((await chip.boundingBox()).width, width);
    await nav.getByTitle("Plegar favoritos").click();
    await nav.getByTitle("Mostrar favoritos").click();
    await nav.getByRole("link", { name: renamed, exact: true }).click();
    const heading = page.getByRole("heading", { name: renamed, exact: true });
    await heading.click({ button: "right" });
    await button("Eliminar").click();
    await button("Eliminar").click();
    await heading.waitFor({ state: "hidden" });
    await Promise.all([
      page.waitForResponse(
        (r) => r.url().endsWith("/undo/") && r.status() === 204,
      ),
      page.getByRole("button", { name: "Deshacer", exact: true }).click(),
    ]);
    await nav.getByRole("link", { name: testName + " 6", exact: true }).click();
    await page
      .getByRole("heading", { name: testName + " 6", exact: true })
      .click({ button: "right" });
    await button("Desprogramar").click();
    await button("Desprogramar").click();
    await page
      .getByRole("dialog", { name: "Detalle de tarea" })
      .getByRole("button", { name: "Deshacer", exact: true })
      .click();
    await page.keyboard.press("Escape");
    assert.deepEqual(pageErrors, []);
    await context.close();
  }
  console.log(
    "Menú, favoritos, edición, relaciones, reversión y permisos verificados",
  );
} finally {
  await browser.close();
}
