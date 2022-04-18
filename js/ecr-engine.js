/**
 * engineering-calculation-report (ECR) — Core Calculation & Verification Engine
 * Pure client-side SI dimensional registry, Kahn topological sort, circular dependency
 * detection, algebraic expression evaluation, and semantic HTML math formatting.
 * Dedicated to the Public Domain under CC0 1.0 Universal.
 */

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function resolveActiveLang(lang) {
  if (lang === "en" || lang === "es") return lang;
  if (typeof window !== "undefined" && (window.ECR_LANG === "en" || window.ECR_LANG === "es")) {
    return window.ECR_LANG;
  }
  return "es";
}

function formatEngineeringNumber(val, maxFrac = 4, lang) {
  if (val === null || val === undefined || Number.isNaN(val)) return "—";
  if (!Number.isFinite(val)) return val > 0 ? "∞" : "-∞";
  const activeLang = resolveActiveLang(lang);
  const abs = Math.abs(val);
  if (abs === 0) return "0";
  if (abs < 1e-3 || abs >= 1e7) {
    const expStr = val.toExponential(3);
    const [mantissa, exponent] = expStr.split("e");
    const mFormatted = activeLang === "en" ? mantissa : mantissa.replace(".", ",");
    const expNum = parseInt(exponent, 10);
    return `${mFormatted} × 10^${expNum}`;
  }
  return Number(val).toLocaleString(activeLang === "en" ? "en-US" : "es-AR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxFrac
  });
}

function formatEngineeringNumberHtml(val, maxFrac = 4, lang) {
  if (val === null || val === undefined || Number.isNaN(val)) return "&mdash;";
  if (!Number.isFinite(val)) return val > 0 ? "&infin;" : "&minus;&infin;";
  const activeLang = resolveActiveLang(lang);
  const abs = Math.abs(val);
  if (abs === 0) return "0";
  if (abs < 1e-3 || abs >= 1e7) {
    const expStr = val.toExponential(3);
    const [mantissa, exponent] = expStr.split("e");
    const mFormatted = activeLang === "en" ? mantissa : mantissa.replace(".", ",");
    const expNum = parseInt(exponent, 10);
    return `${mFormatted} &times; 10<sup>${expNum}</sup>`;
  }
  return escapeHtml(
    Number(val).toLocaleString(activeLang === "en" ? "en-US" : "es-AR", {
      minimumFractionDigits: 0,
      maximumFractionDigits: maxFrac
    })
  );
}

class UnitRegistry {
  // Base dimensions: [L, M, T, Theta] -> Length (m), Mass (kg), Time (s), Temperature (K)
  static UNITS = {
    // Dimensionless
    "": { dim: [0, 0, 0, 0], factor: 1.0, label: "", baseLabel: "—" },
    "dimensionless": { dim: [0, 0, 0, 0], factor: 1.0, label: "—", baseLabel: "—" },
    "rad": { dim: [0, 0, 0, 0], factor: 1.0, label: "rad", baseLabel: "rad" },
    "deg": { dim: [0, 0, 0, 0], factor: Math.PI / 180, label: "°", baseLabel: "rad" },

    // Length [L]
    "mm": { dim: [1, 0, 0, 0], factor: 1e-3, label: "mm", baseLabel: "m" },
    "cm": { dim: [1, 0, 0, 0], factor: 1e-2, label: "cm", baseLabel: "m" },
    "m": { dim: [1, 0, 0, 0], factor: 1.0, label: "m", baseLabel: "m" },
    "km": { dim: [1, 0, 0, 0], factor: 1e3, label: "km", baseLabel: "m" },
    "in": { dim: [1, 0, 0, 0], factor: 0.0254, label: "in", baseLabel: "m" },
    "ft": { dim: [1, 0, 0, 0], factor: 0.3048, label: "ft", baseLabel: "m" },

    // Area [L^2]
    "mm^2": { dim: [2, 0, 0, 0], factor: 1e-6, label: "mm²", baseLabel: "m²" },
    "cm^2": { dim: [2, 0, 0, 0], factor: 1e-4, label: "cm²", baseLabel: "m²" },
    "m^2": { dim: [2, 0, 0, 0], factor: 1.0, label: "m²", baseLabel: "m²" },

    // Volume [L^3]
    "mm^3": { dim: [3, 0, 0, 0], factor: 1e-9, label: "mm³", baseLabel: "m³" },
    "cm^3": { dim: [3, 0, 0, 0], factor: 1e-6, label: "cm³", baseLabel: "m³" },
    "L": { dim: [3, 0, 0, 0], factor: 1e-3, label: "L", baseLabel: "m³" },
    "m^3": { dim: [3, 0, 0, 0], factor: 1.0, label: "m³", baseLabel: "m³" },

    // Polar / Second Moment of Area [L^4]
    "mm^4": { dim: [4, 0, 0, 0], factor: 1e-12, label: "mm⁴", baseLabel: "m⁴" },
    "cm^4": { dim: [4, 0, 0, 0], factor: 1e-8, label: "cm⁴", baseLabel: "m⁴" },
    "m^4": { dim: [4, 0, 0, 0], factor: 1.0, label: "m⁴", baseLabel: "m⁴" },

    // Time [T]
    "s": { dim: [0, 0, 1, 0], factor: 1.0, label: "s", baseLabel: "s" },
    "min": { dim: [0, 0, 1, 0], factor: 60.0, label: "min", baseLabel: "s" },
    "h": { dim: [0, 0, 1, 0], factor: 3600.0, label: "h", baseLabel: "s" },
    "d": { dim: [0, 0, 1, 0], factor: 86400.0, label: "d", baseLabel: "s" },

    // Frequency / Rotational Speed / Angular Velocity [1/T]
    "rad/s": { dim: [0, 0, -1, 0], factor: 1.0, label: "rad/s", baseLabel: "rad/s" },
    "rpm": { dim: [0, 0, -1, 0], factor: 1 / 60.0, label: "rpm", baseLabel: "s⁻¹" },
    "Hz": { dim: [0, 0, -1, 0], factor: 1.0, label: "Hz", baseLabel: "s⁻¹" },

    // Velocity [L / T]
    "m/s": { dim: [1, 0, -1, 0], factor: 1.0, label: "m/s", baseLabel: "m/s" },
    "km/h": { dim: [1, 0, -1, 0], factor: 1 / 3.6, label: "km/h", baseLabel: "m/s" },
    "mm/s": { dim: [1, 0, -1, 0], factor: 1e-3, label: "mm/s", baseLabel: "m/s" },

    // Mass [M]
    "g": { dim: [0, 1, 0, 0], factor: 1e-3, label: "g", baseLabel: "kg" },
    "kg": { dim: [0, 1, 0, 0], factor: 1.0, label: "kg", baseLabel: "kg" },
    "ton": { dim: [0, 1, 0, 0], factor: 1000.0, label: "t", baseLabel: "kg" },

    // Force [M * L / T^2]
    "N": { dim: [1, 1, -2, 0], factor: 1.0, label: "N", baseLabel: "N" },
    "kN": { dim: [1, 1, -2, 0], factor: 1000.0, label: "kN", baseLabel: "N" },
    "kgf": { dim: [1, 1, -2, 0], factor: 9.80665, label: "kgf", baseLabel: "N" },

    // Torque / Energy [M * L^2 / T^2]
    "N*m": { dim: [2, 1, -2, 0], factor: 1.0, label: "N·m", baseLabel: "N·m" },
    "kN*m": { dim: [2, 1, -2, 0], factor: 1000.0, label: "kN·m", baseLabel: "N·m" },
    "J": { dim: [2, 1, -2, 0], factor: 1.0, label: "J", baseLabel: "J" },
    "kJ": { dim: [2, 1, -2, 0], factor: 1000.0, label: "kJ", baseLabel: "J" },
    "MJ": { dim: [2, 1, -2, 0], factor: 1e6, label: "MJ", baseLabel: "J" },
    "kWh": { dim: [2, 1, -2, 0], factor: 3.6e6, label: "kWh", baseLabel: "J" },

    // Pressure & Stress [M / (L * T^2)]
    "Pa": { dim: [-1, 1, -2, 0], factor: 1.0, label: "Pa", baseLabel: "Pa" },
    "kPa": { dim: [-1, 1, -2, 0], factor: 1000.0, label: "kPa", baseLabel: "Pa" },
    "bar": { dim: [-1, 1, -2, 0], factor: 1e5, label: "bar", baseLabel: "Pa" },
    "MPa": { dim: [-1, 1, -2, 0], factor: 1e6, label: "MPa", baseLabel: "Pa" },
    "N/mm^2": { dim: [-1, 1, -2, 0], factor: 1e6, label: "N/mm²", baseLabel: "Pa" },
    "psi": { dim: [-1, 1, -2, 0], factor: 6894.757293168, label: "psi", baseLabel: "Pa" },

    // Power [M * L^2 / T^3]
    "W": { dim: [2, 1, -3, 0], factor: 1.0, label: "W", baseLabel: "W" },
    "kW": { dim: [2, 1, -3, 0], factor: 1000.0, label: "kW", baseLabel: "W" },
    "MW": { dim: [2, 1, -3, 0], factor: 1e6, label: "MW", baseLabel: "W" },
    "HP": { dim: [2, 1, -3, 0], factor: 745.69987, label: "HP", baseLabel: "W" },
    "CV": { dim: [2, 1, -3, 0], factor: 735.49875, label: "CV", baseLabel: "W" },

    // Volumetric Flow [L^3 / T]
    "m^3/s": { dim: [3, 0, -1, 0], factor: 1.0, label: "m³/s", baseLabel: "m³/s" },
    "m^3/h": { dim: [3, 0, -1, 0], factor: 1 / 3600.0, label: "m³/h", baseLabel: "m³/s" },
    "L/s": { dim: [3, 0, -1, 0], factor: 1e-3, label: "L/s", baseLabel: "m³/s" },
    "L/min": { dim: [3, 0, -1, 0], factor: 1 / 60000.0, label: "L/min", baseLabel: "m³/s" },

    // Mass Flow [M / T]
    "kg/s": { dim: [0, 1, -1, 0], factor: 1.0, label: "kg/s", baseLabel: "kg/s" },
    "kg/h": { dim: [0, 1, -1, 0], factor: 1 / 3600.0, label: "kg/h", baseLabel: "kg/s" },

    // Density [M / L^3]
    "kg/m^3": { dim: [-3, 1, 0, 0], factor: 1.0, label: "kg/m³", baseLabel: "kg/m³" },

    // Specific Volume [L^3 / M]
    "m^3/kg": { dim: [3, -1, 0, 0], factor: 1.0, label: "m³/kg", baseLabel: "m³/kg" },

    // Kinematic Viscosity [L^2 / T]
    "m^2/s": { dim: [2, 0, -1, 0], factor: 1.0, label: "m²/s", baseLabel: "m²/s" },
    "cSt": { dim: [2, 0, -1, 0], factor: 1e-6, label: "cSt", baseLabel: "m²/s" }
  };

  static normalizeUnitKey(u) {
    if (!u) return "";
    const s = String(u).trim();
    if (s === "N·m" || s === "N.m") return "N*m";
    if (s === "m3/h" || s === "m³/h") return "m^3/h";
    if (s === "m3/s" || s === "m³/s") return "m^3/s";
    if (s === "m2" || s === "m²") return "m^2";
    if (s === "mm2" || s === "mm²") return "mm^2";
    if (s === "mm4" || s === "mm⁴") return "mm^4";
    if (s === "kg/m3" || s === "kg/m³") return "kg/m^3";
    if (s === "m3/kg" || s === "m³/kg") return "m^3/kg";
    if (s === "m2/s" || s === "m²/s") return "m^2/s";
    return s;
  }

  static getUnitInfo(unitStr) {
    const key = this.normalizeUnitKey(unitStr);
    return (
      this.UNITS[key] || {
        dim: [0, 0, 0, 0],
        factor: 1.0,
        label: unitStr || "",
        baseLabel: unitStr || ""
      }
    );
  }

  static toBase(val, unitStr) {
    const info = this.getUnitInfo(unitStr);
    return val * info.factor;
  }

  static fromBase(baseVal, unitStr) {
    const info = this.getUnitInfo(unitStr);
    return baseVal / info.factor;
  }

  static areDimensionsEqual(u1, u2) {
    const info1 = this.getUnitInfo(u1);
    const info2 = this.getUnitInfo(u2);
    return info1.dim.every((d, i) => d === info2.dim[i]);
  }

  static convert(val, fromUnit, toUnit) {
    const u1 = this.normalizeUnitKey(fromUnit);
    const u2 = this.normalizeUnitKey(toUnit);
    if (u1 === u2) return val;
    if (!this.areDimensionsEqual(u1, u2)) {
      const activeLang = resolveActiveLang();
      throw new Error(
        activeLang === "en"
          ? `Dimensional incompatibility between '${fromUnit}' and '${toUnit}'.`
          : `Incompatibilidad dimensional entre '${fromUnit}' y '${toUnit}'.`
      );
    }
    const baseVal = this.toBase(val, u1);
    return this.fromBase(baseVal, u2);
  }
}

class MathFormatter {
  static SYMBOL_MAP = {
    omega: "<var>&omega;</var>",
    tau_max: "<var>&tau;</var><sub>max</sub>",
    tau_adm: "<var>&tau;</var><sub>adm</sub>",
    m_dot: "<var>m&#775;</var>",
    v_esp: "<var>v</var><sub>esp</sub>",
    D_ext: "<var>D</var><sub>ext</sub>",
    d_int: "<var>d</var><sub>int</sub>",
    Q_vol: "<var>Q</var><sub>vol</sub>",
    vel_flujo: "<var>v</var><sub>flujo</sub>",
    v_adm: "<var>v</var><sub>adm</sub>",
    P_dis: "<var>P</var><sub>dis</sub>",
    R_int: "<var>R</var><sub>int</sub>",
    S_adm: "<var>S</var><sub>adm</sub>",
    E_junta: "<var>E</var><sub>junta</sub>",
    t_comercial: "<var>t</var><sub>com</sub>",
    t_min_asme: "<var>t</var><sub>min</sub>",
    Q_m3h: "<var>Q</var>",
    D_mm: "<var>D</var>",
    eps: "<var>&varepsilon;</var>",
    L_m: "<var>L</var>",
    H_estatica: "<var>H</var><sub>est</sub>",
    rho: "<var>&rho;</var>",
    nu: "<var>&nu;</var>",
    v_flujo: "<var>v</var><sub>flujo</sub>",
    f_darcy: "<var>f</var>",
    hf_perdida: "<var>h</var><sub>f</sub>",
    H_manometrica: "<var>H</var><sub>man</sub>",
    Pot_hidraulica: "<var>P</var><sub>h</sub>"
  };

  static formatSymbolHtml(sym) {
    if (this.SYMBOL_MAP[sym]) return this.SYMBOL_MAP[sym];
    const parts = String(sym).split("_");
    if (parts.length === 2 && parts[0] && parts[1]) {
      return `<var>${escapeHtml(parts[0])}</var><sub>${escapeHtml(parts[1])}</sub>`;
    }
    return `<var>${escapeHtml(sym)}</var>`;
  }

  static formatExpressionHtml(exprStr) {
    const safe = escapeHtml(exprStr);
    return safe
      .replace(/\bMath\.PI\b|\bpi\b/g, "&pi;")
      .replace(/\bMath\.log10\b|\blog10\b/g, "log<sub>10</sub>")
      .replace(/\bMath\.sqrt\b|\bsqrt\b/g, "&radic;")
      .replace(/\*\*([0-9.]+)/g, "<sup>$1</sup>")
      .replace(/\s\*\s/g, " &middot; ")
      .replace(/\s-\s/g, " &minus; ")
      .replace(/<=/g, "&le;")
      .replace(/>=/g, "&ge;");
  }

  static formatOperatorHtml(op) {
    if (op === "<=") return "&le;";
    if (op === ">=") return "&ge;";
    if (op === "!=") return "&ne;";
    return escapeHtml(op);
  }
}

class EcrEngine {
  constructor(projectDef, options = {}) {
    this.project = JSON.parse(JSON.stringify(projectDef));
    this.lang = resolveActiveLang(options.lang);
    this.variables = {};
    this.equations = {};
    this.checks = [];
    this.executionOrder = [];
    this.graph = { nodes: [], edges: [] };
    this.errors = [];
    this.warnings = [];

    this._init();
  }

  _isEn() {
    return resolveActiveLang(this.lang) === "en";
  }

  _init() {
    (this.project.variables || []).forEach((v) => {
      const val = v.valor !== undefined && v.valor !== null ? Number(v.valor) : null;
      this.variables[v.simbolo] = {
        ...v,
        current_value: val,
        si_value: val !== null ? UnitRegistry.toBase(val, v.unidad) : null
      };
    });

    (this.project.equations || []).forEach((eq) => {
      this.equations[eq.id] = { ...eq };
    });

    this.checks = (this.project.checks || []).map((c) => ({ ...c }));
  }

  setVariableValue(symbol, newVal) {
    const v = this.variables[symbol];
    if (!v) return;
    v.valor = newVal;
    v.current_value = newVal;
    v.si_value = UnitRegistry.toBase(newVal, v.unidad);
    const projVar = (this.project.variables || []).find((pv) => pv.simbolo === symbol);
    if (projVar) projVar.valor = newVal;
  }

  extractDependencies(exprStr) {
    const rhs = exprStr.includes("=") ? exprStr.split("=").slice(1).join("=") : exprStr;
    const matches = rhs.match(/\b[a-zA-Z_][a-zA-Z0-9_]*\b/g) || [];
    const reserved = new Set([
      "Math",
      "log10",
      "log",
      "ln",
      "exp",
      "sqrt",
      "pow",
      "sin",
      "cos",
      "tan",
      "pi",
      "PI",
      "abs"
    ]);
    const symbols = new Set();
    matches.forEach((m) => {
      if (!reserved.has(m) && this.variables[m]) {
        symbols.add(m);
      }
    });
    return Array.from(symbols);
  }

  buildGraphAndSort() {
    const adj = {};
    const inDegree = {};
    const nodes = new Set();
    const edges = [];

    Object.keys(this.variables).forEach((sym) => {
      nodes.add(sym);
      adj[sym] = [];
      inDegree[sym] = 0;
    });

    Object.values(this.equations).forEach((eq) => {
      const outVar = eq.output_var;
      if (!this.variables[outVar]) {
        throw new Error(
          this._isEn()
            ? `Equation '${eq.nombre || eq.id}' references undeclared variable '${outVar}'.`
            : `La ecuación '${eq.nombre || eq.id}' refiere a la variable no declarada '${outVar}'.`
        );
      }
      const inVars = this.extractDependencies(eq.expresion);
      inVars.forEach((inVar) => {
        adj[inVar].push(outVar);
        inDegree[outVar] = (inDegree[outVar] || 0) + 1;
        edges.push({ from: inVar, to: outVar, eqId: eq.id });
      });
    });

    // Kahn's topological sort
    const queue = [];
    nodes.forEach((node) => {
      if (inDegree[node] === 0) queue.push(node);
    });

    const sorted = [];
    while (queue.length > 0) {
      const u = queue.shift();
      sorted.push(u);
      (adj[u] || []).forEach((v) => {
        inDegree[v]--;
        if (inDegree[v] === 0) queue.push(v);
      });
    }

    if (sorted.length < nodes.size) {
      const cycleNodes = Array.from(nodes).filter((n) => inDegree[n] > 0);
      throw new Error(
        this._isEn()
          ? `Circular dependency detected among variables: ${cycleNodes.join(" → ")}. Calculation cannot be evaluated.`
          : `Dependencia circular detectada entre las variables: ${cycleNodes.join(" → ")}. El cálculo no puede evaluarse.`
      );
    }

    const eqOrder = [];
    sorted.forEach((sym) => {
      const eq = Object.values(this.equations).find((e) => e.output_var === sym);
      if (eq) eqOrder.push(eq.id);
    });

    this.executionOrder = eqOrder;
    this.graph = {
      nodes: Array.from(nodes).map((n) => ({
        id: n,
        label: n,
        type: this.variables[n].tipo
      })),
      edges
    };

    return eqOrder;
  }

  calculate() {
    this.errors = [];
    this.warnings = [];

    // Recompute SI base for all input variables
    Object.values(this.variables).forEach((v) => {
      if (v.tipo === "entrada") {
        v.si_value = v.current_value !== null ? UnitRegistry.toBase(v.current_value, v.unidad) : null;
      } else {
        v.current_value = null;
        v.si_value = null;
      }
    });

    try {
      this.buildGraphAndSort();
    } catch (err) {
      this.errors.push(err.message);
      return false;
    }

    this.executionOrder.forEach((eqId) => {
      const eq = this.equations[eqId];
      try {
        this._evaluateEquation(eq);
      } catch (err) {
        this.errors.push(
          this._isEn()
            ? `Error in '${eq.nombre || eq.id}': ${err.message}`
            : `Error en '${eq.nombre || eq.id}': ${err.message}`
        );
      }
    });

    this._evaluateChecks();
    return this.errors.length === 0;
  }

  _evaluateEquation(eq) {
    const outSym = eq.output_var;
    const targetVar = this.variables[outSym];
    if (!targetVar) {
      throw new Error(
        this._isEn()
          ? `Output variable '${outSym}' is not declared.`
          : `Variable de salida '${outSym}' no declarada.`
      );
    }

    const rhs = eq.expresion.includes("=")
      ? eq.expresion.split("=").slice(1).join("=").trim()
      : eq.expresion.trim();

    // Basic syntactic allowlist check before evaluation
    if (/[;{}\[\]`$\\]|window|document|eval|Function|constructor|proto/i.test(rhs)) {
      throw new Error(
        this._isEn()
          ? "Expression contains disallowed tokens."
          : "La expresión contiene tokens no permitidos."
      );
    }

    const deps = this.extractDependencies(rhs);
    const contextSI = {};
    const contextDeclared = {};

    deps.forEach((sym) => {
      const v = this.variables[sym];
      if (v.current_value === null || v.current_value === undefined || Number.isNaN(v.current_value)) {
        throw new Error(
          this._isEn()
            ? `Variable '${sym}' does not have a valid numeric value.`
            : `La variable '${sym}' no posee un valor numérico válido.`
        );
      }
      contextDeclared[sym] = v.current_value;
      contextSI[sym] = UnitRegistry.toBase(v.current_value, v.unidad);
    });

    const helperNames = ["Math", "pi", "PI", "log10", "log", "ln", "sqrt", "pow", "abs", "sin", "cos", "tan", "exp"];
    const helperVals = [
      Math,
      Math.PI,
      Math.PI,
      Math.log10,
      Math.log,
      Math.log,
      Math.sqrt,
      Math.pow,
      Math.abs,
      Math.sin,
      Math.cos,
      Math.tan,
      Math.exp
    ];

    const evalFunc = new Function(
      ...helperNames,
      ...Object.keys(contextSI),
      `"use strict"; return (${rhs});`
    );

    const resultSI = evalFunc(...helperVals, ...Object.values(contextSI));
    if (typeof resultSI !== "number" || !Number.isFinite(resultSI)) {
      throw new Error(
        this._isEn()
          ? "Evaluated result is not a finite number (check zero divisors or arguments)."
          : "El resultado evaluado no es un número finito (verifique divisores nulos o argumentos)."
      );
    }

    const targetUnit = targetVar.unidad || eq.output_unit || "";
    const resultDeclared = UnitRegistry.fromBase(resultSI, targetUnit);

    targetVar.si_value = resultSI;
    targetVar.current_value = resultDeclared;
    eq.calculated_value = resultDeclared;
    eq.calculated_si = resultSI;
    eq.substitution_html = this._buildSubstitutionHtml(eq, contextDeclared, contextSI);
  }

  _buildSubstitutionHtml(eq, contextDeclared, contextSI) {
    const outVar = this.variables[eq.output_var];
    const rhs = eq.expresion.includes("=")
      ? eq.expresion.split("=").slice(1).join("=").trim()
      : eq.expresion.trim();

    let substDeclared = escapeHtml(rhs);
    let substSI = escapeHtml(rhs);
    let usesNonBaseInput = false;

    Object.keys(contextDeclared)
      .sort((a, b) => b.length - a.length)
      .forEach((sym) => {
        const v = this.variables[sym];
        const uInfo = UnitRegistry.getUnitInfo(v.unidad);
        const unitLbl = uInfo.label && uInfo.label !== "—" ? ` ${escapeHtml(uInfo.label)}` : "";
        const baseLbl = uInfo.baseLabel && uInfo.baseLabel !== "—" ? ` ${escapeHtml(uInfo.baseLabel)}` : "";
        if (Math.abs(uInfo.factor - 1.0) > 1e-12) usesNonBaseInput = true;

        const declToken = `(${formatEngineeringNumberHtml(contextDeclared[sym], 4, this.lang)}<span class="m-unit">${unitLbl}</span>)`;
        const siToken = `(${formatEngineeringNumberHtml(contextSI[sym], 4, this.lang)}<span class="m-unit">${baseLbl}</span>)`;
        const regex = new RegExp(`\\b${sym}\\b`, "g");
        substDeclared = substDeclared.replace(regex, declToken);
        substSI = substSI.replace(regex, siToken);
      });

    const pretty = (s) =>
      s
        .replace(/\bMath\.PI\b|\bpi\b/g, "&pi;")
        .replace(/\bMath\.log10\b|\blog10\b/g, "log<sub>10</sub>")
        .replace(/\bMath\.sqrt\b|\bsqrt\b/g, "&radic;")
        .replace(/\*\*([0-9.]+)/g, "<sup>$1</sup>")
        .replace(/\s\*\s/g, " &middot; ")
        .replace(/\s-\s/g, " &minus; ");

    const lhsSym = MathFormatter.formatSymbolHtml(outVar.simbolo);
    return {
      declared: `${lhsSym} = ${pretty(substDeclared)}`,
      si: usesNonBaseInput ? `${lhsSym} = ${pretty(substSI)}` : null
    };
  }

  _evaluateChecks() {
    this.checks.forEach((chk) => {
      const lhsObj = this.variables[chk.lhs_var];
      const lhsVal = lhsObj ? lhsObj.current_value : NaN;
      const lhsUnit = lhsObj ? lhsObj.unidad : "";
      const lhsSI = lhsObj && lhsVal !== null ? UnitRegistry.toBase(lhsVal, lhsUnit) : NaN;

      let rhsVal = NaN;
      let rhsSI = NaN;
      let rhsUnit = chk.rhs_unit || lhsUnit;
      let rhsLabel = "";

      if (chk.rhs_var && this.variables[chk.rhs_var]) {
        const rhsObj = this.variables[chk.rhs_var];
        rhsVal = rhsObj.current_value;
        rhsUnit = rhsObj.unidad;
        rhsSI = rhsVal !== null ? UnitRegistry.toBase(rhsVal, rhsUnit) : NaN;
        const rLbl = UnitRegistry.getUnitInfo(rhsUnit).label;
        rhsLabel = `${chk.rhs_var} (${formatEngineeringNumber(rhsVal, 3, this.lang)}${rLbl && rLbl !== "—" ? " " + rLbl : ""})`;
        if (!UnitRegistry.areDimensionsEqual(lhsUnit, rhsUnit)) {
          this.warnings.push(
            this._isEn()
              ? `Check '${chk.id}': incompatible dimensions between '${chk.lhs_var}' (${lhsUnit}) and '${chk.rhs_var}' (${rhsUnit}).`
              : `Verificación '${chk.id}': dimensiones incompatibles entre '${chk.lhs_var}' (${lhsUnit}) y '${chk.rhs_var}' (${rhsUnit}).`
          );
        }
      } else if (chk.rhs_val !== undefined) {
        rhsVal = Number(chk.rhs_val);
        rhsSI = UnitRegistry.toBase(rhsVal, rhsUnit);
        const rLbl = UnitRegistry.getUnitInfo(rhsUnit).label;
        rhsLabel = `${formatEngineeringNumber(rhsVal, 3, this.lang)}${rLbl && rLbl !== "—" ? " " + rLbl : ""}`;
      }

      let isPass = false;
      let margin = 0;

      if (Number.isFinite(lhsSI) && Number.isFinite(rhsSI)) {
        if (chk.op === "<=") {
          isPass = lhsSI <= rhsSI;
          margin = rhsSI !== 0 ? ((rhsSI - lhsSI) / Math.abs(rhsSI)) * 100 : 0;
        } else if (chk.op === ">=") {
          isPass = lhsSI >= rhsSI;
          margin = rhsSI !== 0 ? ((lhsSI - rhsSI) / Math.abs(rhsSI)) * 100 : 0;
        } else if (chk.op === "<") {
          isPass = lhsSI < rhsSI;
          margin = rhsSI !== 0 ? ((rhsSI - lhsSI) / Math.abs(rhsSI)) * 100 : 0;
        } else if (chk.op === ">") {
          isPass = lhsSI > rhsSI;
          margin = rhsSI !== 0 ? ((lhsSI - rhsSI) / Math.abs(rhsSI)) * 100 : 0;
        }
      }

      const safetyFactor =
        Number.isFinite(lhsSI) && Number.isFinite(rhsSI) && lhsSI > 0 && rhsSI > 0
          ? chk.op.includes("<")
            ? rhsSI / lhsSI
            : lhsSI / rhsSI
          : null;

      chk.lhs_val = lhsVal;
      chk.lhs_unit = UnitRegistry.getUnitInfo(lhsUnit).label;
      chk.rhs_eval = rhsVal;
      chk.rhs_unit_label = UnitRegistry.getUnitInfo(rhsUnit).label;
      chk.rhs_label = rhsLabel;
      chk.is_pass = isPass;
      chk.margin_pct = margin;
      chk.safety_factor = safetyFactor;
      chk.status = this._isEn() ? (isPass ? "PASS" : "FAIL") : (isPass ? "CONFORME" : "NO CONFORME");
    });
  }
}

if (typeof window !== "undefined") {
  window.escapeHtml = escapeHtml;
  window.formatEngineeringNumber = formatEngineeringNumber;
  window.formatEngineeringNumberHtml = formatEngineeringNumberHtml;
  window.UnitRegistry = UnitRegistry;
  window.MathFormatter = MathFormatter;
  window.EcrEngine = EcrEngine;
}
