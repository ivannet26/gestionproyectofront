import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

async function load(name, dependencies = {}) {
  const code = ts.transpileModule(readFileSync(new URL('../src/features/home/views/TaskGantt/' + name, import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  const context = vm.createContext({}), module = new vm.SourceTextModule(code, { context });
  await module.link(name => {
    const values = dependencies[name]; assert.ok(values, name);
    return new vm.SyntheticModule(Object.keys(values), function () { for (const [key, value] of Object.entries(values)) this.setExport(key, value); }, { context });
  });
  await module.evaluate(); return module.namespace;
}
const jsx = (type, props) => ({ type, props });
const runtime = { jsx, jsxs: jsx };
const cells = [{ key: 1, left: 0, width: 1, label: 'Q1', start: 23, end: 24 }, { key: 2, left: 1, width: 49, label: 'Q2', start: 24, end: 73 }];
const rows = [{ height: 28, top: 28, cells }];

test('partial header columns keep padding inside their clipped labels', async () => {
  const m = await load('GanttTimeHeader.tsx', { 'react/jsx-runtime': runtime, './ganttGeometry': { headerGeometry: () => rows } });
  const tree = m.default({ state: {} }), headers = tree.props.children[0].props.children;
  assert.equal(headers[0].props.style.width, 1);
  for (const cell of headers) {
    assert.doesNotMatch(cell.props.className, /\bpx-/);
    assert.match(cell.props.children.props.className, /\bpx-1\b/);
    assert.match(cell.props.className, /overflow-hidden/);
  }
});

test('body grid shares header boundaries and translates physical scroll exactly once', async () => {
  const m = await load('GanttTimeGrid.tsx', { 'react/jsx-runtime': runtime, 'react-dom': { createPortal: (tree, host) => ({ tree, host }) }, './ganttGeometry': { headerGeometry: () => rows } });
  const host = {}, state = { scrollLeft: 23.75, scrollTop: 41, cellHeight: 40, _tasks: [{ id: 1 }, { id: 2 }] };
  const result = m.default({ host, state, height: 200 });
  assert.equal(result.host, host);
  const columns = result.tree.props.children[0], horizontal = result.tree.props.children[1];
  for (let i = 0; i < cells.length; i++) {
    assert.equal(columns[i].props.style.left, cells[i].left + 23.75);
    assert.equal(columns[i].props.style.width, cells[i].width);
    assert.equal(columns[i].props['data-gantt-grid-start'], cells[i].start);
  }
  assert.equal(horizontal[0].props.style.top, 79);
  assert.equal(horizontal.length, 1);
  const empty = m.default({ host, state: { ...state, scrollTop: 0, _tasks: [] }, height: 200 });
  assert.equal(empty.tree.props.children[0].length, cells.length);
  assert.equal(empty.tree.props.children[1].length, 0);
  assert.equal(empty.tree.props["aria-hidden"], "true");
  assert.equal(m.default({ host: null, state: {} }), null);
});

test("visible bar stays on the scene's geometry in every interaction state", async () => {
  const { default: Bar } = await load("TaskGanttBar.tsx", { "react/jsx-runtime": runtime });
  const task = { id: 7, name: "Tarea QA", start_date: "2026-01-01", due_date: "2026-01-01" };
  const row = { task, geometry: { left: 100, right: 103, y: 20, outside: null } };
  const idle = Bar({ row, editable: true, active: false });
  const busy = Bar({ row: { ...row, pending: true }, editable: false, active: true });
  assert.deepEqual(idle.props.style, busy.props.style);
  assert.equal(idle.props.style.left, 100);
  assert.equal(idle.props.style.top, 20);
  assert.equal(idle.props.style.width, 3);
  assert.equal(busy.props["aria-busy"], true);
  assert.equal(Bar({ row: { ...row, geometry: { ...row.geometry, outside: "after" } } }), null);
});
