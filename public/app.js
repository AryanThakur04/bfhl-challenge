const EXAMPLE_INPUT = [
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

const nodeInput = document.getElementById("nodeInput");
const submitBtn = document.getElementById("submitBtn");
const loadExample = document.getElementById("loadExample");
const errorBox = document.getElementById("errorBox");
const results = document.getElementById("results");
const summaryGrid = document.getElementById("summaryGrid");
const hierarchiesList = document.getElementById("hierarchiesList");
const issuesPanel = document.getElementById("issuesPanel");
const rawJson = document.getElementById("rawJson");

loadExample.addEventListener("click", () => {
  nodeInput.value = EXAMPLE_INPUT.join("\n");
});

submitBtn.addEventListener("click", analyze);
nodeInput.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
    analyze();
  }
});

function parseInput(raw) {
  return raw
    .split(/[\n,]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("hidden");
  results.classList.add("hidden");
}

function clearError() {
  errorBox.classList.add("hidden");
  errorBox.textContent = "";
}

function renderTree(tree, indent = 0) {
  const pad = "  ".repeat(indent);
  const lines = [];

  for (const [node, children] of Object.entries(tree)) {
    lines.push(`${pad}${node}`);
    if (children && Object.keys(children).length > 0) {
      lines.push(renderTree(children, indent + 1));
    }
  }

  return lines.filter(Boolean).join("\n");
}

function renderChips(items, className, emptyLabel) {
  if (!items.length) {
    return `<span class="chip chip-empty">${emptyLabel}</span>`;
  }

  return items
    .map((item) => `<span class="chip ${className}">${escapeHtml(item)}</span>`)
    .join("");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderResponse(data) {
  summaryGrid.innerHTML = `
    <div class="identity-row">
      <div class="summary-card identity-card"><span>User ID</span><strong>${escapeHtml(data.user_id)}</strong></div>
      <div class="summary-card identity-card"><span>Email</span><strong>${escapeHtml(data.email_id)}</strong></div>
      <div class="summary-card identity-card"><span>Roll Number</span><strong>${escapeHtml(data.college_roll_number)}</strong></div>
    </div>
    <div class="summary-card"><span>Total Trees</span><strong>${data.summary.total_trees}</strong></div>
    <div class="summary-card"><span>Total Cycles</span><strong>${data.summary.total_cycles}</strong></div>
    <div class="summary-card"><span>Largest Tree Root</span><strong>${escapeHtml(data.summary.largest_tree_root || "—")}</strong></div>
  `;

  hierarchiesList.innerHTML = data.hierarchies
    .map((hierarchy) => {
      const isCycle = hierarchy.has_cycle === true;
      const badge = isCycle
        ? `<span class="badge badge-cycle">Cycle</span>`
        : `<span class="badge badge-tree">Depth ${hierarchy.depth}</span>`;

      const body = isCycle
        ? `<p class="tree-view">Cycle detected — tree omitted.</p>`
        : `<pre class="tree-view">${escapeHtml(renderTree(hierarchy.tree))}</pre>`;

      return `
        <article class="hierarchy-card">
          <div class="hierarchy-header">
            <h3>Root ${escapeHtml(hierarchy.root)}</h3>
            ${badge}
          </div>
          ${body}
        </article>
      `;
    })
    .join("");

  issuesPanel.innerHTML = `
    <div class="issue-list">
      <div class="issue-group">
        <h3>Invalid Entries</h3>
        <div class="chip-list">${renderChips(data.invalid_entries, "chip-invalid", "None")}</div>
      </div>
      <div class="issue-group">
        <h3>Duplicate Edges</h3>
        <div class="chip-list">${renderChips(data.duplicate_edges, "chip-duplicate", "None")}</div>
      </div>
    </div>
  `;

  rawJson.textContent = JSON.stringify(data, null, 2);
  results.classList.remove("hidden");
}

async function analyze() {
  clearError();

  const data = parseInput(nodeInput.value);
  if (!data.length) {
    showError("Please enter at least one node edge.");
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Analyzing…";

  try {
    const response = await fetch("/bfhl", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data }),
    });

    const payload = await response.json();

    if (!response.ok) {
      throw new Error(payload.error || `Request failed with status ${response.status}`);
    }

    renderResponse(payload);
  } catch (error) {
    showError(error.message || "Failed to reach the API. Check your connection and try again.");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Analyze";
  }
}
