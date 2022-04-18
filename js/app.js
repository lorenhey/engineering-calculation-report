/**
 * engineering-calculation-report (ECR) — Web Application Controller (ES / EN)
 * Manages ES/EN language switching (default: Spanish), theme switching (System/Dark/Light),
 * reactive parameter inputs, calculation memorandum rendering, DAG inspection, YAML editing,
 * and YAML/LaTeX exports.
 * Dedicated to the Public Domain under CC0 1.0 Universal.
 */

document.addEventListener("DOMContentLoaded", () => {
  /* ------------------------------------------------------------------------
     BILINGUAL DICTIONARY (ES FIRST / EN SECOND, 100% OFFLINE)
     ------------------------------------------------------------------------ */
  const I18N = {
    es: {
      pageTitle: "engineering-calculation-report — Memorias de cálculo ejecutables",
      "header.tagline": "Memorias de cálculo ejecutables, consistencia dimensional SI y grafo de dependencias",
      "header.langLabel": "Idioma:",
      "header.themeLabel": "Tema:",
      "header.themeAria": "Tema visual",
      "theme.system": "Sistema",
      "theme.dark": "Oscuro",
      "theme.light": "Claro",
      "toolbar.project": "Proyecto:",
      "toolbar.calculating": "Calculando...",
      "toolbar.print": "Imprimir / PDF",
      "toolbar.exportYaml": "Exportar YAML",
      "toolbar.exportLatex": "Exportar LaTeX",
      "toolbar.reset": "Restablecer",
      "tabs.aria": "Vistas del cálculo",
      "tabs.memo": "Memoria de cálculo",
      "tabs.dag": "Grafo de dependencias (DAG)",
      "tabs.variables": "Variables y unidades SI",
      "tabs.yaml": "Definición YAML",
      "tabs.reference": "Referencia técnica y CLI",
      "sidebar.aria": "Parámetros de entrada",
      "sidebar.title": "Parámetros de entrada",
      "sidebar.help": "Editá cualquier dato nominal para recalcular el grafo, las sustituciones y las verificaciones.",
      "dag.title": "Grafo acíclico dirigido (DAG)",
      "dag.note": "Pasá el cursor sobre un nodo para destacar sus dependencias directas o hacé clic para inspeccionar su trazabilidad.",
      "vars.title": "Registro completo de variables y dimensiones SI",
      "vars.note": "Cada magnitud conserva su unidad declarada junto a su conversión a base SI y su vector dimensional [L, M, T, Θ].",
      "vars.col.type": "Tipo",
      "vars.col.symbol": "Símbolo",
      "vars.col.desc": "Descripción",
      "vars.col.value": "Valor",
      "vars.col.unit": "Unidad",
      "vars.col.si": "Equivalente SI",
      "vars.col.dim": "Dimensión [L, M, T, Θ]",
      "vars.col.origin": "Origen / Trazabilidad",
      "yaml.title": "Definición declarativa del cálculo (YAML)",
      "yaml.note": "Modificá metadatos, variables, ecuaciones o criterios de verificación y recalculá directamente en el navegador.",
      "yaml.recalc": "Recalcular desde YAML",
      "yaml.sync": "Sincronizar con estado actual",
      "yaml.editorLabel": "Editor YAML del proyecto",
      dimlessShort: "adim.",
      dimlessLong: "adimensional",
      sourcePrefix: "Fuente:",
      dagNodes: "Nodos:",
      dagEdges: "Aristas:",
      dagOrder: "Orden topológico (Kahn):",
      statusCalcError: "ERROR DE CÁLCULO",
      statusNoChecks: "SIN VERIFICACIONES",
      statusPass: "CONFORME",
      statusFail: "NO CONFORME",
      badgeError: (n) => `Error (${n})`,
      badgeNoChecks: "Sin verificaciones",
      badgePass: (p, tot) => `${p}/${tot} conforme`,
      badgeFail: (p, tot) => `${p}/${tot} no conforme`,
      memoErrorsHeading: "Errores detectados durante la evaluación:",
      memoWarningsHeading: "Advertencias dimensionales:",
      memoDocMetaAria: "Metadatos del documento",
      memoDocType: "MEMORIA DE CÁLCULO DE INGENIERÍA",
      memoCode: "Código",
      memoRevision: "Revisión",
      memoDate: "Fecha",
      memoProject: "Proyecto",
      memoDiscipline: "Disciplina",
      memoStandard: "Norma / Criterio",
      memoStatus: "Estado",
      memoSec1: "1. Hipótesis y supuestos de cálculo",
      memoSec1ColCode: "Código",
      memoSec1ColDesc: "Descripción del supuesto",
      memoSec1Empty: "No se declararon hipótesis explícitas en esta definición.",
      memoSec2: "2. Parámetros y datos nominales de entrada",
      memoSec2ColSym: "Símbolo",
      memoSec2ColDesc: "Descripción del parámetro",
      memoSec2ColVal: "Valor",
      memoSec2ColUnit: "Unidad",
      memoSec2ColSi: "Valor SI base",
      memoSec2ColSource: "Fuente / Trazabilidad",
      defaultSource: "Dato de proyecto",
      memoSec3: "3. Desarrollo analítico y sustitución numérica",
      memoSec3Lead: "Evaluación en orden topológico libre de ciclos (algoritmo de Kahn) con normalización interna al Sistema Internacional (SI).",
      memoOutput: "Salida:",
      memoFormula: "Fórmula",
      memoSubst: "Sustitución",
      memoSiBase: "En SI base",
      memoResult: "Resultado",
      memoSec4: "4. Verificación de criterios de diseño y margen de seguridad",
      memoSec4ColCrit: "Criterio y referencia",
      memoSec4ColComp: "Comparación evaluada",
      memoSec4ColMargin: "Margen",
      memoSec4ColSf: "Factor FS",
      memoSec4ColVerdict: "Dictamen",
      memoRefPrefix: "Referencia:",
      defaultCriterion: "Criterio de proyecto",
      memoSec4Empty: "No se definieron criterios de verificación para este cálculo.",
      memoSec5: "5. Conclusión técnica",
      memoConcError: "No es posible emitir dictamen de conformidad debido a errores en la evaluación del grafo o las expresiones.",
      memoConcPass: (std) => `Todas las verificaciones declaradas cumplen los criterios establecidos bajo <strong>${std}</strong> para las condiciones nominales ingresadas. Cada valor mostrado proviene directamente del modelo computacional vigente.`,
      memoConcFail: (std) => `Al menos una verificación resulta <strong>NO CONFORME</strong> respecto de <strong>${std}</strong>. Corresponde revisar parámetros geométricos, condiciones de operación o especificaciones de material antes de aprobar el diseño.`,
      defaultStdPlural: "las normas de diseño",
      defaultStdCrit: "los criterios de diseño",
      memoSec6: "6. Control de emisión",
      memoPrepared: "Elaboró",
      memoReviewed: "Revisó",
      memoApproved: "Aprobó",
      defaultAuthor: "Responsable de cálculo",
      defaultReviewer: "Revisión técnica",
      defaultApprover: "Aprobación de proyecto",
      varKindInput: "Entrada",
      varKindCalc: "Calculada",
      varOriginInput: "Dato de entrada",
      varOriginEq: (name) => `Ecuación: ${name}`,
      inspectorAria: "Inspector de variable",
      inspectorTitle: (symHtml, rawSym, kind) => `Variable: ${symHtml} (<code>${rawSym}</code>) — ${kind}`,
      inspectorClose: "Cerrar",
      inspectorDesc: "Descripción",
      inspectorCurrentVal: "Valor actual",
      inspectorSiEquiv: "Equivalente SI",
      inspectorDimension: "Dimensión [L, M, T, Θ]",
      inspectorEquation: "Ecuación",
      inspectorSource: "Fuente",
      inspectorUpstream: "Depende de",
      inspectorDownstream: "Alimenta a",
      inspectorNoneRoot: "Ninguna (variable raíz)",
      inspectorNoneTerm: "Ninguna (variable terminal)",
      yamlSynced: "Definición sincronizada con el modelo activo.",
      yamlHeaderComment: "# Especificación declarativa — engineering-calculation-report",
      yamlCustomTitle: "Proyecto personalizado YAML",
      yamlCustomDiscipline: "Ingeniería",
      yamlCustomStandard: "Criterio de diseño",
      yamlCustomAuthor: "Autor del cálculo",
      yamlCustomReviewer: "Revisión técnica",
      yamlCustomApprover: "Aprobación",
      yamlCustomProject: "Cálculo declarativo",
      yamlNoVars: "El YAML no contiene variables declaradas en la sección 'variables:'.",
      yamlEvalError: (msg) => `Error de evaluación: ${msg}`,
      yamlEvalOk: (eqN, chkN) => `Modelo YAML evaluado correctamente (${eqN} ${eqN === 1 ? "ecuación" : "ecuaciones"}, ${chkN} ${chkN === 1 ? "verificación" : "verificaciones"}).`,
      yamlParseError: (msg) => `Error al interpretar YAML: ${msg}`,
      yamlFilePrefix: "memoria_calculo_",
      latexComment: "% Memoria de Cálculo generada por engineering-calculation-report",
      latexBabel: "spanish",
      latexSecAssumptions: "Hipótesis y supuestos",
      latexSecInputs: "Parámetros de entrada",
      latexTableHeader: "Símbolo & Descripción & Valor & Unidad",
      latexSecEquations: "Desarrollo analítico",
      latexSecChecks: "Verificaciones",
      latexMarginLabel: "Margen",
      latexSfLabel: "FS"
    },
    en: {
      pageTitle: "engineering-calculation-report — Executable engineering calculation reports",
      "header.tagline": "Executable engineering calculation reports, SI dimensional consistency, and dependency graph",
      "header.langLabel": "Language:",
      "header.themeLabel": "Theme:",
      "header.themeAria": "Visual theme",
      "theme.system": "System",
      "theme.dark": "Dark",
      "theme.light": "Light",
      "toolbar.project": "Project:",
      "toolbar.calculating": "Calculating...",
      "toolbar.print": "Print / PDF",
      "toolbar.exportYaml": "Export YAML",
      "toolbar.exportLatex": "Export LaTeX",
      "toolbar.reset": "Reset",
      "tabs.aria": "Calculation views",
      "tabs.memo": "Calculation Report",
      "tabs.dag": "Dependency Graph (DAG)",
      "tabs.variables": "Variables & SI Units",
      "tabs.yaml": "YAML Definition",
      "tabs.reference": "Technical Reference & CLI",
      "sidebar.aria": "Input parameters",
      "sidebar.title": "Input parameters",
      "sidebar.help": "Edit any nominal input to recalculate the dependency graph, substitutions, and design checks.",
      "dag.title": "Directed Acyclic Graph (DAG)",
      "dag.note": "Hover over a node to highlight direct dependencies or click it to inspect full traceability.",
      "vars.title": "Complete Registry of Variables and SI Dimensions",
      "vars.note": "Every quantity retains its declared unit alongside its SI base conversion and dimensional vector [L, M, T, Θ].",
      "vars.col.type": "Type",
      "vars.col.symbol": "Symbol",
      "vars.col.desc": "Description",
      "vars.col.value": "Value",
      "vars.col.unit": "Unit",
      "vars.col.si": "SI Equivalent",
      "vars.col.dim": "Dimension [L, M, T, Θ]",
      "vars.col.origin": "Origin / Traceability",
      "yaml.title": "Declarative Calculation Definition (YAML)",
      "yaml.note": "Edit metadata, variables, equations, or check criteria and recalculate directly in the browser.",
      "yaml.recalc": "Recalculate from YAML",
      "yaml.sync": "Sync with current state",
      "yaml.editorLabel": "Project YAML editor",
      dimlessShort: "dim.",
      dimlessLong: "dimensionless",
      sourcePrefix: "Source:",
      dagNodes: "Nodes:",
      dagEdges: "Edges:",
      dagOrder: "Topological order (Kahn):",
      statusCalcError: "CALCULATION ERROR",
      statusNoChecks: "NO CHECKS",
      statusPass: "PASS",
      statusFail: "FAIL",
      badgeError: (n) => `Error (${n})`,
      badgeNoChecks: "No checks",
      badgePass: (p, tot) => `${p}/${tot} pass`,
      badgeFail: (p, tot) => `${p}/${tot} fail`,
      memoErrorsHeading: "Errors detected during evaluation:",
      memoWarningsHeading: "Dimensional warnings:",
      memoDocMetaAria: "Document metadata",
      memoDocType: "ENGINEERING CALCULATION REPORT",
      memoCode: "Code",
      memoRevision: "Revision",
      memoDate: "Date",
      memoProject: "Project",
      memoDiscipline: "Discipline",
      memoStandard: "Standard / Criterion",
      memoStatus: "Status",
      memoSec1: "1. Calculation Assumptions",
      memoSec1ColCode: "Code",
      memoSec1ColDesc: "Assumption description",
      memoSec1Empty: "No explicit assumptions were declared in this definition.",
      memoSec2: "2. Nominal Input Parameters",
      memoSec2ColSym: "Symbol",
      memoSec2ColDesc: "Parameter description",
      memoSec2ColVal: "Value",
      memoSec2ColUnit: "Unit",
      memoSec2ColSi: "SI base value",
      memoSec2ColSource: "Source / Traceability",
      defaultSource: "Project data",
      memoSec3: "3. Analytical Derivation and Numerical Substitution",
      memoSec3Lead: "Evaluation in cycle-free topological order (Kahn's algorithm) with internal normalization to the International System of Units (SI).",
      memoOutput: "Output:",
      memoFormula: "Formula",
      memoSubst: "Substitution",
      memoSiBase: "In SI base",
      memoResult: "Result",
      memoSec4: "4. Design Criteria Verification and Safety Margin",
      memoSec4ColCrit: "Criterion & reference",
      memoSec4ColComp: "Evaluated comparison",
      memoSec4ColMargin: "Margin",
      memoSec4ColSf: "Safety Factor",
      memoSec4ColVerdict: "Verdict",
      memoRefPrefix: "Reference:",
      defaultCriterion: "Project criterion",
      memoSec4Empty: "No verification criteria were defined for this calculation.",
      memoSec5: "5. Technical Conclusion",
      memoConcError: "A compliance verdict cannot be issued due to errors during graph or expression evaluation.",
      memoConcPass: (std) => `All declared checks meet the criteria established under <strong>${std}</strong> for the entered nominal conditions. Every value shown is computed directly from the active calculation model.`,
      memoConcFail: (std) => `At least one verification check resulted in <strong>FAIL</strong> with respect to <strong>${std}</strong>. Review geometric parameters, operating conditions, or material specifications before approving the design.`,
      defaultStdPlural: "the applicable design standards",
      defaultStdCrit: "the design criteria",
      memoSec6: "6. Document Control",
      memoPrepared: "Prepared by",
      memoReviewed: "Reviewed by",
      memoApproved: "Approved by",
      defaultAuthor: "Calculation author",
      defaultReviewer: "Technical review",
      defaultApprover: "Project approval",
      varKindInput: "Input",
      varKindCalc: "Calculated",
      varOriginInput: "Input data",
      varOriginEq: (name) => `Equation: ${name}`,
      inspectorAria: "Variable inspector",
      inspectorTitle: (symHtml, rawSym, kind) => `Variable: ${symHtml} (<code>${rawSym}</code>) — ${kind}`,
      inspectorClose: "Close",
      inspectorDesc: "Description",
      inspectorCurrentVal: "Current value",
      inspectorSiEquiv: "SI equivalent",
      inspectorDimension: "Dimension [L, M, T, Θ]",
      inspectorEquation: "Equation",
      inspectorSource: "Source",
      inspectorUpstream: "Depends on",
      inspectorDownstream: "Feeds into",
      inspectorNoneRoot: "None (root variable)",
      inspectorNoneTerm: "None (terminal variable)",
      yamlSynced: "Definition synced with active model.",
      yamlHeaderComment: "# Declarative specification — engineering-calculation-report",
      yamlCustomTitle: "Custom YAML project",
      yamlCustomDiscipline: "Engineering",
      yamlCustomStandard: "Design criterion",
      yamlCustomAuthor: "Calculation author",
      yamlCustomReviewer: "Technical review",
      yamlCustomApprover: "Approval",
      yamlCustomProject: "Declarative calculation",
      yamlNoVars: "YAML contains no declared variables in the 'variables:' section.",
      yamlEvalError: (msg) => `Evaluation error: ${msg}`,
      yamlEvalOk: (eqN, chkN) => `YAML model evaluated successfully (${eqN} ${eqN === 1 ? "equation" : "equations"}, ${chkN} ${chkN === 1 ? "check" : "checks"}).`,
      yamlParseError: (msg) => `YAML parsing error: ${msg}`,
      yamlFilePrefix: "calculation_report_",
      latexComment: "% Calculation Report generated by engineering-calculation-report",
      latexBabel: "english",
      latexSecAssumptions: "Assumptions",
      latexSecInputs: "Input Parameters",
      latexTableHeader: "Symbol & Description & Value & Unit",
      latexSecEquations: "Analytical Derivation",
      latexSecChecks: "Design Checks",
      latexMarginLabel: "Margin",
      latexSfLabel: "SF"
    }
  };

  const LANG_STORAGE_KEY = "ecr-lang";
  const langButtons = document.querySelectorAll("[data-lang-choice]");

  function getSavedLang() {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === "es" || saved === "en") return saved;
    } catch (_) {}
    return "es";
  }

  let currentLang = getSavedLang();
  window.ECR_LANG = currentLang;

  function t(key) {
    return (I18N[currentLang] && I18N[currentLang][key]) || I18N.es[key] || key;
  }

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
  let isCustomYaml = false;
  let activeProject = getLocalizedPreset(currentPresetKey, currentLang);
  let engine = new EcrEngine(activeProject, { lang: currentLang });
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

  function populatePresetSelect() {
    if (!presetSelect) return;
    presetSelect.innerHTML = "";
    Object.keys(ECR_PRESETS).forEach((key) => {
      const p = getLocalizedPreset(key, currentLang);
      const opt = document.createElement("option");
      opt.value = key;
      const stdShort = p.standard.split("/")[0].trim();
      opt.textContent = p.title.includes(stdShort) ? p.title : `${p.title} (${stdShort})`;
      if (key === currentPresetKey) opt.selected = true;
      presetSelect.appendChild(opt);
    });
  }

  if (presetSelect) {
    presetSelect.addEventListener("change", (e) => {
      loadPreset(e.target.value);
    });
  }

  function applyStaticI18n() {
    document.documentElement.lang = currentLang;
    document.documentElement.dataset.lang = currentLang;
    document.title = t("pageTitle");

    langButtons.forEach((btn) => {
      const isCurrent = btn.dataset.langChoice === currentLang;
      btn.classList.toggle("active", isCurrent);
      btn.setAttribute("aria-pressed", String(isCurrent));
    });

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key && typeof I18N[currentLang][key] === "string") {
        el.textContent = I18N[currentLang][key];
      }
    });

    document.querySelectorAll("[data-i18n-aria-label]").forEach((el) => {
      const key = el.getAttribute("data-i18n-aria-label");
      if (key && typeof I18N[currentLang][key] === "string") {
        el.setAttribute("aria-label", I18N[currentLang][key]);
      }
    });

    document.querySelectorAll(".lang-block[data-lang-block]").forEach((el) => {
      el.hidden = el.getAttribute("data-lang-block") !== currentLang;
    });

    populatePresetSelect();
  }

  function switchLanguage(lang, persist = false) {
    if (lang !== "es" && lang !== "en") return;
    currentLang = lang;
    window.ECR_LANG = currentLang;

    if (persist) {
      try {
        if (lang === "es") {
          localStorage.removeItem(LANG_STORAGE_KEY);
        } else {
          localStorage.setItem(LANG_STORAGE_KEY, lang);
        }
      } catch (_) {}
    }

    applyStaticI18n();

    if (!isCustomYaml && ECR_PRESETS[currentPresetKey]) {
      const savedValues = {};
      Object.values(engine.variables).forEach((v) => {
        if (v.tipo === "entrada" && v.current_value !== null && !Number.isNaN(v.current_value)) {
          savedValues[v.simbolo] = v.current_value;
        }
      });
      activeProject = getLocalizedPreset(currentPresetKey, currentLang);
      (activeProject.variables || []).forEach((v) => {
        if (v.tipo === "entrada" && Object.prototype.hasOwnProperty.call(savedValues, v.simbolo)) {
          v.valor = savedValues[v.simbolo];
        }
      });
      engine = new EcrEngine(activeProject, { lang: currentLang });
      recalculateAll();
      syncYamlEditor();
    } else {
      engine.lang = currentLang;
      recalculateAll();
    }
  }

  langButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      switchLanguage(btn.dataset.langChoice, true);
    });
  });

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
      dagRenderer.render(engine, currentLang);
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
      setYamlStatus(t("yamlSynced"), "info");
    });
  }

  /* ------------------------------------------------------------------------
     CORE CALCULATION & REACTIVE RENDERING
     ------------------------------------------------------------------------ */
  function loadPreset(presetKey) {
    if (!ECR_PRESETS[presetKey]) return;
    currentPresetKey = presetKey;
    isCustomYaml = false;
    activeProject = getLocalizedPreset(presetKey, currentLang);
    engine = new EcrEngine(activeProject, { lang: currentLang });
    if (nodeDetailPanel) nodeDetailPanel.innerHTML = "";
    if (dagRenderer) dagRenderer.selectedNodeId = null;
    recalculateAll();
    syncYamlEditor();
    setYamlStatus("", "");
  }

  function recalculateAll() {
    engine.lang = currentLang;
    engine.calculate();
    renderQuickInputs();
    renderReportView();
    renderVariablesTable();
    updateChecksSummary();
    renderDagSection();
  }

  function recalculateWithoutRebuildingInputs() {
    engine.lang = currentLang;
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
        <span><strong>${escapeHtml(t("dagNodes"))}</strong> ${nodeCount}</span>
        <span><strong>${escapeHtml(t("dagEdges"))}</strong> ${edgeCount}</span>
        <span><strong>${escapeHtml(t("dagOrder"))}</strong> <code>${escapeHtml(orderText)}</code></span>
      `;
    }
    if (dagRenderer) {
      dagRenderer.render(engine, currentLang);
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
      const unitLabel = uInfo.label && uInfo.label !== "—" ? uInfo.label : t("dimlessShort");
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
        ${v.fuente ? `<div class="param-source">${escapeHtml(t("sourcePrefix"))} ${escapeHtml(v.fuente)}</div>` : ""}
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
  function formatDecimalLocale(num, digits) {
    const fixed = num.toFixed(digits);
    return currentLang === "en" ? fixed : fixed.replace(".", ",");
  }

  function renderReportView() {
    if (!reportContainer) return;

    const p = engine.project;
    const hasErrors = engine.errors.length > 0;
    const hasChecks = engine.checks.length > 0;
    const allChecksPass = !hasErrors && hasChecks && engine.checks.every((c) => c.is_pass);

    const statusText = hasErrors
      ? t("statusCalcError")
      : !hasChecks
        ? t("statusNoChecks")
        : allChecksPass
          ? t("statusPass")
          : t("statusFail");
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
          <strong>${escapeHtml(t("memoErrorsHeading"))}</strong>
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
            <strong>${escapeHtml(t("memoWarningsHeading"))}</strong>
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
        <table class="title-block-table" aria-label="${escapeHtml(t("memoDocMetaAria"))}">
          <tbody>
            <tr>
              <td class="tb-org" rowspan="3" colspan="2">
                <div class="tb-doc-type">${escapeHtml(t("memoDocType"))}</div>
                <div class="tb-title">${escapeHtml(p.title)}</div>
                <div class="tb-subtitle">${escapeHtml(p.organization || "Engineering Calculation Report")}</div>
              </td>
              <th scope="row">${escapeHtml(t("memoCode"))}</th>
              <td class="mono-cell">ECR-${escapeHtml((p.id || "CALC").toUpperCase())}</td>
            </tr>
            <tr>
              <th scope="row">${escapeHtml(t("memoRevision"))}</th>
              <td class="mono-cell">${escapeHtml(p.revision || "Rev. 00")}</td>
            </tr>
            <tr>
              <th scope="row">${escapeHtml(t("memoDate"))}</th>
              <td class="mono-cell">${escapeHtml(p.date || "—")}</td>
            </tr>
            <tr>
              <th scope="row">${escapeHtml(t("memoProject"))}</th>
              <td>${escapeHtml(p.project || "—")}</td>
              <th scope="row">${escapeHtml(t("memoDiscipline"))}</th>
              <td>${escapeHtml(p.discipline || "—")}</td>
            </tr>
            <tr>
              <th scope="row">${escapeHtml(t("memoStandard"))}</th>
              <td>${escapeHtml(p.standard || "—")}</td>
              <th scope="row">${escapeHtml(t("memoStatus"))}</th>
              <td class="tb-status ${statusClass}">${escapeHtml(statusText)}</td>
            </tr>
          </tbody>
        </table>
        </div>

        <p class="memo-abstract">${escapeHtml(p.description || "")}</p>

        ${errorBlock}
        ${warningBlock}

        <!-- 1. HIPÓTESIS Y SUPUESTOS -->
        <section class="memo-section">
          <h2>${escapeHtml(t("memoSec1"))}</h2>
          ${
            (p.assumptions || []).length > 0
              ? `
                <table class="memo-table assumptions-table">
                  <thead>
                    <tr>
                      <th style="width: 10%;">${escapeHtml(t("memoSec1ColCode"))}</th>
                      <th>${escapeHtml(t("memoSec1ColDesc"))}</th>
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
              : `<p class="muted-note">${escapeHtml(t("memoSec1Empty"))}</p>`
          }
        </section>

        <!-- 2. PARÁMETROS DE ENTRADA -->
        <section class="memo-section">
          <h2>${escapeHtml(t("memoSec2"))}</h2>
          <div class="table-scroll">
            <table class="memo-table">
              <thead>
                <tr>
                  <th>${escapeHtml(t("memoSec2ColSym"))}</th>
                  <th>${escapeHtml(t("memoSec2ColDesc"))}</th>
                  <th class="num-col">${escapeHtml(t("memoSec2ColVal"))}</th>
                  <th>${escapeHtml(t("memoSec2ColUnit"))}</th>
                  <th class="num-col">${escapeHtml(t("memoSec2ColSi"))}</th>
                  <th>${escapeHtml(t("memoSec2ColSource"))}</th>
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
                        <td class="source-cell">${escapeHtml(v.fuente || t("defaultSource"))}</td>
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
          <h2>${escapeHtml(t("memoSec3"))}</h2>
          <p class="section-lead">
            ${escapeHtml(t("memoSec3Lead"))}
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
                      <span class="eq-target-id">${escapeHtml(t("memoOutput"))} <code>${escapeHtml(outVar.simbolo)}</code></span>
                    </div>
                    <dl class="eq-derivation">
                      <div class="eq-row">
                        <dt>${escapeHtml(t("memoFormula"))}</dt>
                        <dd class="math-line math-symbolic">${formulaHtml}</dd>
                      </div>
                      ${
                        eq.substitution_html
                          ? `
                            <div class="eq-row">
                              <dt>${escapeHtml(t("memoSubst"))}</dt>
                              <dd class="math-line math-subst">${eq.substitution_html.declared}</dd>
                            </div>
                          `
                          : ""
                      }
                      ${
                        eq.substitution_html && eq.substitution_html.si
                          ? `
                            <div class="eq-row">
                              <dt>${escapeHtml(t("memoSiBase"))}</dt>
                              <dd class="math-line math-subst-si">${eq.substitution_html.si}</dd>
                            </div>
                          `
                          : ""
                      }
                      <div class="eq-row eq-row-result">
                        <dt>${escapeHtml(t("memoResult"))}</dt>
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
          <h2>${escapeHtml(t("memoSec4"))}</h2>
          ${
            hasChecks
              ? `
                <div class="table-scroll">
                  <table class="memo-table checks-table">
                    <thead>
                      <tr>
                        <th>${escapeHtml(t("memoSec4ColCrit"))}</th>
                        <th>${escapeHtml(t("memoSec4ColComp"))}</th>
                        <th class="num-col">${escapeHtml(t("memoSec4ColMargin"))}</th>
                        <th class="num-col">${escapeHtml(t("memoSec4ColSf"))}</th>
                        <th>${escapeHtml(t("memoSec4ColVerdict"))}</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${engine.checks
                        .map((chk) => {
                          const lhsUnit = chk.lhs_unit && chk.lhs_unit !== "—" ? ` ${escapeHtml(chk.lhs_unit)}` : "";
                          const rhsUnit = chk.rhs_unit_label && chk.rhs_unit_label !== "—" ? ` ${escapeHtml(chk.rhs_unit_label)}` : "";
                          const marginStr = Number.isFinite(chk.margin_pct)
                            ? `${chk.margin_pct >= 0 ? "+" : ""}${formatDecimalLocale(chk.margin_pct, 1)} %`
                            : "—";
                          const sfStr =
                            chk.safety_factor !== null && Number.isFinite(chk.safety_factor)
                              ? formatDecimalLocale(chk.safety_factor, 2)
                              : "—";
                          const opHtml = MathFormatter.formatOperatorHtml(chk.op);
                          return `
                            <tr>
                              <td>
                                <div class="chk-desc">${escapeHtml(chk.descripcion)}</div>
                                <div class="chk-norm">${escapeHtml(t("memoRefPrefix"))} ${escapeHtml(chk.norma || p.standard || t("defaultCriterion"))}</div>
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
              : `<p class="muted-note">${escapeHtml(t("memoSec4Empty"))}</p>`
          }
        </section>

        <!-- 5. CONCLUSIÓN TÉCNICA / TECHNICAL CONCLUSION -->
        <section class="memo-section">
          <h2>${escapeHtml(t("memoSec5"))}</h2>
          <div class="conclusion-block">
            <p>
              ${
                hasErrors
                  ? escapeHtml(t("memoConcError"))
                  : allChecksPass
                    ? t("memoConcPass")(escapeHtml(p.standard || t("defaultStdPlural")))
                    : t("memoConcFail")(escapeHtml(p.standard || t("defaultStdCrit")))
              }
            </p>
          </div>
        </section>

        <!-- 6. CUADRO DE REVISIÓN Y FIRMAS / DOCUMENT CONTROL -->
        <section class="memo-section signatures-section">
          <h2>${escapeHtml(t("memoSec6"))}</h2>
          <div class="table-scroll">
          <table class="signatures-table">
            <thead>
              <tr>
                <th>${escapeHtml(t("memoPrepared"))}</th>
                <th>${escapeHtml(t("memoReviewed"))}</th>
                <th>${escapeHtml(t("memoApproved"))}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <div class="sig-space"></div>
                  <div class="sig-name">${escapeHtml(p.author || t("defaultAuthor"))}</div>
                </td>
                <td>
                  <div class="sig-space"></div>
                  <div class="sig-name">${escapeHtml(p.reviewer || t("defaultReviewer"))}</div>
                </td>
                <td>
                  <div class="sig-space"></div>
                  <div class="sig-name">${escapeHtml(p.approver || t("defaultApprover"))}</div>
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
        ? v.fuente || t("varOriginInput")
        : eqSource
          ? t("varOriginEq")(eqSource.nombre || eqSource.id)
          : t("varKindCalc");

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td class="kind-cell">${escapeHtml(isInput ? t("varKindInput") : t("varKindCalc"))}</td>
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
      checksSummaryEl.textContent = t("badgeError")(engine.errors.length);
      checksSummaryEl.className = "toolbar-status status-fail";
      return;
    }
    const passes = engine.checks.filter((c) => c.is_pass).length;
    const total = engine.checks.length;
    checksSummaryEl.textContent =
      total === 0
        ? t("badgeNoChecks")
        : passes === total
          ? t("badgePass")(passes, total)
          : t("badgeFail")(passes, total);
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
    const unitLabel = uInfo.label && uInfo.label !== "—" ? uInfo.label : t("dimlessLong");
    const baseLabel = uInfo.baseLabel && uInfo.baseLabel !== "—" ? uInfo.baseLabel : t("dimlessLong");
    const eq = Object.values(eng.equations).find((e) => e.output_var === nodeId);

    const upstream = eng.graph.edges.filter((e) => e.to === nodeId).map((e) => e.from);
    const downstream = eng.graph.edges.filter((e) => e.from === nodeId).map((e) => e.to);

    nodeDetailPanel.innerHTML = `
      <section class="node-inspector" aria-label="${escapeHtml(t("inspectorAria"))}">
        <div class="inspector-head">
          <h3>${t("inspectorTitle")(MathFormatter.formatSymbolHtml(v.simbolo), escapeHtml(v.simbolo), escapeHtml(isInput ? t("varKindInput") : t("varKindCalc")))}</h3>
          <button type="button" class="btn-tool btn-compact" id="btn-close-inspector">${escapeHtml(t("inspectorClose"))}</button>
        </div>
        <dl class="inspector-dl">
          <dt>${escapeHtml(t("inspectorDesc"))}</dt>
          <dd>${escapeHtml(v.descripcion || "—")}</dd>
          <dt>${escapeHtml(t("inspectorCurrentVal"))}</dt>
          <dd class="mono-cell"><strong>${formatEngineeringNumberHtml(v.current_value, 4, currentLang)}</strong> ${escapeHtml(unitLabel)}</dd>
          <dt>${escapeHtml(t("inspectorSiEquiv"))}</dt>
          <dd class="mono-cell">${formatEngineeringNumberHtml(v.si_value, 4, currentLang)} ${escapeHtml(baseLabel)} &nbsp;|&nbsp; ${escapeHtml(t("inspectorDimension"))} = [${uInfo.dim.join(", ")}]</dd>
          ${
            eq
              ? `
                <dt>${escapeHtml(t("inspectorEquation"))}</dt>
                <dd>${escapeHtml(eq.nombre || eq.id)}: <span class="math-inline">${eq.html_formula || MathFormatter.formatExpressionHtml(eq.expresion)}</span></dd>
              `
              : `
                <dt>${escapeHtml(t("inspectorSource"))}</dt>
                <dd>${escapeHtml(v.fuente || t("defaultSource"))}</dd>
              `
          }
          <dt>${escapeHtml(t("inspectorUpstream"))}</dt>
          <dd class="mono-cell">${upstream.length > 0 ? upstream.map(escapeHtml).join(", ") : escapeHtml(t("inspectorNoneRoot"))}</dd>
          <dt>${escapeHtml(t("inspectorDownstream"))}</dt>
          <dd class="mono-cell">${downstream.length > 0 ? downstream.map(escapeHtml).join(", ") : escapeHtml(t("inspectorNoneTerm"))}</dd>
        </dl>
      </section>
    `;

    document.getElementById("btn-close-inspector")?.addEventListener("click", () => {
      nodeDetailPanel.innerHTML = "";
      if (dagRenderer) {
        dagRenderer.selectedNodeId = null;
        dagRenderer.render(engine, currentLang);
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
    let out = `${t("yamlHeaderComment")}\n`;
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
        title: t("yamlCustomTitle"),
        discipline: t("yamlCustomDiscipline"),
        standard: t("yamlCustomStandard"),
        organization: "Engineering Calculation Report",
        author: t("yamlCustomAuthor"),
        reviewer: t("yamlCustomReviewer"),
        approver: t("yamlCustomApprover"),
        project: t("yamlCustomProject"),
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
        setYamlStatus(t("yamlNoVars"), "error");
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

      const nextEngine = new EcrEngine(project, { lang: currentLang });
      const ok = nextEngine.calculate();
      isCustomYaml = true;
      activeProject = project;
      engine = nextEngine;
      recalculateAll();

      if (!ok) {
        setYamlStatus(t("yamlEvalError")(engine.errors.join(" | ")), "error");
      } else {
        setYamlStatus(
          t("yamlEvalOk")(engine.executionOrder.length, engine.checks.length),
          "ok"
        );
      }
    } catch (err) {
      setYamlStatus(t("yamlParseError")(err.message), "error");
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
      `${t("yamlFilePrefix")}${engine.project.id || "ecr"}.yaml`,
      yamlStr,
      "text/yaml;charset=utf-8"
    );
  }

  function exportLatexFile() {
    const p = engine.project;
    let tex = `${t("latexComment")}\n`;
    tex += `\\documentclass[11pt,a4paper]{article}\n`;
    tex += `\\usepackage[utf8]{inputenc}\n`;
    tex += `\\usepackage[${t("latexBabel")}]{babel}\n`;
    tex += `\\usepackage{amsmath,amssymb,booktabs}\n`;
    tex += `\\title{${p.title}}\n`;
    tex += `\\author{${p.author || ""}}\n`;
    tex += `\\date{${p.date || ""}}\n`;
    tex += `\\begin{document}\n\\maketitle\n\n`;

    if ((p.assumptions || []).length > 0) {
      tex += `\\section{${t("latexSecAssumptions")}}\n\\begin{itemize}\n`;
      p.assumptions.forEach((a) => {
        tex += `  \\item[${a.id}] ${a.desc}\n`;
      });
      tex += `\\end{itemize}\n\n`;
    }

    tex += `\\section{${t("latexSecInputs")}}\n\\begin{tabular}{llrl}\n\\toprule\n`;
    tex += `${t("latexTableHeader")} \\\\\n\\midrule\n`;
    Object.values(engine.variables)
      .filter((v) => v.tipo === "entrada")
      .forEach((v) => {
        const uLbl = UnitRegistry.getUnitInfo(v.unidad).label || v.unidad;
        tex += `${v.simbolo.replace(/_/g, "\\_")} & ${v.descripcion} & ${formatEngineeringNumber(v.current_value, 4, currentLang)} & ${uLbl} \\\\\n`;
      });
    tex += `\\bottomrule\n\\end{tabular}\n\n`;

    tex += `\\section{${t("latexSecEquations")}}\n`;
    engine.executionOrder.forEach((eqId) => {
      const eq = engine.equations[eqId];
      const outVar = engine.variables[eq.output_var];
      const uLbl = UnitRegistry.getUnitInfo(outVar.unidad).label || outVar.unidad;
      const formula = eq.latex_formula || eq.expresion;
      tex += `\\subsection{${eq.nombre || eq.id}}\n`;
      tex += `\\[ ${formula} \\]\n`;
      tex += `\\[ ${outVar.simbolo.replace(/_/g, "\\_")} = ${formatEngineeringNumber(outVar.current_value, 4, currentLang)}\\;\\mathrm{${uLbl}} \\]\n\n`;
    });

    if (engine.checks.length > 0) {
      tex += `\\section{${t("latexSecChecks")}}\n\\begin{itemize}\n`;
      engine.checks.forEach((chk) => {
        const fs =
          chk.safety_factor !== null
            ? `, ${t("latexSfLabel")} = ${chk.safety_factor.toFixed(2)}`
            : "";
        tex += `  \\item \\textbf{${chk.status}}: ${chk.descripcion} (${t("latexMarginLabel")} = ${chk.margin_pct.toFixed(1)}\\%${fs}).\n`;
      });
      tex += `\\end{itemize}\n`;
    }

    tex += `\\end{document}\n`;
    downloadTextFile(
      `${t("yamlFilePrefix")}${engine.project.id || "ecr"}.tex`,
      tex,
      "application/x-latex;charset=utf-8"
    );
  }

  /* ------------------------------------------------------------------------
     INITIALIZE
     ------------------------------------------------------------------------ */
  applyStaticI18n();
  activateTab("tab-memoria");
  loadPreset(currentPresetKey);
});
