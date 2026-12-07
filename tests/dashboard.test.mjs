import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

test("dashboard filters use inclusive dates in Lima and preserve missing evidence", async () => {
  const source = readFileSync(new URL("../src/features/home/views/Dashboard/utils/format.ts", import.meta.url), "utf8");
  const module = new vm.SourceTextModule(ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText);
  await module.link(() => assert.fail("Format helpers must be pure"));
  await module.evaluate();
  const { readFilters, percent, deadlineLabel, dateLabel } = module.namespace;
  const now = new Date("2026-01-01T03:30:00Z");
  const actual = readFilters(new URLSearchParams("dias=7&area_id=2&project_id=-1&responsible_id=invalid"), now);
  assert.deepEqual(actual, { days: 7, filters: { area_id: 2, start: "2025-12-25", end: "2025-12-31" } });
  assert.equal(readFilters(new URLSearchParams("dias=999"), now).days, 30);
  assert.notEqual(percent(0), percent(null));
  assert.equal(deadlineLabel("2025-12-31", "00:00:00", "hour"), dateLabel("2026-01-01") + ", 00:00");
  assert.equal(deadlineLabel("2025-12-31", null, null), dateLabel("2025-12-31"));
});

test("dashboard requests preserve filters, cancellation and missing evidence", async () => {
  const requests = [];
  const response = { kpis: { progress_percent: null } };
  const context = vm.createContext({ URLSearchParams });
  const client = new vm.SyntheticModule(["httpClient"], function () {
    this.setExport("httpClient", { async get(url, options) {
      requests.push({ url, signal: options.signal });
      return { data: response };
    } });
  }, { context });
  const source = readFileSync(new URL("../src/core/services/dashboardService.ts", import.meta.url), "utf8");
  const module = new vm.SourceTextModule(ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText, { context });
  await module.link(() => client);
  await module.evaluate();
  const { getDashboardStatistics } = module.namespace;
  assert.equal(await getDashboardStatistics(), response);
  const signal = new AbortController().signal;
  await getDashboardStatistics({ start: "2026-12-01", end: "2026-12-07", project_id: 9,
    responsible_id: 5, area_id: undefined }, signal);
  assert.deepEqual(requests, [
    { url: "projects/dashboard/statistics/", signal: undefined },
    { url: "projects/dashboard/statistics/?start=2026-12-01&end=2026-12-07&project_id=9&responsible_id=5", signal },
  ]);
});
