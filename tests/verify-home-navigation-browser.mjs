import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const { chromium } = await import(pathToFileURL(process.env.GM_PLAYWRIGHT_MODULE));
const origin = new URL(process.env.GM_BROWSER_ORIGIN);
assert.equal(origin.hostname, "127.0.0.1");
const fixture = JSON.parse(readFileSync(process.env.GM_QA_SECRETS_PATH, "utf8"));
const browser = await chromium.launch({ channel: "chrome" });

async function login(role) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  await page.goto(new URL("/publicaciones", origin).href);
  await page.getByLabel("Correo electrónico").fill(fixture[role].email);
  await page.getByLabel("Contraseña", { exact: true }).fill(fixture[role].password);
  await page.getByRole("button", { name: "Ingresar", exact: true }).click();
  await page.getByRole("link", { name: "Dashboard general" }).waitFor();
  const order = await page.getByText(/^(Dashboard general|Nueva tarea)$/).allTextContents();
  assert.ok(order.indexOf("Dashboard general") < order.indexOf("Nueva tarea"));
  return page;
}

try {
  const admin = await login("admin");
  const adminLogo = admin.getByRole("link", { name: "Inicio de GM" });
  await adminLogo.click();
  await admin.waitForURL("**/dashboard");
  await admin.reload();
  await admin.getByRole("heading", { name: "Dashboard general" }).waitFor();
  await admin.close();

  const worker = await login("worker");
  const logo = worker.getByRole("link", { name: "Inicio de GM" });
  const listing = /\/api\/projects\/\?page_size=50/;
  const authorized = worker.waitForResponse((response) => listing.test(response.url()) && response.ok());
  await logo.click();
  await worker.waitForURL(/\/proyectos\/\d+$/);
  const fallback = new URL(worker.url()).pathname;
  const { results } = await (await authorized).json();
  const other = results.find((project) => `/proyectos/${project.id}` !== fallback);
  assert.ok(other, "The fixture must provide a second authorized project");
  const remembered = `/proyectos/${other.id}`;
  await worker.goto(new URL(remembered, origin).href);
  await worker.getByRole("button", { name: /proyecto (de|como) favorito/ }).waitFor();
  await worker.getByRole("link", { name: "Ver publicaciones", exact: true }).click();
  await worker.reload();
  await worker.getByRole("link", { name: "Dashboard general" }).waitFor();
  await logo.click();
  await worker.waitForURL("**" + remembered);

  // Simulate a permission revocation after the sidebar populated its cached list.
  await worker.route(listing, async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    body.results = body.results.filter((project) => project.id !== other.id);
    await route.fulfill({ response, json: body });
  });
  await logo.click();
  await worker.waitForURL("**" + fallback);
  await worker.unroute(listing);
  await worker.route(listing, (route) => route.fulfill({ json: { results: [], next_cursor: null } }));
  await logo.click();
  await worker.getByText(/Sin proyectos asignados/).waitFor();
  await worker.close();
  console.log("Orden del sidebar, acceso por rol, persistencia, revocación y estado sin proyectos verificados.");
} finally {
  await browser.close();
}
