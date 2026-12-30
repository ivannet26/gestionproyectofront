import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

class ApiError extends Error {}
const folder = "features/home/views/TaskGantt/";
const pdf = new Blob(["%PDF-1.7\n1 0 obj\nendobj\n%%EOF\n"], { type: "application/pdf" });

async function fixture() {
  const requests = [], notices = [], states = [], downloads = [], revoked = [];
  let cleanup, release, removed = false, epoch = 1;
  const context = vm.createContext({
    Blob, AbortController,
    document: {
      createElement: () => ({
        click() { downloads.push(this.download); },
        remove() { removed = true; },
      }),
      body: { append() {} },
    },
    window: { setTimeout(fn) { release = fn; } },
    URL: {
      createObjectURL: () => "blob:test",
      revokeObjectURL: (url) => revoked.push(url),
    },
  });
  const external = {
    ApiError, sessionVersion: () => epoch, getSessionUser: () => null,
    httpClient: { get(url, options) {
      return new Promise((resolve, reject) => requests.push({ url, options, resolve, reject }));
    } },
    normalizeStateName: String,
    projectToday: () => "2027-01-02",
    useToast: () => ({ addToast: (notice) => notices.push(notice) }),
    useLayoutEffect(fn) { cleanup = fn(); },
    useState: () => [false, (busy) => states.push(busy)],
    useRef: () => ({ current: null }),
  };
  const mocks = new vm.SyntheticModule(Object.keys(external), function () {
    for (const [key, value] of Object.entries(external)) this.setExport(key, value);
  }, { context });
  const modules = {};
  for (const path of ["core/services/projectService", folder + "ganttDownload", folder + "useGanttExport"]) {
    const source = readFileSync(new URL("../src/" + path + ".ts", import.meta.url), "utf8");
    const code = ts.transpileModule(source, {
      compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 },
    }).outputText;
    const mod = new vm.SourceTextModule(code, { context });
    await mod.link((name) => modules[name.split("/").at(-1)] ?? mocks);
    await mod.evaluate();
    modules[path.split("/").at(-1)] = mod;
  }
  const hook = modules.useGanttExport.namespace.useGanttExport;
  return {
    requests, notices, states, downloads, revoked,
    helpers: modules.ganttDownload.namespace,
    start: (pending = false) => hook({ id: 72, name: "Mi / Proyecto" }, () => pending).exportPdf,
    dispose: () => cleanup(), logout: () => epoch++,
    release: () => release(), removed: () => removed,
  };
}

test("one authenticated-client request per export, safe download and deferred URL cleanup", async () => {
  const f = await fixture();
  const run = f.start();
  assert.equal(f.requests.length, 0);
  const first = run();
  await run();
  assert.equal(f.requests.length, 1);
  const { url, options, resolve } = f.requests[0];
  assert.equal(url, "projects/72/gantt/export/pdf/");
  assert.equal(options.responseType, "blob");
  assert.equal(options.headers.Accept, "application/pdf");
  resolve({ data: pdf, headers: { "content-disposition": 'attachment; filename="Obra.pdf"' } });
  await first;
  assert.deepEqual(f.downloads, ["Obra.pdf"]);
  assert.deepEqual(f.states, [true, false]);
  assert.ok(f.removed());
  assert.deepEqual(f.revoked, []);
  f.release();
  assert.deepEqual(f.revoked, ["blob:test"]);
});

test("rejects misleading PDF content and unsafe names, supports UTF-8", async () => {
  const { pdfName, isPdf } = (await fixture()).helpers;
  assert.equal(pdfName("filename*=UTF-8''Dise%C3%B1o.pdf"), "Diseño.pdf");
  for (const header of ["", "filename=../a.pdf", "filename*=UTF-8''%xx", "filename=x.exe"])
    assert.equal(pdfName(header, "Mi / Proyecto", "2027-01-02"), "Gantt_Mi_Proyecto_2027-01-02.pdf");
  for (const value of ["{}", "<html>", "%PDF-1.7 truncated"])
    assert.equal(await isPdf(new Blob([value], { type: "application/pdf" })), false);
});

test("pending changes, logout and unmount cannot download a stale project", async () => {
  for (const action of ["dispose", "logout"]) {
    const f = await fixture();
    await f.start(true)();
    assert.equal(f.requests.length, 0);
    const job = f.start()();
    f[action]();
    assert.equal(f.requests[0].options.signal.aborted, action === "dispose");
    f.requests[0].resolve({ data: pdf, headers: {} });
    await job;
    assert.equal(f.downloads.length, 0);
    assert.equal(f.notices.length, 1);
  }
});

test("JSON blobs and HTTP errors restore the button without leaking backend details", async () => {
  const body = new Blob(['{"title":"private"}'], { type: "application/json" });
  for (const status of [200, 401, 403, 404, 500, undefined]) {
    const f = await fixture();
    const job = f.start()();
    if (status === 200) f.requests[0].resolve({ data: body, headers: {} });
    else f.requests[0].reject(Object.assign(new ApiError("private"), { status, payload: body }));
    await job;
    assert.deepEqual(f.states, [true, false]);
    assert.equal(f.downloads.length, 0);
    assert.equal(f.notices[0].icon, "error");
    assert.doesNotMatch(f.notices[0].title, /private/);
  }
});
