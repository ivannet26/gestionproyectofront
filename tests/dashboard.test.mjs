import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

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
