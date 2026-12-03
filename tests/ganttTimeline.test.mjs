import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
const code = ts.transpileModule(readFileSync(new URL("../src/features/home/views/TaskGantt/ganttSceneGeometry.ts", import.meta.url), "utf8"), { compilerOptions: { module: ts.ModuleKind.ES2022 } }).outputText;
const module = new vm.SourceTextModule(code); await module.link(() => { throw Error("Geometry must remain pure"); }); await module.evaluate();
const { ganttBarGeometry, missingGanttDates, hasGanttInterval } = module.namespace;
const task = { id: 1, parent_id: null, start_date: "2026-01-01", due_date: "2026-01-03", permissions: { dependencies: true } };
const row = { $x: 100, $w: 90, $y: 40 }, view = { scrollLeft: 0, scrollTop: 0, width: 500, height: 400, cellHeight: 40 };
test("connectors use real endpoints and never clamp to a viewport edge", () => {
  const position = ganttBarGeometry(task, row, view);
  assert.ok(position.startConnector + 12 <= position.left); assert.ok(position.endConnector - 12 >= position.right); assert.equal(position.y, 60);
  const clipped = ganttBarGeometry(task, row, { ...view, scrollLeft: 150 });
  assert.equal(clipped.startConnector, null); assert.ok(clipped.endConnector - 12 >= clipped.right);
  const outside = ganttBarGeometry(task, row, { ...view, scrollLeft: 400 });
  assert.equal(ganttBarGeometry(task, { $y: 40 }, view).real, true);
  assert.equal(outside.real, true); assert.equal(outside.startConnector, null); assert.equal(outside.endConnector, null);
});
test("missing windows and denied permissions never become connectors; completed subtasks retain authorized ports", () => {
  for (const changed of [{ ...task, start_date: null }, { ...task, due_date: null }, { ...task, permissions: { dependencies: false } }]) {
    const position = ganttBarGeometry(changed, row, view);
    assert.equal(position.startConnector, null); assert.equal(position.endConnector, null);
  }
  const child = ganttBarGeometry({ ...task, parent_id: 2, state_code: "COMPLETADA" }, row, view);
  assert.equal(child.connectable, true);
  assert.notEqual(child.startConnector, null);
  const short = ganttBarGeometry(task, { ...row, $w: 4 }, view, true);
  assert.ok(short.endConnector !== null);
  assert.ok(short.startConnector + 10 <= short.resizeStart);
  assert.ok(short.resizeEnd <= short.endConnector - 10);
  assert.equal(ganttBarGeometry(task, row, { ...view, scrollTop: 300 }), null);
});
test("missing date labels distinguish all missing endpoints without inventing one", () => {
  assert.equal(missingGanttDates({ start_date: null, due_date: null }), "Definir fechas");
  assert.equal(missingGanttDates({ start_date: null, due_date: "2026-01-03" }), "Falta fecha de inicio");
  assert.equal(missingGanttDates({ start_date: "2026-01-01", due_date: null }), "Falta fecha límite");
  assert.equal(hasGanttInterval(task), true);
  assert.equal(hasGanttInterval({ ...task, start_date: "2027-01-01" }), false);
});

test("labels start next to the true interval and open room for the surface and ports on the active side", () => {
  for (const x of [0, 2, 150, 490]) {
    const logical = { $x: x, $w: 3, $y: 40 };
    const idle = ganttBarGeometry(task, logical, view);
    const readOnly = ganttBarGeometry(task, logical, view, false);
    const active = ganttBarGeometry(task, logical, view, true);
    assert.equal(active.labelEdge, active.labelSide === "before" ? x - 8 : x + 3 + 8);
    assert.equal(readOnly.portShift, 0);
    if (x === 0 || x === 490) {
      const start = x === 0;
      assert.notEqual(start ? active.startConnectorY : active.endConnectorY, active.y);
      assert.ok(start ? active.startConnector >= 12 : active.endConnector <= view.width - 12);
    }
    assert.equal(active.displayLeft, x);
    assert.equal(active.displayRight, x + 3);
    assert.equal(active.resizeStart, x);
    assert.equal(active.resizeEnd, x + 3);
    assert.equal(active.startConnector, idle.startConnector);
    assert.equal(active.endConnector, idle.endConnector);
    assert.equal(active.y, idle.y);
    if (x === 150) {
      assert.equal(active.controlRight - active.controlLeft, 32);
      assert.equal((active.controlLeft + active.controlRight) / 2, x + 1.5);
      assert.equal(active.startConnector, active.controlLeft - 12);
      assert.equal(active.endConnector, active.controlRight + 12);
      assert.equal(active.surfaceShift, 14.5);
      assert.equal(active.labelEdge + active.portShift, active.endConnector + 12);
      assert.equal(active.labelLeft, idle.labelLeft);
      assert.ok(active.labelLeft > active.endConnector + 11);
      assert.equal(readOnly.labelLeft - readOnly.right, 8);
    }
    if (x > 400) assert.equal(active.labelSide, "before");
  }
});
