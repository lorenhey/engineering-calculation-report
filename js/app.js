/**
 * engineering-calculation-report (ECR) — Web Application Controller
 * Manages theme switching (System/Dark/Light), reactive parameter inputs,
 * calculation memorandum rendering, DAG inspection, YAML editing, and exports.
 * Dedicated to the Public Domain under CC0 1.0 Universal.
 */

document.addEventListener("DOMContentLoaded", () => {
  /* ------------------------------------------------------------------------
     THEME CONTROLLER (Default: System; Classic Black/White Dark & Light)
     ------------------------------------------------------------------------ */
  const THEME_STORAGE_KEY = "ecr-theme-mode";
  const themeButtons = document.querySelectorAll("[data-theme-choice]");
  const systemDarkQuery = window.matchMedia("(prefers-color-scheme: dark)");

  function getSavedThemeMode() {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "light" || saved === "dark" || saved === "system") {
        return saved;
      }
    } catch (_) {
      // Ignore storage restrictions
    }
    return "system";
  }

  function applyTheme(mode, persist = false) {
    const resolved =
      mode === "system" ? (systemDarkQuery.matches ? "dark" : "light") : mode;

    document.documentElement.dataset.themeMode = mode;
    document.documentElement.dataset.theme = resolved;
    document.documentElement.style.colorScheme = resolved;

    if (persist) {
      try {
        if (mode === "system") {
          localStorage.removeItem(THEME_STORAGE_KEY);
        } else {
          localStorage.setItem(THEME_STORAGE_KEY, mode);
        }
      } catch (_) {
        // Ignore storage restrictions
      }
    }

    themeButtons.forEach((btn) => {
      const isCurrent = btn.dataset.themeChoice === mode;
      btn.classList.toggle("active", isCurrent);
      btn.setAttribute("aria-pressed", String(isCurrent));
    });
  }

  themeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyTheme(btn.dataset.themeChoice, true);
    });
  });

  if (typeof systemDarkQuery.addEventListener === "function") {
    systemDarkQuery.addEventListener("change", () => {
      if ((document.documentElement.dataset.themeMode || "system") === "system") {
        applyTheme("system", false);
      }
    });
  }

  applyTheme(getSavedThemeMode(), false);

  /* ------------------------------------------------------------------------
     APPLICATION STATE & DOM REFERENCES
     ------------------------------------------------------------------------ */
  let currentPresetKey = "mechanical_torsion";
  let activeProject = JSON.parse(JSON.stringify(ECR_PRESETS[currentPresetKey]));
  let engine = new EcrEngine(activeProject);
  let dagRenderer = null;

  const presetSelect = document.getElementById("preset-select");
  const quickInputsContainer = document.getElementById("quick-inputs-container");
  const reportContainer = document.getElementById("report-view-container");
  const dagContainer = document.getElementById("dag-canvas-container");
  const dagSummary = document.getElementById("dag-summary-bar");
  const nodeDetailPanel = document.getElementById("dag-node-detail");
  const yamlEditorTextarea = document.getElementById("yaml-editor-textarea");
  const yamlStatusEl = document.getElementById("yaml-status");
  const btnCalculateYaml = document.getElementById("btn-calculate-yaml");
  const btnRestoreYaml = document.getElementById("btn-restore-yaml");
  const variablesTableBody = document.getElementById("variables-table-body");
  const checksSummaryEl = document.getElementById("checks-summary-badge");

  // Initialize DAG Renderer
  if (dagContainer) {
    dagRenderer = new DagRenderer(dagContainer);
    dagRenderer.onNodeClick = (nodeId, v, eng) => {
      showNodeDetail(nodeId, v, eng);
    };
  }

  // Populate presets dropdown
  if (presetSelect) {
    presetSelect.innerHTML = "";
    Object.keys(ECR_PRESETS).forEach((key) => {
      const p = ECR_PRESETS[key];
      const opt = document.createElement("option");
      opt.value = key;
      const stdShort = p.standard.split("/")[0].trim();
      opt.textContent = p.title.includes(stdShort) ? p.title : `${p.title} (${stdShort})`;
      if (key === currentPresetKey) opt.selected = true;
      presetSelect.appendChild(opt);
    });

    presetSelect.addEventListener("change", (e) => {
      loadPreset(e.target.value);
    });
  }

  // Navigation Tabs
  const tabButtons = document.querySelectorAll(".nav-tab-btn");
  const tabPanes = document.querySelectorAll(".tab-pane");

  function activateTab(targetId) {
    tabButtons.forEach((b) => {
      const active = b.dataset.tab === targetId;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", String(active));
    });
    tabPanes.forEach((p) => {
      const active = p.id === targetId;
      p.classList.toggle("active", active);
      p.hidden = !active;
    });
    if (targetId === "tab-dag" && dagRenderer && engine) {
      dagRenderer.render(engine);
    }
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activateTab(btn.dataset.tab);
    });
  });

  // Action Buttons
  document.getElementById("btn-print-report")?.addEventListener("click", () => {
    activateTab("tab-memoria");
    window.print();
  });

  document.getElementById("btn-export-yaml")?.addEventListener("click", () => {
    exportYamlFile();
  });

  document.getElementById("btn-export-latex")?.addEventListener("click", () => {
    exportLatexFile();
  });

  document.getElementById("btn-reset-preset")?.addEventListener("click", () => {
    loadPreset(currentPresetKey);
  });

  if (btnCalculateYaml) {
    btnCalculateYaml.addEventListener("click", () => {
      parseAndRunYaml();
    });
  }

  if (btnRestoreYaml) {
    btnRestoreYaml.addEventListener("click", () => {
      syncYamlEditor();
      setYamlStatus("Definición sincronizada con el modelo activo.", "info");
    });
  }

  /* ------------------------------------------------------------------------
     CORE CALCULATION & REACTIVE RENDERING
     ------------------------------------------------------------------------ */
  function loadPreset(presetKey) {
    if (!ECR_PRESETS[presetKey]) return;
    currentPresetKey = presetKey;
    activeProject = JSON.parse(JSON.stringify(ECR_PRESETS[presetKey]));
    engine = new EcrEngine(activeProject);
    if (nodeDetailPanel) nodeDetailPanel.innerHTML = "";
    if (dagRenderer) dagRenderer.selectedNodeId = null;
    recalculateAll();
    syncYamlEditor();
    setYamlStatus("", "");
  }

  function recalculateAll() {
    engine.calculate();
    renderQuickInputs();
    renderReportView();
    renderVariablesTable();
    updateChecksSummary();
    renderDagSection();
  }

  function recalculateWithoutRebuildingInputs() {
    engine.calculate();
    renderReportView();
    renderVariablesTable();
    updateChecksSummary();
    renderDagSection();
    syncYamlEditor();
  }

  function renderDagSection() {
    if (dagSummary) {
      const nodeCount = engine.graph.nodes.length;
      const edgeCount = engine.graph.edges.length;
      const orderText =
        engine.executionOrder.length > 0
          ? engine.executionOrder
              .map((eqId) => engine.equations[eqId]?.output_var || eqId)
              .join(" → ")
          : "—";
      dagSummary.innerHTML = `
        <span><strong>Nodos:</strong> ${nodeCount}</span>
        <span><strong>Aristas:</strong> ${edgeCount}</span>
        <span><strong>Orden topológico (Kahn):</strong> <code>${escapeHtml(orderText)}</code></span>
      `;
    }
    if (dagRenderer) {
      dagRenderer.render(engine);
      if (dagRenderer.selectedNodeId && engine.variables[dagRenderer.selectedNodeId]) {
        showNodeDetail(
          dagRenderer.selectedNodeId,
          engine.variables[dagRenderer.selectedNodeId],
          engine
        );
      }
    }
  }

  /* ------------------------------------------------------------------------
     LEFT PARAMETER SIDEBAR (NATIVE CONTROLS)
     ------------------------------------------------------------------------ */
  function renderQuickInputs() {
    if (!quickInputsContainer) return;
    quickInputsContainer.innerHTML = "";

    const inputs = Object.values(engine.variables).filter((v) => v.tipo === "entrada");

    inputs.forEach((v) => {
      const row = document.createElement("div");
      row.className = "param-row";

      const uInfo = UnitRegistry.getUnitInfo(v.unidad);
      const unitLabel = uInfo.label && uInfo.label !== "—" ? uInfo.label : "adim.";
      const inputId = `input-${v.simbolo}`;

      row.innerHTML = `
        <div class="param-label-row">
          <label for="${escapeHtml(inputId)}" class="param-symbol">${MathFormatter.formatSymbolHtml(v.simbolo)}</label>
          <span class="param-code">${escapeHtml(v.simbolo)}</span>
        </div>
        <div class="param-desc">${escapeHtml(v.descripcion)}</div>
        <div class="param-control">
          <input
            type="number"
            step="any"
            class="param-input"
            id="${escapeHtml(inputId)}"
            value="${v.current_value !== null ? v.current_value : ""}"
          >
          <span class="param-unit">${escapeHtml(unitLabel)}</span>
        </div>
        ${v.fuente ? `<div class="param-source">Fuente: ${escapeHtml(v.fuente)}</div>` : ""}
      `;

      const numInput = row.querySelector(".param-input");
      numInput.addEventListener("input", (e) => {
        const val = parseFloat(e.target.value);
        if (!Number.isNaN(val)) {
          engine.setVariableValue(v.simbolo, val);
          recalculateWithoutRebuildingInputs();
        }
      });

      quickInputsContainer.appendChild(row);
    });
  }

  /* ------------------------------------------------------------------------
     FORMAL CALCULATION MEMORANDUM VIEW
     ------------------------------------------------------------------------ */
  function renderReportView() {
    if (!reportContainer) return;

    const p = engine.project;
    const hasErrors = engine.errors.length > 0;
    const hasChecks = engine.checks.length > 0;
    const allChecksPass = !hasErrors && hasChecks && engine.checks.every((c) => c.is_pass);

    const statusText = hasErrors
      ? "ERROR DE CÁLCULO"
      : !hasChecks
        ? "SIN VERIFICACIONES"
        : allChecksPass
          ? "CONFORME"
          : "NO CONFORME";
    const statusClass = hasErrors
      ? "status-fail"
      : allChecksPass
        ? "status-pass"
        : hasChecks
          ? "status-fail"
          : "";

    const errorBlock = hasErrors
      ? `
        <div class="memo-error-box" role="alert">
          <strong>Errores detectados durante la evaluación:</strong>
          <ul>
            ${engine.errors.map((e) => `<li>${escapeHtml(e)}</li>`).join("")}
          </ul>
        </div>
      `
      : "";

    const warningBlock =
      engine.warnings.length > 0
        ? `
          <div class="memo-warning-box">
            <strong>Advertencias dimensionales:</strong>
            <ul>
              ${engine.warnings.map((w) => `<li>${escapeHtml(w)}</li>`).join("")}
            </ul>
          </div>
        `
        : "";

    const inputVars = Object.values(engine.variables).filter((v) => v.tipo === "entrada");

    const html = `
      <article class="memo-sheet" id="printable-memorandum">
        <!-- CAJETÍN DE ENCABEZADO TÉCNICO -->
        <div class="table-scroll">
        <table class="title-block-table" aria-label="Metadatos del documento">
          <tbody>
            <tr>
              <td class="tb-org" rowspan="3" colspan="2">
                <div class="tb-doc-type">MEMORIA DE CÁLCULO DE INGENIERÍA</div>
                <div class="tb-title">${escapeHtml(p.title)}</div>
                <div class="tb-subtitle">${escapeHtml(p.organization || "Engineering Calculation Report")}</div>
              </td>
              <th scope="row">Código</th>
              <td class="mono-cell">ECR-${escapeHtml((p.id || "CALC").toUpperCase())}</td>
            </tr>
            <tr>
              <th scope="row">Revisión</th>
              <td class="mono-cell">${escapeHtml(p.revision || "Rev. 00")}</td>
            </tr>
            <tr>
              <th scope="row">Fecha</th>
              <td class="mono-cell">${escapeHtml(p.date || "—")}</td>
            </tr>
            <tr>
              <th scope="row">Proyecto</th>
              <td>${escapeHtml(p.project || "—")}</td>
              <th scope="row">Disciplina</th>
              <td>${escapeHtml(p.discipline || "—")}</td>
            </tr>
            <tr>
              <th scope="row">Norma / Criterio</th>
              <td>${escapeHtml(p.standard || "—")}</td>
              <th scope="row">Estado</th>
              <td class="tb-status ${statusClass}">${statusText}</td>
            </tr>
          </tbody>
        </table>
        </div>

        <p class="memo-abstract">${escapeHtml(p.description || "")}</p>

        ${errorBlock}
        ${warningBlock}

        <!-- 1. HIPÓTESIS Y SUPUESTOS -->
        <section class="memo-section">
          <h2>1. Hipótesis y supuestos de cálculo</h2>
          ${
            (p.assumptions || []).length > 0
              ? `
                <table class="memo-table assumptions-table">
                  <thead>
                    <tr>
                      <th style="width: 10%;">Código</th>
                      <th>Descripción del supuesto</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${p.assumptions
                      .map(
                        (a) => `
                        <tr>
                          <td class="mono-cell"><strong>${escapeHtml(a.id)}</strong></td>
                          <td>${escapeHtml(a.desc)}</td>
                        </tr>
                      `
                      )
                      .join("")}
                  </tbody>
                </table>
              `
              : `<p class="muted-note">No se declararon hipótesis explícitas en esta definición.</p>`
          }
        </section>

        <!-- 2. PARÁMETROS DE ENTRADA -->
        <section class="memo-section">
          <h2>2. Parámetros y datos nominales de entrada</h2>
          <div class="table-scroll">
            <table class="memo-table">
              <thead>
                <tr>
                  <th>Símbolo</th>
                  <th>Descripción del parámetro</th>
                  <th class="num-col">Valor</th>
                  <th>Unidad</th>
                  <th class="num-col">Valor SI base</th>
                  <th>Fuente / Trazabilidad</th>
                </tr>
              </thead>
              <tbody>
                ${inputVars
                  .map((v) => {
                    const uInfo = UnitRegistry.getUnitInfo(v.unidad);
                    const uLbl = uInfo.label || v.unidad || "—";
                    const siLbl = uInfo.baseLabel || "";
                    const siDisplay =
                      v.si_value !== null && v.si_value !== undefined
                        ? `${formatEngineeringNumberHtml(v.si_value, 4)}${siLbl && siLbl !== "—" ? " " + escapeHtml(siLbl) : ""}`
                        : "—";
                    return `
                      <tr>
                        <td class="sym-cell">${MathFormatter.formatSymbolHtml(v.simbolo)} <span class="sym-raw">(${escapeHtml(v.simbolo)})</span></td>
                        <td>${escapeHtml(v.descripcion)}</td>
                        <td class="num-cell">${formatEngineeringNumberHtml(v.current_value, 4)}</td>
                        <td class="unit-cell">${escapeHtml(uLbl)}</td>
                        <td class="num-cell muted-num">${siDisplay}</td>
                        <td class="source-cell">${escapeHtml(v.fuente || "Dato de proyecto")}</td>
                      </tr>
                    `;
                  })
                  .join("")}
              </tbody>
            </table>
          </div>
        </section>

        <!-- 3. DESARROLLO ANALÍTICO Y SUSTITUCIÓN NUMÉRICA -->
        <section class="memo-section">
          <h2>3. Desarrollo analítico y sustitución numérica</h2>
          <p class="section-lead">
            Evaluación en orden topológico libre de ciclos (algoritmo de Kahn) con normalización interna al Sistema Internacional (SI).
          </p>
          <div class="equations-list">
            ${engine.executionOrder
              .map((eqId, idx) => {
                const eq = engine.equations[eqId];
                const outVar = engine.variables[eq.output_var];
                const uInfo = UnitRegistry.getUnitInfo(outVar.unidad);
                const unitLabel = uInfo.label && uInfo.label !== "—" ? uInfo.label : "";
                const baseLabel = uInfo.baseLabel && uInfo.baseLabel !== "—" ? uInfo.baseLabel : "";
                const showSiEquiv =
                  Math.abs(uInfo.factor - 1.0) > 1e-12 &&
                  outVar.si_value !== null &&
                  outVar.si_value !== undefined;
                const formulaHtml = eq.html_formula
                  ? eq.html_formula
                  : MathFormatter.formatExpressionHtml(eq.expresion);

                return `
                  <div class="eq-block">
                    <div class="eq-block-head">
                      <span class="eq-step">3.${idx + 1}</span>
                      <span class="eq-title">${escapeHtml(eq.nombre || eq.id)}</span>
                      <span class="eq-target-id">Salida: <code>${escapeHtml(outVar.simbolo)}</code></span>
                    </div>
                    <dl class="eq-derivation">
                      <div class="eq-row">
                        <dt>Fórmula</dt>
                        <dd class="math-line math-symbolic">${formulaHtml}</dd>
                      </div>
                      ${
                        eq.substitution_html
                          ? `
                            <div class="eq-row">
                              <dt>Sustitución</dt>
                              <dd class="math-line math-subst">${eq.substitution_html.declared}</dd>
                            </div>
                          `
                          : ""
                      }
                      ${
                        eq.substitution_html && eq.substitution_html.si
                          ? `
                            <div class="eq-row">
                              <dt>En SI base</dt>
                              <dd class="math-line math-subst-si">${eq.substitution_html.si}</dd>
                            </div>
                          `
                          : ""
                      }
                      <div class="eq-row eq-row-result">
                        <dt>Resultado</dt>
                        <dd class="math-line math-result">
                          <strong>${MathFormatter.formatSymbolHtml(outVar.simbolo)} = ${formatEngineeringNumberHtml(outVar.current_value, 4)}${unitLabel ? ` <span class="m-unit">${escapeHtml(unitLabel)}</span>` : ""}</strong>
                          ${
                            showSiEquiv
                              ? `<span class="si-equiv">(${formatEngineeringNumberHtml(outVar.si_value, 4)}${baseLabel ? " " + escapeHtml(baseLabel) : ""} SI)</span>`
                              : ""
                          }
                        </dd>
                      </div>
                    </dl>
                  </div>
                `;
              })
              .join("")}
          </div>
        </section>

        <!-- 4. VERIFICACIONES DE DISEÑO -->
        <section class="memo-section">
          <h2>4. Verificación de criterios de diseño y margen de seguridad</h2>
          ${
            hasChecks
              ? `
                <div class="table-scroll">
                  <table class="memo-table checks-table">
                    <thead>
                      <tr>
                        <th>Criterio y referencia</th>
                        <th>Comparación evaluada</th>
                        <th class="num-col">Margen</th>
                        <th class="num-col">Factor FS</th>
                        <th>Dictamen</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${engine.checks
                        .map((chk) => {
                          const lhsUnit = chk.lhs_unit && chk.lhs_unit !== "—" ? ` ${escapeHtml(chk.lhs_unit)}` : "";
                          const rhsUnit = chk.rhs_unit_label && chk.rhs_unit_label !== "—" ? ` ${escapeHtml(chk.rhs_unit_label)}` : "";
                          const marginStr = Number.isFinite(chk.margin_pct)
                            ? `${chk.margin_pct >= 0 ? "+" : ""}${chk.margin_pct.toFixed(1).replace(".", ",")} %`
                            : "—";
                          const sfStr =
                            chk.safety_factor !== null && Number.isFinite(chk.safety_factor)
                              ? chk.safety_factor.toFixed(2).replace(".", ",")
                              : "—";
                          const opHtml = MathFormatter.formatOperatorHtml(chk.op);
                          return `
                            <tr>
                              <td>
                                <div class="chk-desc">${escapeHtml(chk.descripcion)}</div>
                                <div class="chk-norm">Referencia: ${escapeHtml(chk.norma || p.standard || "Criterio de proyecto")}</div>
                              </td>
                              <td class="math-cell">
                                ${MathFormatter.formatSymbolHtml(chk.lhs_var)} = ${formatEngineeringNumberHtml(chk.lhs_val, 3)}${lhsUnit}
                                ${opHtml}
                                ${chk.rhs_var ? MathFormatter.formatSymbolHtml(chk.rhs_var) + " = " : ""}${formatEngineeringNumberHtml(chk.rhs_eval, 3)}${rhsUnit}
                              </td>
                              <td class="num-cell ${chk.is_pass ? "status-pass" : "status-fail"}">${marginStr}</td>
                              <td class="num-cell ${chk.is_pass ? "status-pass" : "status-fail"}">${sfStr}</td>
                              <td class="verdict-cell ${chk.is_pass ? "status-pass" : "status-fail"}">
                                <strong>${chk.status}</strong>
                              </td>
                            </tr>
                          `;
                        })
                        .join("")}
                    </tbody>
                  </table>
                </div>
              `
              : `<p class="muted-note">No se definieron criterios de verificación para este cálculo.</p>`
          }
        </section>

        <!-- 5. CONCLUSIÓN TÉCNICA -->
        <section class="memo-section">
          <h2>5. Conclusión técnica</h2>
          <div class="conclusion-block">
            <p>
              ${
                hasErrors
                  ? "No es posible emitir dictamen de conformidad debido a errores en la evaluación del grafo o las expresiones."
                  : allChecksPass
                    ? `Todas las verificaciones declaradas cumplen los criterios establecidos bajo <strong>${escapeHtml(p.standard || "las normas de diseño")}</strong> para las condiciones nominales ingresadas. Cada valor mostrado proviene directamente del modelo computacional vigente.`
                    : `Al menos una verificación resulta <strong>NO CONFORME</strong> respecto de <strong>${escapeHtml(p.standard || "los criterios de diseño")}</strong>. Corresponde revisar parámetros geométricos, condiciones de operación o especificaciones de material antes de aprobar el diseño.`
              }
            </p>
          </div>
        </section>

        <!-- 6. CUADRO DE REVISIÓN Y FIRMAS -->
        <section class="memo-section signatures-section">
          <h2>6. Control de emisión</h2>
          <div class="table-scroll">
          <table class="signatures-table">
            <thead>
              <tr>
                <th>Elaboró</th>
                <th>Revisó</th>
                <th>Aprobó</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <div class="sig-space"></div>
                  <div class="sig-name">${escapeHtml(p.author || "Responsable de cálculo")}</div>
                </td>
                <td>
                  <div class="sig-space"></div>
                  <div class="sig-name">${escapeHtml(p.reviewer || "Revisión técnica")}</div>
                </td>
                <td>
                  <div class="sig-space"></div>
                  <div class="sig-name">${escapeHtml(p.approver || "Aprobación de proyecto")}</div>
                </td>
              </tr>
            </tbody>
          </table>
          </div>
        </section>
      </article>
    `;

    reportContainer.innerHTML = html;
  }

  /* ------------------------------------------------------------------------
     VARIABLES & SI UNITS TABLE VIEW
     ------------------------------------------------------------------------ */
  function renderVariablesTable() {
    if (!variablesTableBody) return;
    variablesTableBody.innerHTML = "";

    Object.values(engine.variables).forEach((v) => {
      const isInput = v.tipo === "entrada";
      const uInfo = UnitRegistry.getUnitInfo(v.unidad);
      const uLbl = uInfo.label || v.unidad || "—";
      const baseLbl = uInfo.baseLabel && uInfo.baseLabel !== "—" ? ` ${uInfo.baseLabel}` : "";

      const eqSource = !isInput
        ? Object.values(engine.equations).find((e) => e.output_var === v.simbolo)
        : null;
      const traceability = isInput
        ? v.fuente || "Dato de entrada"
        : eqSource
          ? `Ecuación: ${eqSource.nombre || eqSource.id}`
          : "Calculada";

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td class="kind-cell">${isInput ? "Entrada" : "Calculada"}</td>
        <td class="mono-cell"><code>${escapeHtml(v.simbolo)}</code></td>
        <td>${escapeHtml(v.descripcion)}</td>
        <td class="num-cell">${formatEngineeringNumberHtml(v.current_value, 4)}</td>
        <td class="unit-cell">${escapeHtml(uLbl)}</td>
        <td class="num-cell muted-num">${formatEngineeringNumberHtml(v.si_value, 4)}${escapeHtml(baseLbl)}</td>
        <td class="mono-cell dim-cell">[${uInfo.dim.join(", ")}]</td>
        <td class="source-cell">${escapeHtml(traceability)}</td>
      `;
      variablesTableBody.appendChild(tr);
    });
  }

  function updateChecksSummary() {
    if (!checksSummaryEl) return;
    if (engine.errors.length > 0) {
      checksSummaryEl.textContent = `Error (${engine.errors.length})`;
      checksSummaryEl.className = "toolbar-status status-fail";
      return;
    }
    const passes = engine.checks.filter((c) => c.is_pass).length;
    const total = engine.checks.length;
    checksSummaryEl.textContent =
      total === 0
        ? "Sin verificaciones"
        : passes === total
          ? `${passes}/${total} conforme`
          : `${passes}/${total} no conforme`;
    checksSummaryEl.className =
      passes === total && total > 0
        ? "toolbar-status status-pass"
        : "toolbar-status status-fail";
  }

  /* ------------------------------------------------------------------------
     DAG NODE INSPECTOR
     ------------------------------------------------------------------------ */
  function showNodeDetail(nodeId, v, eng) {
    if (!nodeDetailPanel) return;
    const isInput = v.tipo === "entrada";
    const uInfo = UnitRegistry.getUnitInfo(v.unidad);
    const unitLabel = uInfo.label && uInfo.label !== "—" ? uInfo.label : "adimensional";
    const baseLabel = uInfo.baseLabel && uInfo.baseLabel !== "—" ? uInfo.baseLabel : "adimensional";
    const eq = Object.values(eng.equations).find((e) => e.output_var === nodeId);

    const upstream = eng.graph.edges.filter((e) => e.to === nodeId).map((e) => e.from);
    const downstream = eng.graph.edges.filter((e) => e.from === nodeId).map((e) => e.to);

    nodeDetailPanel.innerHTML = `
      <section class="node-inspector" aria-label="Inspector de variable">
        <div class="inspector-head">
          <h3>Variable: ${MathFormatter.formatSymbolHtml(v.simbolo)} (<code>${escapeHtml(v.simbolo)}</code>) — ${isInput ? "Entrada" : "Calculada"}</h3>
          <button type="button" class="btn-tool btn-compact" id="btn-close-inspector">Cerrar</button>
        </div>
        <dl class="inspector-dl">
          <dt>Descripción</dt>
          <dd>${escapeHtml(v.descripcion || "—")}</dd>
          <dt>Valor actual</dt>
          <dd class="mono-cell"><strong>${formatEngineeringNumberHtml(v.current_value, 4)}</strong> ${escapeHtml(unitLabel)}</dd>
          <dt>Equivalente SI</dt>
          <dd class="mono-cell">${formatEngineeringNumberHtml(v.si_value, 4)} ${escapeHtml(baseLabel)} &nbsp;|&nbsp; Dimensión [L, M, T, &Theta;] = [${uInfo.dim.join(", ")}]</dd>
          ${
            eq
              ? `
                <dt>Ecuación</dt>
                <dd>${escapeHtml(eq.nombre || eq.id)}: <span class="math-inline">${eq.html_formula || MathFormatter.formatExpressionHtml(eq.expresion)}</span></dd>
              `
              : `
                <dt>Fuente</dt>
                <dd>${escapeHtml(v.fuente || "Dato de proyecto")}</dd>
              `
          }
          <dt>Depende de</dt>
          <dd class="mono-cell">${upstream.length > 0 ? upstream.map(escapeHtml).join(", ") : "Ninguna (variable raíz)"}</dd>
          <dt>Alimenta a</dt>
          <dd class="mono-cell">${downstream.length > 0 ? downstream.map(escapeHtml).join(", ") : "Ninguna (variable terminal)"}</dd>
        </dl>
      </section>
    `;

    document.getElementById("btn-close-inspector")?.addEventListener("click", () => {
      nodeDetailPanel.innerHTML = "";
      if (dagRenderer) {
        dagRenderer.selectedNodeId = null;
        dagRenderer.render(engine);
      }
    });
  }

  /* ------------------------------------------------------------------------
     YAML SERIALIZER, PARSER & EXPORTS
     ------------------------------------------------------------------------ */
  function setYamlStatus(message, kind) {
    if (!yamlStatusEl) return;
    if (!message) {
      yamlStatusEl.textContent = "";
      yamlStatusEl.className = "yaml-status";
      yamlStatusEl.hidden = true;
      return;
    }
    yamlStatusEl.hidden = false;
    yamlStatusEl.textContent = message;
    yamlStatusEl.className = `yaml-status yaml-status-${kind}`;
  }

  function syncYamlEditor() {
    if (!yamlEditorTextarea) return;
    yamlEditorTextarea.value = dumpProjectYaml(engine.project);
  }

  function yamlQuote(str) {
    return `"${String(str ?? "").replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
  }

  function dumpProjectYaml(obj) {
    let out = "# Especificación declarativa — engineering-calculation-report\n";
    out += `id: ${yamlQuote(obj.id)}\n`;
    out += `title: ${yamlQuote(obj.title)}\n`;
    out += `discipline: ${yamlQuote(obj.discipline)}\n`;
    out += `standard: ${yamlQuote(obj.standard)}\n`;
    out += `organization: ${yamlQuote(obj.organization || "")}\n`;
    out += `author: ${yamlQuote(obj.author || "")}\n`;
    out += `reviewer: ${yamlQuote(obj.reviewer || "")}\n`;
    out += `approver: ${yamlQuote(obj.approver || "")}\n`;
    out += `project: ${yamlQuote(obj.project || "")}\n`;
    out += `revision: ${yamlQuote(obj.revision || "")}\n`;
    out += `date: ${yamlQuote(obj.date || "")}\n`;
    out += `description: ${yamlQuote(obj.description || "")}\n\n`;

    out += "assumptions:\n";
    (obj.assumptions || []).forEach((a) => {
      out += `  - id: ${yamlQuote(a.id)}\n`;
      out += `    desc: ${yamlQuote(a.desc)}\n`;
    });

    out += "\nvariables:\n";
    (obj.variables || []).forEach((v) => {
      out += `  - id: ${yamlQuote(v.id)}\n`;
      out += `    simbolo: ${yamlQuote(v.simbolo)}\n`;
      out += `    descripcion: ${yamlQuote(v.descripcion)}\n`;
      out += `    tipo: ${yamlQuote(v.tipo)}\n`;
      if (v.tipo === "entrada") {
        const val = v.valor !== undefined ? v.valor : engine.variables[v.simbolo]?.current_value;
        out += `    valor: ${val}\n`;
      }
      out += `    unidad: ${yamlQuote(v.unidad)}\n`;
      if (v.fuente) out += `    fuente: ${yamlQuote(v.fuente)}\n`;
    });

    out += "\nequations:\n";
    (obj.equations || []).forEach((eq) => {
      out += `  - id: ${yamlQuote(eq.id)}\n`;
      out += `    nombre: ${yamlQuote(eq.nombre)}\n`;
      if (eq.latex_formula) out += `    latex_formula: ${yamlQuote(eq.latex_formula)}\n`;
      out += `    expresion: ${yamlQuote(eq.expresion)}\n`;
      out += `    output_var: ${yamlQuote(eq.output_var)}\n`;
      out += `    output_unit: ${yamlQuote(eq.output_unit)}\n`;
    });

    out += "\nchecks:\n";
    (obj.checks || []).forEach((c) => {
      out += `  - id: ${yamlQuote(c.id)}\n`;
      out += `    descripcion: ${yamlQuote(c.descripcion)}\n`;
      out += `    lhs_var: ${yamlQuote(c.lhs_var)}\n`;
      out += `    op: ${yamlQuote(c.op)}\n`;
      if (c.rhs_var) out += `    rhs_var: ${yamlQuote(c.rhs_var)}\n`;
      if (c.rhs_val !== undefined) out += `    rhs_val: ${c.rhs_val}\n`;
      if (c.rhs_unit) out += `    rhs_unit: ${yamlQuote(c.rhs_unit)}\n`;
      if (c.norma) out += `    norma: ${yamlQuote(c.norma)}\n`;
    });

    return out;
  }

  function unquoteYamlValue(raw) {
    const s = raw.trim();
    if (
      (s.startsWith('"') && s.endsWith('"') && s.length >= 2) ||
      (s.startsWith("'") && s.endsWith("'") && s.length >= 2)
    ) {
      return s
        .slice(1, -1)
        .replace(/\\"/g, '"')
        .replace(/\\\\/g, "\\");
    }
    return s;
  }

  function parseAndRunYaml() {
    if (!yamlEditorTextarea) return;
    const rawYaml = yamlEditorTextarea.value;
    try {
      const lines = rawYaml.split(/\r?\n/);
      const project = {
        id: "custom_project",
        title: "Proyecto personalizado YAML",
        discipline: "Ingeniería",
        standard: "Criterio de diseño",
        organization: "Engineering Calculation Report",
        author: "Autor del cálculo",
        reviewer: "Revisión técnica",
        approver: "Aprobación",
        project: "Cálculo declarativo",
        revision: "Rev. 00",
        date: new Date().toISOString().split("T")[0],
        description: "",
        assumptions: [],
        variables: [],
        equations: [],
        checks: []
      };

      const scalarKeys = new Set([
        "id",
        "title",
        "discipline",
        "standard",
        "organization",
        "author",
        "reviewer",
        "approver",
        "project",
        "revision",
        "date",
        "description"
      ]);
      const numericItemKeys = new Set(["valor", "rhs_val"]);

      let currentSection = null;
      let currentItem = null;

      lines.forEach((rawLine) => {
        const trimmed = rawLine.trim();
        if (!trimmed || trimmed.startsWith("#")) return;

        const isIndented = rawLine.startsWith(" ") || rawLine.startsWith("\t");

        if (!isIndented) {
          if (trimmed === "assumptions:") {
            currentSection = "assumptions";
            currentItem = null;
            return;
          }
          if (trimmed === "variables:") {
            currentSection = "variables";
            currentItem = null;
            return;
          }
          if (trimmed === "equations:") {
            currentSection = "equations";
            currentItem = null;
            return;
          }
          if (trimmed === "checks:") {
            currentSection = "checks";
            currentItem = null;
            return;
          }

          const colonIdx = trimmed.indexOf(":");
          if (colonIdx > 0) {
            const key = trimmed.slice(0, colonIdx).trim();
            const val = unquoteYamlValue(trimmed.slice(colonIdx + 1));
            if (scalarKeys.has(key)) {
              project[key] = val;
            }
          }
          return;
        }

        if (trimmed.startsWith("- ") && currentSection) {
          const rest = trimmed.slice(2).trim();
          const colonIdx = rest.indexOf(":");
          currentItem = {};
          if (colonIdx > 0) {
            const k = rest.slice(0, colonIdx).trim();
            let v = unquoteYamlValue(rest.slice(colonIdx + 1));
            if (numericItemKeys.has(k) && v !== "" && !Number.isNaN(Number(v))) {
              v = Number(v);
            }
            currentItem[k] = v;
          }
          project[currentSection].push(currentItem);
          return;
        }

        if (currentItem) {
          const colonIdx = trimmed.indexOf(":");
          if (colonIdx > 0) {
            const k = trimmed.slice(0, colonIdx).trim();
            let v = unquoteYamlValue(trimmed.slice(colonIdx + 1));
            if (numericItemKeys.has(k) && v !== "" && !Number.isNaN(Number(v))) {
              v = Number(v);
            }
            currentItem[k] = v;
          }
        }
      });

      if (project.variables.length === 0) {
        setYamlStatus("El YAML no contiene variables declaradas en la sección 'variables:'.", "error");
        return;
      }

      // Preserve html_formula from active preset when equation ids and expressions match
      const origEqMap = {};
      (activeProject.equations || []).forEach((eq) => {
        origEqMap[eq.id] = eq;
      });
      project.equations.forEach((eq) => {
        if (!eq.html_formula && origEqMap[eq.id] && origEqMap[eq.id].expresion === eq.expresion) {
          eq.html_formula = origEqMap[eq.id].html_formula;
        }
      });

      const nextEngine = new EcrEngine(project);
      const ok = nextEngine.calculate();
      activeProject = project;
      engine = nextEngine;
      recalculateAll();

      if (!ok) {
        setYamlStatus(`Error de evaluación: ${engine.errors.join(" | ")}`, "error");
      } else {
        const eqN = engine.executionOrder.length;
        const chkN = engine.checks.length;
        const eqLbl = eqN === 1 ? "ecuación" : "ecuaciones";
        const chkLbl = chkN === 1 ? "verificación" : "verificaciones";
        setYamlStatus(
          `Modelo YAML evaluado correctamente (${eqN} ${eqLbl}, ${chkN} ${chkLbl}).`,
          "ok"
        );
      }
    } catch (err) {
      setYamlStatus(`Error al interpretar YAML: ${err.message}`, "error");
    }
  }

  function downloadTextFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function exportYamlFile() {
    const yamlStr = dumpProjectYaml(engine.project);
    downloadTextFile(
      `memoria_calculo_${engine.project.id || "ecr"}.yaml`,
      yamlStr,
      "text/yaml;charset=utf-8"
    );
  }

  function exportLatexFile() {
    const p = engine.project;
    let tex = `% Memoria de Cálculo generada por engineering-calculation-report\n`;
    tex += `\\documentclass[11pt,a4paper]{article}\n`;
    tex += `\\usepackage[utf8]{inputenc}\n`;
    tex += `\\usepackage[spanish]{babel}\n`;
    tex += `\\usepackage{amsmath,amssymb,booktabs}\n`;
    tex += `\\title{${p.title}}\n`;
    tex += `\\author{${p.author || ""}}\n`;
    tex += `\\date{${p.date || ""}}\n`;
    tex += `\\begin{document}\n\\maketitle\n\n`;

    if ((p.assumptions || []).length > 0) {
      tex += `\\section{Hipótesis y supuestos}\n\\begin{itemize}\n`;
      p.assumptions.forEach((a) => {
        tex += `  \\item[${a.id}] ${a.desc}\n`;
      });
      tex += `\\end{itemize}\n\n`;
    }

    tex += `\\section{Parámetros de entrada}\n\\begin{tabular}{llrl}\n\\toprule\n`;
    tex += `Símbolo & Descripción & Valor & Unidad \\\\\n\\midrule\n`;
    Object.values(engine.variables)
      .filter((v) => v.tipo === "entrada")
      .forEach((v) => {
        const uLbl = UnitRegistry.getUnitInfo(v.unidad).label || v.unidad;
        tex += `${v.simbolo.replace(/_/g, "\\_")} & ${v.descripcion} & ${formatEngineeringNumber(v.current_value, 4)} & ${uLbl} \\\\\n`;
      });
    tex += `\\bottomrule\n\\end{tabular}\n\n`;

    tex += `\\section{Desarrollo analítico}\n`;
    engine.executionOrder.forEach((eqId) => {
      const eq = engine.equations[eqId];
      const outVar = engine.variables[eq.output_var];
      const uLbl = UnitRegistry.getUnitInfo(outVar.unidad).label || outVar.unidad;
      const formula = eq.latex_formula || eq.expresion;
      tex += `\\subsection{${eq.nombre || eq.id}}\n`;
      tex += `\\[ ${formula} \\]\n`;
      tex += `\\[ ${outVar.simbolo.replace(/_/g, "\\_")} = ${formatEngineeringNumber(outVar.current_value, 4)}\\;\\mathrm{${uLbl}} \\]\n\n`;
    });

    if (engine.checks.length > 0) {
      tex += `\\section{Verificaciones}\n\\begin{itemize}\n`;
      engine.checks.forEach((chk) => {
        const fs = chk.safety_factor !== null ? `, FS = ${chk.safety_factor.toFixed(2)}` : "";
        tex += `  \\item \\textbf{${chk.status}}: ${chk.descripcion} (Margen = ${chk.margin_pct.toFixed(1)}\\%${fs}).\n`;
      });
      tex += `\\end{itemize}\n`;
    }

    tex += `\\end{document}\n`;
    downloadTextFile(
      `memoria_calculo_${engine.project.id || "ecr"}.tex`,
      tex,
      "application/x-latex;charset=utf-8"
    );
  }

  /* ------------------------------------------------------------------------
     INITIALIZE
     ------------------------------------------------------------------------ */
  activateTab("tab-memoria");
  loadPreset(currentPresetKey);
});
