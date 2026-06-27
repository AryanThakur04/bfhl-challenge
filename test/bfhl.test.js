const assert = require("assert");
const { processBfhl } = require("../lib/bfhl");

function deepEqual(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

const exampleInput = [
  "A->B",
  "A->C",
  "B->D",
  "C->E",
  "E->F",
  "X->Y",
  "Y->Z",
  "Z->X",
  "P->Q",
  "Q->R",
  "G->H",
  "G->H",
  "G->I",
  "hello",
  "1->2",
  "A->",
];

const result = processBfhl(exampleInput);

assert.deepStrictEqual(result.invalid_entries, ["hello", "1->2", "A->"]);
assert.deepStrictEqual(result.duplicate_edges, ["G->H"]);
assert.strictEqual(result.summary.total_trees, 3);
assert.strictEqual(result.summary.total_cycles, 1);
assert.strictEqual(result.summary.largest_tree_root, "A");

const treeA = result.hierarchies.find((h) => h.root === "A");
assert.ok(treeA);
assert.strictEqual(treeA.depth, 4);
assert.deepStrictEqual(treeA.tree, {
  A: { B: { D: {} }, C: { E: { F: {} } } },
});
assert.strictEqual(treeA.has_cycle, undefined);

const treeX = result.hierarchies.find((h) => h.root === "X");
assert.ok(treeX);
assert.deepStrictEqual(treeX.tree, {});
assert.strictEqual(treeX.has_cycle, true);
assert.strictEqual(treeX.depth, undefined);

const treeP = result.hierarchies.find((h) => h.root === "P");
assert.ok(treeP);
assert.strictEqual(treeP.depth, 3);

const treeG = result.hierarchies.find((h) => h.root === "G");
assert.ok(treeG);
assert.strictEqual(treeG.depth, 2);
assert.deepStrictEqual(treeG.tree, { G: { H: {}, I: {} } });

assert.strictEqual(result.invalid_entries.includes(" A->B "), false);

const trimmed = processBfhl([" A->B "]);
assert.strictEqual(trimmed.hierarchies.length, 1);
assert.strictEqual(trimmed.hierarchies[0].depth, 2);

const selfLoop = processBfhl(["A->A"]);
assert.deepStrictEqual(selfLoop.invalid_entries, ["A->A"]);

console.log("All tests passed.");
