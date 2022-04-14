/**
 * engineering-calculation-report (ECR) — Curated Engineering Calculation Presets
 * Declarative calculation definitions with SI units, formulas, checks, and metadata.
 * Dedicated to the Public Domain under CC0 1.0 Universal.
 */

const ECR_PRESETS = {
  mechanical_torsion: {
    id: "mechanical_torsion",
    title: "Cálculo y verificación de eje a torsión pura",
    discipline: "Ingeniería Mecánica — Elementos de Máquinas",
    standard: "DIN 743 / Criterio de tensión cortante máxima (Tresca)",
    author: "Oficina Técnica — Cálculo Mecánico",
    reviewer: "Revisión de Ingeniería",
    approver: "Responsable de Proyecto",
    organization: "Memoria de Cálculo — Ejemplo Técnico",
    project: "Eje de transmisión principal — Accionamiento 15 kW",
    revision: "Rev. 01",
    date: "2026-10-19",
    description:
      "Dimensionamiento y comprobación de resistencia a torsión pura de un eje circular macizo de acero al carbono acoplado a un motorreductor industrial de 15 kW.",
    assumptions: [
      {
        id: "A1",
        desc: "Material isótropo y homogéneo operando en régimen elástico lineal (Ley de Hooke)."
      },
      {
        id: "A2",
        desc: "Sección circular maciza uniforme sin concentradores de tensión geométricos en el tramo verificado."
      },
      {
        id: "A3",
        desc: "Flexión secundaria y esfuerzo axial despreciables frente al momento torsor nominal."
      }
    ],
    variables: [
      {
        id: "P",
        simbolo: "P",
        descripcion: "Potencia nominal transmitida por el motor",
        valor: 15,
        unidad: "kW",
        tipo: "entrada",
        fuente: "Placa motor M-101"
      },
      {
        id: "n",
        simbolo: "n",
        descripcion: "Velocidad de rotación del eje",
        valor: 1450,
        unidad: "rpm",
        tipo: "entrada",
        fuente: "Catálogo de accionamiento"
      },
      {
        id: "d",
        simbolo: "d",
        descripcion: "Diámetro nominal del eje",
        valor: 35,
        unidad: "mm",
        tipo: "entrada",
        fuente: "Plano mecánico MEC-042"
      },
      {
        id: "tau_adm",
        simbolo: "tau_adm",
        descripcion: "Tensión cortante admisible (acero SAE 1045)",
        valor: 60,
        unidad: "MPa",
        tipo: "entrada",
        fuente: "DIN 743 / factor de seguridad S = 2,5"
      },
      {
        id: "omega",
        simbolo: "omega",
        descripcion: "Velocidad angular de rotación",
        unidad: "rad/s",
        tipo: "calculada"
      },
      {
        id: "T",
        simbolo: "T",
        descripcion: "Momento torsor nominal transmitido",
        unidad: "N*m",
        tipo: "calculada"
      },
      {
        id: "J",
        simbolo: "J",
        descripcion: "Momento polar de inercia de la sección",
        unidad: "mm^4",
        tipo: "calculada"
      },
      {
        id: "tau_max",
        simbolo: "tau_max",
        descripcion: "Tensión cortante máxima periférica",
        unidad: "MPa",
        tipo: "calculada"
      }
    ],
    equations: [
      {
        id: "vel_angular",
        nombre: "Velocidad angular",
        latex_formula: "\\omega = 2 \\pi \\cdot n",
        html_formula: "<var>&omega;</var> = 2&pi; &middot; <var>n</var>",
        expresion: "omega = 2 * pi * n",
        output_var: "omega",
        output_unit: "rad/s"
      },
      {
        id: "momento_torsor",
        nombre: "Momento torsor transmitido",
        latex_formula: "T = \\frac{P}{\\omega}",
        html_formula:
          "<var>T</var> = <span class=\"m-frac\"><span class=\"m-num\"><var>P</var></span><span class=\"m-den\"><var>&omega;</var></span></span>",
        expresion: "T = P / omega",
        output_var: "T",
        output_unit: "N*m"
      },
      {
        id: "momento_polar",
        nombre: "Momento polar de inercia",
        latex_formula: "J = \\frac{\\pi \\cdot d^4}{32}",
        html_formula:
          "<var>J</var> = <span class=\"m-frac\"><span class=\"m-num\">&pi; &middot; <var>d</var><sup>4</sup></span><span class=\"m-den\">32</span></span>",
        expresion: "J = pi * d**4 / 32",
        output_var: "J",
        output_unit: "mm^4"
      },
      {
        id: "tension_cortante",
        nombre: "Tensión cortante máxima de torsión",
        latex_formula: "\\tau_{max} = \\frac{T \\cdot (d / 2)}{J}",
        html_formula:
          "<var>&tau;</var><sub>max</sub> = <span class=\"m-frac\"><span class=\"m-num\"><var>T</var> &middot; (<var>d</var> / 2)</span><span class=\"m-den\"><var>J</var></span></span>",
        expresion: "tau_max = T * (d / 2) / J",
        output_var: "tau_max",
        output_unit: "MPa"
      }
    ],
    checks: [
      {
        id: "check_tension",
        descripcion:
          "Resistencia mecánica: la tensión tangencial máxima debe ser menor o igual a la tensión admisible del acero",
        expresion: "tau_max <= tau_adm",
        lhs_var: "tau_max",
        op: "<=",
        rhs_var: "tau_adm",
        severidad: "error",
        norma: "DIN 743 / Tresca"
      }
    ]
  },

  steam_pipe_sizing: {
    id: "steam_pipe_sizing",
    title: "Dimensionamiento y verificación de cañería de vapor saturado",
    discipline: "Ingeniería Termomecánica — Redes de Vapor",
    standard: "ASME B31.1 / Criterios de velocidad en líneas de vapor saturado",
    author: "Oficina Técnica — Servicios Auxiliares",
    reviewer: "Revisión de Procesos",
    approver: "Responsable de Proyecto",
    organization: "Memoria de Cálculo — Ejemplo Técnico",
    project: "Ramal de distribución de vapor saturado 7 bar (g) — DN 100 Sch 40",
    revision: "Rev. 01",
    date: "2026-10-19",
    description:
      "Cálculo de sección interior útil, caudal volumétrico y velocidad de circulación en una cañería de acero al carbono DN 100 (4 pulg) Sch 40 que transporta vapor saturado seco a 7 bar relativos.",
    assumptions: [
      {
        id: "A1",
        desc: "Vapor saturado seco (título x = 0,98) con purgado efectivo de condensado en régimen permanente."
      },
      {
        id: "A2",
        desc: "Flujo unidimensional estacionario con densidad media constante en el tramo analizado."
      },
      {
        id: "A3",
        desc: "Velocidad límite de diseño para vapor saturado seco: v_adm = 30 m/s para controlar erosión y golpe de ariete."
      }
    ],
    variables: [
      {
        id: "m_dot",
        simbolo: "m_dot",
        descripcion: "Caudal másico de vapor de diseño",
        valor: 3400,
        unidad: "kg/h",
        tipo: "entrada",
        fuente: "Balance térmico de planta"
      },
      {
        id: "v_esp",
        simbolo: "v_esp",
        descripcion: "Volumen específico del vapor saturado a 7 bar (g)",
        valor: 0.2404,
        unidad: "m^3/kg",
        tipo: "entrada",
        fuente: "Tablas IAPWS-IF97"
      },
      {
        id: "D_ext",
        simbolo: "D_ext",
        descripcion: "Diámetro exterior nominal cañería 4 pulg Sch 40",
        valor: 114.3,
        unidad: "mm",
        tipo: "entrada",
        fuente: "ASME B36.10M"
      },
      {
        id: "espesor",
        simbolo: "espesor",
        descripcion: "Espesor de pared nominal Sch 40",
        valor: 6.02,
        unidad: "mm",
        tipo: "entrada",
        fuente: "ASME B36.10M"
      },
      {
        id: "v_adm",
        simbolo: "v_adm",
        descripcion: "Velocidad máxima admisible de vapor saturado",
        valor: 30.0,
        unidad: "m/s",
        tipo: "entrada",
        fuente: "Criterio ASME B31.1 / buena práctica"
      },
      {
        id: "d_int",
        simbolo: "d_int",
        descripcion: "Diámetro interior útil de paso",
        unidad: "mm",
        tipo: "calculada"
      },
      {
        id: "Q_vol",
        simbolo: "Q_vol",
        descripcion: "Caudal volumétrico horario de vapor",
        unidad: "m^3/h",
        tipo: "calculada"
      },
      {
        id: "Area",
        simbolo: "Area",
        descripcion: "Área de sección transversal interior",
        unidad: "m^2",
        tipo: "calculada"
      },
      {
        id: "vel_flujo",
        simbolo: "vel_flujo",
        descripcion: "Velocidad media de circulación del vapor",
        unidad: "m/s",
        tipo: "calculada"
      }
    ],
    equations: [
      {
        id: "diametro_interior",
        nombre: "Diámetro interior útil",
        latex_formula: "d_{int} = D_{ext} - 2 \\cdot e",
        html_formula:
          "<var>d</var><sub>int</sub> = <var>D</var><sub>ext</sub> &minus; 2 &middot; <var>espesor</var>",
        expresion: "d_int = D_ext - 2 * espesor",
        output_var: "d_int",
        output_unit: "mm"
      },
      {
        id: "caudal_volumetrico",
        nombre: "Caudal volumétrico de vapor",
        latex_formula: "Q_{vol} = \\dot{m} \\cdot v_{esp}",
        html_formula:
          "<var>Q</var><sub>vol</sub> = <var>m&#775;</var> &middot; <var>v</var><sub>esp</sub>",
        expresion: "Q_vol = m_dot * v_esp",
        output_var: "Q_vol",
        output_unit: "m^3/h"
      },
      {
        id: "area_paso",
        nombre: "Área de sección interior",
        latex_formula: "A = \\frac{\\pi \\cdot d_{int}^2}{4}",
        html_formula:
          "<var>A</var> = <span class=\"m-frac\"><span class=\"m-num\">&pi; &middot; <var>d</var><sub>int</sub><sup>2</sup></span><span class=\"m-den\">4</span></span>",
        expresion: "Area = pi * d_int**2 / 4",
        output_var: "Area",
        output_unit: "m^2"
      },
      {
        id: "velocidad_vapor",
        nombre: "Velocidad de flujo del vapor",
        latex_formula: "v = \\frac{Q_{vol}}{A}",
        html_formula:
          "<var>v</var> = <span class=\"m-frac\"><span class=\"m-num\"><var>Q</var><sub>vol</sub></span><span class=\"m-den\"><var>A</var></span></span>",
        expresion: "vel_flujo = Q_vol / Area",
        output_var: "vel_flujo",
        output_unit: "m/s"
      }
    ],
    checks: [
      {
        id: "check_velocidad",
        descripcion:
          "Erosión y golpe de ariete: la velocidad del vapor saturado debe ser menor o igual a la velocidad admisible",
        expresion: "vel_flujo <= v_adm",
        lhs_var: "vel_flujo",
        op: "<=",
        rhs_var: "v_adm",
        severidad: "error",
        norma: "ASME B31.1"
      }
    ]
  },

  pressure_vessel_asme: {
    id: "pressure_vessel_asme",
    title: "Espesor mínimo de envolvente cilíndrica a presión interna",
    discipline: "Ingeniería de Recipientes a Presión",
    standard: "ASME Sección VIII, División 1, Párrafo UG-27(c)(1)",
    author: "Oficina Técnica — Recipientes y Calderería",
    reviewer: "Revisión Estructural",
    approver: "Responsable de Proyecto",
    organization: "Memoria de Cálculo — Ejemplo Técnico",
    project: "Acumulador neumático cilíndrico vertical — 3000 L / 11,5 bar",
    revision: "Rev. 02",
    date: "2026-10-19",
    description:
      "Determinación del espesor mínimo requerido de una envolvente cilíndrica de pared delgada sometida a presión interna de diseño con eficiencia de junta soldada y sobreespesor de corrosión.",
    assumptions: [
      {
        id: "A1",
        desc: "Envolvente cilíndrica de pared delgada: t <= 0,5 · R y P <= 0,385 · S · E."
      },
      {
        id: "A2",
        desc: "Material de envolvente: chapa de acero al carbono ASTM A516 Grado 70 a 50 °C."
      },
      {
        id: "A3",
        desc: "Junta longitudinal a tope con radiografiado por muestreo: eficiencia E = 0,85 (ASME UW-12)."
      }
    ],
    variables: [
      {
        id: "P_dis",
        simbolo: "P_dis",
        descripcion: "Presión interna manométrica de diseño",
        valor: 1.15,
        unidad: "MPa",
        tipo: "entrada",
        fuente: "Hoja de datos de proceso"
      },
      {
        id: "R_int",
        simbolo: "R_int",
        descripcion: "Radio interior de la envolvente cilíndrica",
        valor: 550,
        unidad: "mm",
        tipo: "entrada",
        fuente: "Geometría de diseño"
      },
      {
        id: "S_adm",
        simbolo: "S_adm",
        descripcion: "Tensión admisible del material (SA-516 Gr. 70)",
        valor: 138,
        unidad: "MPa",
        tipo: "entrada",
        fuente: "ASME Sección II Parte D"
      },
      {
        id: "E_junta",
        simbolo: "E_junta",
        descripcion: "Eficiencia de junta soldada longitudinal",
        valor: 0.85,
        unidad: "dimensionless",
        tipo: "entrada",
        fuente: "ASME UW-12 Tipo 1 (Spot)"
      },
      {
        id: "CA",
        simbolo: "CA",
        descripcion: "Sobreespesor por corrosión interior",
        valor: 1.5,
        unidad: "mm",
        tipo: "entrada",
        fuente: "Servicio aire comprimido húmedo"
      },
      {
        id: "t_comercial",
        simbolo: "t_comercial",
        descripcion: "Espesor comercial de chapa adoptado",
        valor: 8.0,
        unidad: "mm",
        tipo: "entrada",
        fuente: "Chapa laminada comercial"
      },
      {
        id: "t_min_asme",
        simbolo: "t_min_asme",
        descripcion: "Espesor mínimo requerido según UG-27 (con corrosión)",
        unidad: "mm",
        tipo: "calculada"
      }
    ],
    equations: [
      {
        id: "espesor_ug27",
        nombre: "Espesor mínimo de envolvente según ASME UG-27(c)(1)",
        latex_formula: "t_{min} = \\frac{P \\cdot R}{S \\cdot E - 0.6 \\cdot P} + CA",
        html_formula:
          "<var>t</var><sub>min</sub> = <span class=\"m-frac\"><span class=\"m-num\"><var>P</var><sub>dis</sub> &middot; <var>R</var><sub>int</sub></span><span class=\"m-den\"><var>S</var><sub>adm</sub> &middot; <var>E</var><sub>junta</sub> &minus; 0,6 &middot; <var>P</var><sub>dis</sub></span></span> + <var>CA</var>",
        expresion: "t_min_asme = (P_dis * R_int) / (S_adm * E_junta - 0.6 * P_dis) + CA",
        output_var: "t_min_asme",
        output_unit: "mm"
      }
    ],
    checks: [
      {
        id: "check_espesor",
        descripcion:
          "Integridad estructural: el espesor comercial adoptado debe ser mayor o igual al espesor mínimo reglamentario",
        expresion: "t_comercial >= t_min_asme",
        lhs_var: "t_comercial",
        op: ">=",
        rhs_var: "t_min_asme",
        severidad: "error",
        norma: "ASME VIII Div. 1 UG-27"
      }
    ]
  },

  pumping_head_loss: {
    id: "pumping_head_loss",
    title: "Cálculo hidráulico de bombeo y pérdida de carga",
    discipline: "Ingeniería Hidráulica y Fluidodinámica",
    standard: "Darcy-Weisbach / Factor de fricción Swamee-Jain",
    author: "Oficina Técnica — Fluidos y Bombeo",
    reviewer: "Revisión de Procesos",
    approver: "Responsable de Proyecto",
    organization: "Memoria de Cálculo — Ejemplo Técnico",
    project: "Circuito de recirculación de agua industrial — Línea DN 80",
    revision: "Rev. 01",
    date: "2026-10-19",
    description:
      "Evaluación de velocidad en tubería, número de Reynolds, factor de fricción turbulento (Swamee-Jain), pérdida de carga distribuida, altura manométrica total y potencia hidráulica neta.",
    assumptions: [
      {
        id: "A1",
        desc: "Agua limpia a 25 °C (densidad rho = 997 kg/m³, viscosidad cinemática nu = 1,0e-6 m²/s)."
      },
      {
        id: "A2",
        desc: "Cañería de acero comercial nuevo con rugosidad absoluta eps = 0,045 mm y flujo turbulento (Re > 4000)."
      },
      {
        id: "A3",
        desc: "Aceleración de la gravedad estándar g = 9,80665 m/s²; longitud ingresada como longitud equivalente total."
      }
    ],
    variables: [
      {
        id: "Q_m3h",
        simbolo: "Q_m3h",
        descripcion: "Caudal de bombeo en servicio continuo",
        valor: 42.0,
        unidad: "m^3/h",
        tipo: "entrada",
        fuente: "Requerimiento de proceso"
      },
      {
        id: "D_mm",
        simbolo: "D_mm",
        descripcion: "Diámetro interior de cañería",
        valor: 80.0,
        unidad: "mm",
        tipo: "entrada",
        fuente: "Tubería DN 80"
      },
      {
        id: "eps",
        simbolo: "eps",
        descripcion: "Rugosidad absoluta de pared (acero comercial)",
        valor: 0.045,
        unidad: "mm",
        tipo: "entrada",
        fuente: "Tabla de rugosidades Moody"
      },
      {
        id: "L_m",
        simbolo: "L_m",
        descripcion: "Longitud equivalente total de cañería",
        valor: 95.0,
        unidad: "m",
        tipo: "entrada",
        fuente: "Isométrico de tuberías"
      },
      {
        id: "H_estatica",
        simbolo: "H_estatica",
        descripcion: "Diferencia de cota geométrica (altura estática)",
        valor: 14.0,
        unidad: "m",
        tipo: "entrada",
        fuente: "Relevamiento de niveles"
      },
      {
        id: "rho",
        simbolo: "rho",
        descripcion: "Densidad del agua a 25 °C",
        valor: 997.0,
        unidad: "kg/m^3",
        tipo: "entrada",
        fuente: "Propiedad termofísica"
      },
      {
        id: "nu",
        simbolo: "nu",
        descripcion: "Viscosidad cinemática del agua a 25 °C",
        valor: 0.000001,
        unidad: "m^2/s",
        tipo: "entrada",
        fuente: "Propiedad termofísica"
      },
      {
        id: "v_flujo",
        simbolo: "v_flujo",
        descripcion: "Velocidad media del fluido en cañería",
        unidad: "m/s",
        tipo: "calculada"
      },
      {
        id: "Re",
        simbolo: "Re",
        descripcion: "Número de Reynolds",
        unidad: "dimensionless",
        tipo: "calculada"
      },
      {
        id: "f_darcy",
        simbolo: "f_darcy",
        descripcion: "Factor de fricción de Darcy (Swamee-Jain)",
        unidad: "dimensionless",
        tipo: "calculada"
      },
      {
        id: "hf_perdida",
        simbolo: "hf_perdida",
        descripcion: "Pérdida de carga continua por fricción",
        unidad: "m",
        tipo: "calculada"
      },
      {
        id: "H_manometrica",
        simbolo: "H_manometrica",
        descripcion: "Altura manométrica total requerida",
        unidad: "m",
        tipo: "calculada"
      },
      {
        id: "Pot_hidraulica",
        simbolo: "Pot_hidraulica",
        descripcion: "Potencia hidráulica neta transferida al fluido",
        unidad: "kW",
        tipo: "calculada"
      }
    ],
    equations: [
      {
        id: "velocidad_tubo",
        nombre: "Velocidad media en tubería",
        latex_formula: "v = \\frac{Q}{\\pi D^2 / 4}",
        html_formula:
          "<var>v</var><sub>flujo</sub> = <span class=\"m-frac\"><span class=\"m-num\"><var>Q</var></span><span class=\"m-den\">&pi; &middot; <var>D</var><sup>2</sup> / 4</span></span>",
        expresion: "v_flujo = Q_m3h / (pi * D_mm**2 / 4)",
        output_var: "v_flujo",
        output_unit: "m/s"
      },
      {
        id: "num_reynolds",
        nombre: "Número de Reynolds",
        latex_formula: "Re = \\frac{v \\cdot D}{\\nu}",
        html_formula:
          "<var>Re</var> = <span class=\"m-frac\"><span class=\"m-num\"><var>v</var><sub>flujo</sub> &middot; <var>D</var></span><span class=\"m-den\"><var>&nu;</var></span></span>",
        expresion: "Re = v_flujo * D_mm / nu",
        output_var: "Re",
        output_unit: "dimensionless"
      },
      {
        id: "factor_friccion",
        nombre: "Factor de fricción de Darcy (Swamee-Jain)",
        latex_formula:
          "f = \\frac{0.25}{\\left[\\log_{10}\\left(\\frac{\\varepsilon / D}{3.7} + \\frac{5.74}{Re^{0.9}}\\right)\\right]^2}",
        html_formula:
          "<var>f</var> = <span class=\"m-frac\"><span class=\"m-num\">0,25</span><span class=\"m-den\">[log<sub>10</sub>((<var>&varepsilon;</var>/<var>D</var>)/3,7 + 5,74/<var>Re</var><sup>0,9</sup>)]<sup>2</sup></span></span>",
        expresion: "f_darcy = 0.25 / (log10((eps / D_mm) / 3.7 + 5.74 / (Re**0.9)))**2",
        output_var: "f_darcy",
        output_unit: "dimensionless"
      },
      {
        id: "perdida_darcy",
        nombre: "Pérdida de carga por fricción (Darcy-Weisbach)",
        latex_formula: "h_f = f \\cdot \\frac{L}{D} \\cdot \\frac{v^2}{2g}",
        html_formula:
          "<var>h</var><sub>f</sub> = <var>f</var> &middot; <span class=\"m-frac\"><span class=\"m-num\"><var>L</var></span><span class=\"m-den\"><var>D</var></span></span> &middot; <span class=\"m-frac\"><span class=\"m-num\"><var>v</var><sub>flujo</sub><sup>2</sup></span><span class=\"m-den\">2<var>g</var></span></span>",
        expresion: "hf_perdida = f_darcy * (L_m / D_mm) * (v_flujo**2 / (2 * 9.80665))",
        output_var: "hf_perdida",
        output_unit: "m"
      },
      {
        id: "altura_manometrica",
        nombre: "Altura manométrica total",
        latex_formula: "H_{total} = H_{estatica} + h_f",
        html_formula:
          "<var>H</var><sub>man</sub> = <var>H</var><sub>estática</sub> + <var>h</var><sub>f</sub>",
        expresion: "H_manometrica = H_estatica + hf_perdida",
        output_var: "H_manometrica",
        output_unit: "m"
      },
      {
        id: "potencia_bomba",
        nombre: "Potencia hidráulica neta",
        latex_formula: "P_h = \\rho \\cdot g \\cdot Q \\cdot H_{total}",
        html_formula:
          "<var>P</var><sub>h</sub> = <var>&rho;</var> &middot; <var>g</var> &middot; <var>Q</var> &middot; <var>H</var><sub>man</sub>",
        expresion: "Pot_hidraulica = rho * 9.80665 * Q_m3h * H_manometrica",
        output_var: "Pot_hidraulica",
        output_unit: "kW"
      }
    ],
    checks: [
      {
        id: "check_vel_hidraulica",
        descripcion:
          "Velocidad en impulsión de agua: debe mantenerse menor o igual a 2,5 m/s para controlar pérdidas y erosión",
        expresion: "v_flujo <= 2.5",
        lhs_var: "v_flujo",
        op: "<=",
        rhs_val: 2.5,
        rhs_unit: "m/s",
        severidad: "warning",
        norma: "Hydraulic Institute"
      }
    ]
  }
};
