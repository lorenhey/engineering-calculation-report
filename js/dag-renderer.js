/**
 * engineering-calculation-report (ECR) — Technical DAG Dependency Diagram Renderer
 * Renders a crisp schematic SVG Directed Acyclic Graph (Kahn topological levels)
 * styled strictly with CSS custom properties for Light/Dark monochrome legibility.
 * Dedicated to the Public Domain under CC0 1.0 Universal.
 */

class DagRenderer {
  constructor(containerId, options = {}) {
    this.container =
      typeof containerId === "string" ? document.getElementById(containerId) : containerId;
    this.options = {
      nodeWidth: 188,
      nodeHeight: 74,
      levelSpacing: 244,
      nodeSpacing: 28,
      paddingTop: 48,
      paddingX: 32,
      paddingBottom: 32,
      ...options
    };
    this.selectedNodeId = null;
    this.onNodeClick = null;
  }

  render(engine, lang) {
    if (!this.container) return;
    this.engine = engine;
    const activeLang =
      lang || (engine && engine.lang) || (typeof window !== "undefined" && window.ECR_LANG) || "es";
    const isEn = activeLang === "en";
    this.container.innerHTML = "";

    const { nodes, edges } = engine.graph;
    if (!nodes || nodes.length === 0) {
      this.container.innerHTML = isEn
        ? '<p class="dag-empty">No variables or dependencies to display in this project.</p>'
        : '<p class="dag-empty">No hay variables ni dependencias para representar en este proyecto.</p>';
      return;
    }

    // 1. Compute longest-path topological ranks from input sources
    const levels = {};
    nodes.forEach((n) => {
      levels[n.id] = 0;
    });

    let changed = true;
    let iterations = 0;
    while (changed && iterations < nodes.length * 2) {
      changed = false;
      iterations++;
      edges.forEach((e) => {
        const srcLvl = levels[e.from] || 0;
        if (levels[e.to] <= srcLvl) {
          levels[e.to] = srcLvl + 1;
          changed = true;
        }
      });
    }

    // 2. Group nodes by level
    const maxLevel = Math.max(...Object.values(levels), 0);
    const levelColumns = Array.from({ length: maxLevel + 1 }, () => []);
    nodes.forEach((n) => {
      levelColumns[levels[n.id]].push(n);
    });

    // 3. Layout geometry
    const {
      nodeWidth,
      nodeHeight,
      levelSpacing,
      nodeSpacing,
      paddingTop,
      paddingX,
      paddingBottom
    } = this.options;
    const maxNodesInCol = Math.max(...levelColumns.map((col) => col.length), 1);
    const contentHeight = maxNodesInCol * nodeHeight + (maxNodesInCol - 1) * nodeSpacing;
    const totalHeight = Math.max(360, paddingTop + contentHeight + paddingBottom);
    const totalWidth = Math.max(
      720,
      paddingX * 2 + maxLevel * levelSpacing + nodeWidth
    );

    const positions = {};
    levelColumns.forEach((col, colIdx) => {
      const colX = paddingX + colIdx * levelSpacing;
      const colHeight = col.length * nodeHeight + (col.length - 1) * nodeSpacing;
      const startY = paddingTop + (totalHeight - paddingTop - paddingBottom - colHeight) / 2;

      col.forEach((node, rowIdx) => {
        positions[node.id] = {
          x: colX,
          y: startY + rowIdx * (nodeHeight + nodeSpacing),
          level: colIdx
        };
      });
    });

    // 4. Construct SVG DOM
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", `0 0 ${totalWidth} ${totalHeight}`);
    svg.setAttribute("width", String(totalWidth));
    svg.setAttribute("height", String(totalHeight));
    svg.setAttribute("class", "ecr-dag-svg");
    svg.setAttribute("role", "img");
    svg.setAttribute(
      "aria-label",
      isEn
        ? "Directed acyclic graph of dependencies between variables and equations"
        : "Grafo acíclico dirigido de dependencias entre variables y ecuaciones"
    );

    // Arrowhead markers (styled via CSS class so they adapt to Light/Dark themes)
    const defs = document.createElementNS(svgNS, "defs");
    defs.innerHTML = `
      <marker id="ecr-arrow-normal" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M 0 1.5 L 9.5 5 L 0 8.5 z" class="dag-arrow-normal" />
      </marker>
      <marker id="ecr-arrow-active" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M 0 1.5 L 9.5 5 L 0 8.5 z" class="dag-arrow-active" />
      </marker>
    `;
    svg.appendChild(defs);

    // Column headers and subtle guide rules
    const guidesGroup = document.createElementNS(svgNS, "g");
    guidesGroup.setAttribute("class", "dag-guides");
    levelColumns.forEach((_, colIdx) => {
      const centerX = paddingX + colIdx * levelSpacing + nodeWidth / 2;
      const text = document.createElementNS(svgNS, "text");
      text.setAttribute("x", String(centerX));
      text.setAttribute("y", "24");
      text.setAttribute("text-anchor", "middle");
      text.setAttribute("class", "dag-level-label");
      text.textContent = colIdx === 0 ? (isEn ? "Level 0 — Inputs" : "Nivel 0 — Entradas") : (isEn ? `Level ${colIdx}` : `Nivel ${colIdx}`);
      guidesGroup.appendChild(text);

      const line = document.createElementNS(svgNS, "line");
      line.setAttribute("x1", String(centerX));
      line.setAttribute("y1", "34");
      line.setAttribute("x2", String(centerX));
      line.setAttribute("y2", String(totalHeight - 16));
      line.setAttribute("class", "dag-column-line");
      guidesGroup.appendChild(line);
    });
    svg.appendChild(guidesGroup);

    // Edges
    const edgesGroup = document.createElementNS(svgNS, "g");
    edgesGroup.setAttribute("class", "dag-edges");
    const edgeElements = [];

    edges.forEach((e) => {
      const p1 = positions[e.from];
      const p2 = positions[e.to];
      if (!p1 || !p2) return;

      const startX = p1.x + nodeWidth;
      const startY = p1.y + nodeHeight / 2;
      const endX = p2.x - 2;
      const endY = p2.y + nodeHeight / 2;

      const dx = Math.max(24, Math.abs(endX - startX) * 0.5);
      const d = `M ${startX} ${startY} C ${startX + dx} ${startY}, ${endX - dx} ${endY}, ${endX} ${endY}`;

      const path = document.createElementNS(svgNS, "path");
      path.setAttribute("d", d);
      path.setAttribute("class", "dag-edge");
      path.setAttribute("marker-end", "url(#ecr-arrow-normal)");
      path.dataset.from = e.from;
      path.dataset.to = e.to;
      edgesGroup.appendChild(path);
      edgeElements.push({ path, from: e.from, to: e.to });
    });
    svg.appendChild(edgesGroup);

    // Nodes
    const nodesGroup = document.createElementNS(svgNS, "g");
    nodesGroup.setAttribute("class", "dag-nodes");

    nodes.forEach((n) => {
      const pos = positions[n.id];
      const v = engine.variables[n.id];
      const isInput = v.tipo === "entrada";
      const valStr =
        v.current_value !== null && v.current_value !== undefined
          ? formatEngineeringNumber(v.current_value, 3, activeLang)
          : "—";
      const unitInfo = UnitRegistry.getUnitInfo(v.unidad);
      const unitLabel = unitInfo.label && unitInfo.label !== "—" ? unitInfo.label : "";

      const g = document.createElementNS(svgNS, "g");
      g.setAttribute("class", `dag-node ${isInput ? "node-input" : "node-calc"}`);
      if (this.selectedNodeId === n.id) {
        g.classList.add("node-selected");
      }
      g.setAttribute("transform", `translate(${pos.x}, ${pos.y})`);
      g.setAttribute("tabindex", "0");
      g.setAttribute("role", "button");
      g.setAttribute("aria-label", `Variable ${v.simbolo}: ${valStr} ${unitLabel}`);
      g.dataset.id = n.id;

      // Node frame (sharp schematic box)
      const rect = document.createElementNS(svgNS, "rect");
      rect.setAttribute("width", String(nodeWidth));
      rect.setAttribute("height", String(nodeHeight));
      rect.setAttribute("rx", "2");
      rect.setAttribute("class", "node-box");
      g.appendChild(rect);

      // Divider rule under header row
      const rule = document.createElementNS(svgNS, "line");
      rule.setAttribute("x1", "0");
      rule.setAttribute("y1", "26");
      rule.setAttribute("x2", String(nodeWidth));
      rule.setAttribute("y2", "26");
      rule.setAttribute("class", "node-divider");
      g.appendChild(rule);

      // Symbol (left) + Kind (right)
      const symText = document.createElementNS(svgNS, "text");
      symText.setAttribute("x", "10");
      symText.setAttribute("y", "18");
      symText.setAttribute("class", "node-symbol");
      symText.textContent = v.simbolo;
      g.appendChild(symText);

      const tagText = document.createElementNS(svgNS, "text");
      tagText.setAttribute("x", String(nodeWidth - 10));
      tagText.setAttribute("y", "18");
      tagText.setAttribute("text-anchor", "end");
      tagText.setAttribute("class", "node-tag");
      tagText.textContent = isEn ? (isInput ? "INPUT" : "CALC") : (isInput ? "ENTRADA" : "CÁLCULO");
      g.appendChild(tagText);

      // Value + unit
      const valText = document.createElementNS(svgNS, "text");
      valText.setAttribute("x", "10");
      valText.setAttribute("y", "46");
      valText.setAttribute("class", "node-value");
      valText.textContent = `${valStr} ${unitLabel}`.trim();
      g.appendChild(valText);

      // Short description
      const descText = document.createElementNS(svgNS, "text");
      descText.setAttribute("x", "10");
      descText.setAttribute("y", "63");
      descText.setAttribute("class", "node-desc");
      const rawDesc = v.descripcion || "";
      descText.textContent = rawDesc.length > 26 ? rawDesc.substring(0, 25) + "…" : rawDesc;
      g.appendChild(descText);

      const activate = () => {
        this.selectedNodeId = n.id;
        nodesGroup.querySelectorAll(".dag-node").forEach((el) => {
          el.classList.toggle("node-selected", el.dataset.id === n.id);
        });
        if (this.onNodeClick) {
          this.onNodeClick(n.id, v, engine);
        }
      };

      g.addEventListener("mouseenter", () => {
        this.highlightNodeDependencies(n.id, edgeElements, nodesGroup);
      });
      g.addEventListener("mouseleave", () => {
        this.resetHighlights(edgeElements, nodesGroup);
      });
      g.addEventListener("click", activate);
      g.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          activate();
        }
      });

      nodesGroup.appendChild(g);
    });

    svg.appendChild(nodesGroup);
    this.container.appendChild(svg);
  }

  highlightNodeDependencies(nodeId, edgeElements, nodesGroup) {
    const connectedEdges = new Set();
    const connectedNodes = new Set([nodeId]);

    edgeElements.forEach((e) => {
      if (e.from === nodeId) {
        connectedNodes.add(e.to);
        connectedEdges.add(e);
      }
      if (e.to === nodeId) {
        connectedNodes.add(e.from);
        connectedEdges.add(e);
      }
    });

    nodesGroup.querySelectorAll(".dag-node").forEach((nodeEl) => {
      const id = nodeEl.dataset.id;
      nodeEl.classList.toggle("node-highlighted", connectedNodes.has(id));
      nodeEl.classList.toggle("node-dimmed", !connectedNodes.has(id));
    });

    edgeElements.forEach((e) => {
      const active = connectedEdges.has(e);
      e.path.classList.toggle("edge-highlighted", active);
      e.path.classList.toggle("edge-dimmed", !active);
      e.path.setAttribute("marker-end", active ? "url(#ecr-arrow-active)" : "url(#ecr-arrow-normal)");
    });
  }

  resetHighlights(edgeElements, nodesGroup) {
    nodesGroup.querySelectorAll(".dag-node").forEach((nodeEl) => {
      nodeEl.classList.remove("node-highlighted", "node-dimmed");
    });
    edgeElements.forEach((e) => {
      e.path.classList.remove("edge-highlighted", "edge-dimmed");
      e.path.setAttribute("marker-end", "url(#ecr-arrow-normal)");
    });
  }
}

if (typeof window !== "undefined") {
  window.DagRenderer = DagRenderer;
}
