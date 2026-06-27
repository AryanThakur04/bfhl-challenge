const EDGE_PATTERN = /^([A-Z])->([A-Z])$/;

function isValidEdge(entry) {
  const trimmed = entry.trim();
  if (trimmed === "") return false;
  const match = trimmed.match(EDGE_PATTERN);
  if (!match) return false;
  const [, parent, child] = match;
  if (parent === child) return false;
  return true;
}

function normalizeEdge(entry) {
  const trimmed = entry.trim();
  const [, parent, child] = trimmed.match(EDGE_PATTERN);
  return `${parent}->${child}`;
}

function processBfhl(data) {
  const invalid_entries = [];
  const duplicate_edges = [];
  const seenEdges = new Set();
  const validEdges = [];

  for (const entry of data) {
    if (typeof entry !== "string") {
      invalid_entries.push(String(entry));
      continue;
    }

    if (!isValidEdge(entry)) {
      invalid_entries.push(entry);
      continue;
    }

    const edge = normalizeEdge(entry);
    if (seenEdges.has(edge)) {
      if (!duplicate_edges.includes(edge)) {
        duplicate_edges.push(edge);
      }
      continue;
    }

    seenEdges.add(edge);
    validEdges.push(edge);
  }

  const childToParent = new Map();
  const adjacency = new Map();
  const nodes = new Set();

  for (const edge of validEdges) {
    const [parent, child] = edge.split("->");

    if (childToParent.has(child)) {
      continue;
    }

    childToParent.set(child, parent);
    nodes.add(parent);
    nodes.add(child);

    if (!adjacency.has(parent)) {
      adjacency.set(parent, []);
    }
    adjacency.get(parent).push(child);
  }

  const components = findComponents(nodes, adjacency, childToParent);

  const hierarchies = components.map((componentNodes) =>
    buildHierarchy(componentNodes, adjacency, childToParent)
  );

  hierarchies.sort((a, b) => a.root.localeCompare(b.root));

  const nonCyclic = hierarchies.filter((h) => !h.has_cycle);
  const cyclic = hierarchies.filter((h) => h.has_cycle);

  let largest_tree_root = "";
  if (nonCyclic.length > 0) {
    largest_tree_root = nonCyclic.reduce((best, current) => {
      if (current.depth > best.depth) return current;
      if (current.depth === best.depth && current.root < best.root) return current;
      return best;
    }).root;
  }

  return {
    hierarchies,
    invalid_entries,
    duplicate_edges,
    summary: {
      total_trees: nonCyclic.length,
      total_cycles: cyclic.length,
      largest_tree_root,
    },
  };
}

function findComponents(nodes, adjacency, childToParent) {
  const undirected = new Map();

  function addUndirected(a, b) {
    if (!undirected.has(a)) undirected.set(a, new Set());
    if (!undirected.has(b)) undirected.set(b, new Set());
    undirected.get(a).add(b);
    undirected.get(b).add(a);
  }

  for (const node of nodes) {
    if (!undirected.has(node)) undirected.set(node, new Set());
  }

  for (const [parent, children] of adjacency.entries()) {
    for (const child of children) {
      addUndirected(parent, child);
    }
  }

  const visited = new Set();
  const components = [];

  for (const node of [...nodes].sort()) {
    if (visited.has(node)) continue;

    const stack = [node];
    const component = new Set();

    while (stack.length > 0) {
      const current = stack.pop();
      if (visited.has(current)) continue;
      visited.add(current);
      component.add(current);

      for (const neighbor of undirected.get(current) || []) {
        if (!visited.has(neighbor)) stack.push(neighbor);
      }
    }

    components.push(component);
  }

  return components;
}

function buildHierarchy(componentNodes, adjacency, childToParent) {
  const roots = [...componentNodes].filter((node) => !childToParent.has(node));

  let root;
  if (roots.length === 0) {
    root = [...componentNodes].sort()[0];
  } else if (roots.length === 1) {
    root = roots[0];
  } else {
    root = roots.sort()[0];
  }

  const hasCycle = detectCycle(componentNodes, adjacency);

  if (hasCycle) {
    return {
      root,
      tree: {},
      has_cycle: true,
    };
  }

  const tree = buildNestedTree(root, adjacency);
  const depth = calculateDepth(root, adjacency);

  return {
    root,
    tree,
    depth,
  };
}

function detectCycle(componentNodes, adjacency) {
  const state = new Map();

  for (const node of componentNodes) {
    state.set(node, 0);
  }

  function dfs(node, pathSet) {
    state.set(node, 1);
    pathSet.add(node);

    for (const child of adjacency.get(node) || []) {
      if (!componentNodes.has(child)) continue;

      if (state.get(child) === 1) return true;
      if (state.get(child) === 0 && dfs(child, pathSet)) return true;
    }

    pathSet.delete(node);
    state.set(node, 2);
    return false;
  }

  for (const node of componentNodes) {
    if (state.get(node) === 0 && dfs(node, new Set())) {
      return true;
    }
  }

  return false;
}

function buildNestedTree(root, adjacency) {
  function buildChildren(node) {
    const children = (adjacency.get(node) || []).slice().sort();
    const subtree = {};

    for (const child of children) {
      subtree[child] = buildChildren(child);
    }

    return subtree;
  }

  return { [root]: buildChildren(root) };
}

function calculateDepth(root, adjacency) {
  function dfs(node) {
    const children = adjacency.get(node) || [];
    if (children.length === 0) return 1;

    let maxChildDepth = 0;
    for (const child of children) {
      maxChildDepth = Math.max(maxChildDepth, dfs(child));
    }

    return 1 + maxChildDepth;
  }

  return dfs(root);
}

module.exports = { processBfhl, isValidEdge };
