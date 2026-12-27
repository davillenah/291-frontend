/** The names of what the discipline harnesses ask for. Their schemas carry only identifiers in English, so the screen names them here; one that is not here is shown by its identifier, as words. */
type Lang = string;

const FIELDS_ES: Record<string, string> = {
  additional: "Adicional", admissible: "Admisible", air: "Aire", allocation: "Asignación de fuentes", ambient: "Temperatura ambiente", ambient_temp: "Temperatura ambiente", approved_fingerprint: "Huella aprobada", approved_upstream_fingerprint: "Huella aprobada aguas arriba",
  area: "Superficie", assumed_existing_ib: "Corriente existente supuesta", assumed_level: "Nivel de cortocircuito supuesto", assumptions: "Valores adoptados", audience: "Destinatario de cada documento", autonomy: "Autonomía", auxiliary: "Consumo auxiliar", bathrooms: "Baños",
  board: "Tablero", board_electrodes: "Electrodos por tablero", board_spare: "Reserva de los tableros", boards: "Tableros", busbar: "Barras", busbar_icw: "Icw de las barras", busbar_in: "In de las barras", cable_by_group: "Cable por grupo", cable_insulation: "Aislación del cable",
  cable_material: "Material del cable", cable_rated_voltage: "Tensión asignada del cable", cable_types: "Tipos de cable", cables: "Cables", calculation: "Memoria de cálculo", calculation_code: "Código de la memoria", candidates: "Candidatos", capacity: "Capacidad", catalogue: "Catálogo",
  charging_points: "Puntos de carga", checklist: "Lista de verificación", circuit: "Circuito", circuit_a: "Circuito A", circuits: "Circuitos", cited_documents: "Documentos citados", client: "Cliente", code: "Código", conditions: "Condiciones", conductor_class: "Clase del conductor",
  conductor_material: "Material del conductor", copper_loss: "Pérdidas en el cobre", corner_clearance: "Distancia a las esquinas", count: "Cantidad", cover_shades_sun: "La tapa protege del sol", cp: "Calor específico", criteria: "Criterios", current: "Corriente", curve: "Curva",
  d2_column: "Columna de la tabla D2", dc_detection: "Detección de corriente continua", declared: "Declarado", deliver: "Entregar", delta_t: "Diferencia de temperatura", density: "Densidad", description: "Descripción", design: "Diseño", devices: "Dispositivos", distance: "Distancia",
  document_model: "Modelo de documento", earth_resistance: "Resistencia de puesta a tierra", earth_resistance_max: "Resistencia máxima de puesta a tierra", earthing_electrode: "Electrodo de puesta a tierra", earthing_system: "Esquema de conexión a tierra", enclosures: "Envolventes", envelope: "Envolvente",
  equipment: "Equipos", essential: "Esencial", existing_ib: "Corriente existente", existing_in: "In existente", fault_duration: "Duración de la falla", fed_from: "Alimentado desde", fed_together: "Alimentados en conjunto", feeder_id: "Alimentador", feeders: "Alimentadores",
  foot_switch: "Interruptor al pie", foot_switch_loads: "Cargas con interruptor al pie", frequency: "Frecuencia", grouped_circuits: "Circuitos agrupados", growth: "Crecimiento previsto", height: "Altura", hfg: "Calor latente de vaporización", icu: "Icu", id: "Identificación", in: "In",
  incomer_cores: "Conductores de la acometida", incomers: "Acometidas", infiltration: "Infiltración", insulation: "Aislación", internal_diameter: "Diámetro interior", issue_date: "Fecha de emisión", item: "Elemento", kind: "Tipo", length: "Longitud", length_allowance: "Margen de longitud",
  let_through_i2t: "Energía pasante I²t", level: "Nivel de cortocircuito", lighting: "Iluminación", lighting_use_factor: "Factor de uso de la iluminación", loads: "Cargas", locality: "Localidad", location: "Ubicación", locked_rotor_ratio: "Relación de corriente a rotor bloqueado",
  main_device: "Dispositivo principal", main_simultaneity: "Simultaneidad general", main_w_per_pole: "Pérdidas por polo del principal", maker_current: "Corriente del fabricante", maker_current_kinds: "Tipos con corriente del fabricante", material: "Material", max_multicore: "Sección máxima multipolar",
  max_protection: "Protección máxima", meeting_room: "Sala de reuniones", method: "Método de instalación", min_section_any: "Sección mínima general", min_section_lighting: "Sección mínima de iluminación", min_section_sockets: "Sección mínima de tomacorrientes", minimum_level: "Nivel mínimo de cortocircuito",
  minimum_origin: "Origen del nivel mínimo", motors: "Motores", mounting_height: "Altura de montaje", name: "Nombre", narrow: "Angosto", network_x_r: "Relación X/R de la red", neutral: "Con neutro", neutral_distributed: "Neutro distribuido", nominal_voltage: "Tensión nominal", norm_section: "Sección de la norma",
  observations: "Observaciones", occupants: "Ocupantes", office: "Oficina", offset: "Desplazamiento", opening_clearance: "Distancia a las aberturas", openings: "Aberturas", orientation: "Orientación", origin: "Origen", outer_diameter: "Diámetro exterior", outlet_max: "Corriente máxima por toma",
  parallel: "Conductores en paralelo", parallel_layout: "Disposición en paralelo", partition_width: "Ancho del tabique", pe_separate: "Conductor de protección separado", per_m2: "Aire por superficie", per_person: "Aire por persona", person_latent: "Calor latente por persona", person_sensible: "Calor sensible por persona",
  phase: "Fase", phase_voltage: "Tensión de fase", phases: "Cantidad de fases", placement: "Emplazamiento", power: "Potencia", power_factor: "Factor de potencia", power_factor_note: "Nota del factor de potencia", premises: "Tipo de inmueble", project: "Proyecto", protection_in: "In de la protección",
  protection_type: "Tipo de protección", protective_conductor_to: "Destino del conductor de protección", raceway_fill_max: "Ocupación máxima de la canalización", raceways: "Canalizaciones", rated_voltage: "Tensión asignada", rcd: "Sensibilidad del diferencial", rcd_by_kind: "Diferencial por tipo de carga",
  rcd_class: "Clase del diferencial", rcd_delay: "Retardo del diferencial", rcd_sensitivity: "Sensibilidad del diferencial", rcd_type: "Tipo de diferencial", reason: "Motivo", residual: "Corriente residual", resistance: "Resistencia", revision: "Revisión", rho: "Resistividad térmica del suelo", role: "Función",
  rooms: "Locales", route: "Recorrido", routes: "Recorridos", search: "Búsqueda de sección", section: "Sección", section_type: "Tipo de tramo", selectivity_remark: "Observación de selectividad", sensitivity: "Sensibilidad", shape: "Forma", shgc: "Factor solar (SHGC)", short_circuit: "Cortocircuito",
  simultaneity: "Simultaneidad", single_core_method: "Método con cables unipolares", single_line: "Unifilar", site: "Emplazamiento", sockets: "Tomacorrientes", soil: "Temperatura del suelo", soil_resistivity: "Resistividad térmica del suelo", soil_temp: "Temperatura del suelo", solar_peak: "Radiación solar máxima",
  source: "Fuente", sources: "Fuentes", spaces: "Locales", spacing: "Separación", spacing_diameters: "Separación en diámetros", spare_devices: "Dispositivos de reserva", special_use: "Uso especial", standards: "Normas", status: "Estado", subtransient_reactance: "Reactancia subtransitoria",
  summary: "Síntesis", summary_code: "Código de la síntesis", sun_exposed: "Expuesto al sol", supply: "Suministro", supply_delta_t: "Diferencia de temperatura de impulsión", switch: "Interruptor", synchronous_reactance: "Reactancia sincrónica", t_in: "Temperatura interior", t_out: "Temperatura exterior",
  tag_prefix: "Prefijo de identificación", target_power_factor: "Factor de potencia buscado", technical_specification: "Especificación técnica", third_harmonic: "Tercera armónica", tolerance: "Tolerancia", topology: "Arranque", tray_cover: "Tapa de la bandeja", type: "Tipo", typical: "Valores típicos", u: "Transmitancia (U)",
  uk: "Tensión de cortocircuito", unprotected_stretch: "Tramo sin proteger", ups_circuits: "Circuitos con UPS", upstream: "Aguas arriba", upstream_drop_unknown: "Caída aguas arriba desconocida", upstream_earthing: "Puesta a tierra aguas arriba", upstream_protection: "Protección aguas arriba",
  upstream_sk: "Potencia de cortocircuito aguas arriba", use: "Uso", utilization: "Utilización", value: "Valor", vd_lighting_sockets: "Caída de tensión: iluminación y tomacorrientes", vd_motors: "Caída de tensión: motores", vd_sectional: "Caída de tensión: seccionales", ventilation: "Ventilación",
  voltage_drop_origin: "Caída de tensión en el origen", voltage_tolerance: "Tolerancia de tensión", w_in: "Humedad absoluta interior", w_out: "Humedad absoluta exterior", wall: "Pared", wet: "Húmedo", width: "Ancho", E: "Este", H: "Horizontal", N: "Norte", S: "Sur", W: "Oeste",
};

/** The unit an identifier ends with; the longest are tried first. */
const UNITS: [string, string][] = [
  ["_kj_kg_k", "kJ/kg·K"], ["_kj_kg", "kJ/kg"], ["_kg_kg", "kg/kg"], ["_kg_m3", "kg/m³"], ["_w_m2k", "W/m²·K"], ["_km_w", "K·m/W"], ["_w_m2", "W/m²"], ["_kmw", "K·m/W"], ["_a2s", "A²s"], ["_ohm", "Ω"], ["_mva", "MVA"], ["_kva", "kVA"], ["_mm2", "mm²"], ["_pct", "%"], ["_ach", "ren/h"],
  ["_min", "min"], ["_ls", "L/s"], ["_mm", "mm"], ["_m2", "m²"], ["_ka", "kA"], ["_ma", "mA"], ["_va", "VA"], ["_kw", "kW"], ["_hz", "Hz"], ["_pu", "p.u."], ["_m", "m"], ["_w", "W"], ["_a", "A"], ["_v", "V"], ["_c", "°C"], ["_s", "s"], ["_k", "K"],
];

const MODULES_ES: Record<string, string> = {
  "board-documents": "Documentos por tablero", "board-incomers": "Acometidas de tableros", "board-thermal": "Calentamiento de tableros", "cable-list": "Lista de cables", "design-basis": "Bases de diseño", "earthing-arrangement": "Esquema de puesta a tierra", electrification: "Grado de electrificación",
  "equipment-list": "Lista de equipos", "fault-thermal": "Solicitación térmica en falla", "feeder-sizing": "Dimensionamiento de circuitos", "generator-fault-level": "Cortocircuito del grupo electrógeno", "independent-check": "Verificación independiente", "load-schedule": "Cuadro de cargas",
  "motor-circuits": "Circuitos de motores", "project-summary": "Síntesis del proyecto", "protection-selectivity": "Protecciones y selectividad", "raceway-fill": "Ocupación de canalizaciones", "reactive-compensation": "Compensación de reactiva", "short-circuit": "Cortocircuito", "socket-outlets": "Tomacorrientes",
  "source-allocation": "Asignación de fuentes", "special-locations": "Locales especiales", "standby-supply": "Suministro de respaldo", "technical-specification": "Especificación técnica", "transformer-fault-level": "Cortocircuito del transformador", "transformer-sizing": "Dimensionamiento del transformador",
  "voltage-drop": "Caída de tensión", "cooling-load": "Carga térmica", "footing-check": "Verificación de zapatas", "earthing-grid": "Malla de puesta a tierra", "lightning-risk": "Riesgo de rayo", "protective-conductor": "Conductor de protección", "soil-model": "Modelo del suelo",
  "touch-step-voltage": "Tensiones de contacto y de paso", "link-budget": "Balance del enlace", "valve-sizing": "Dimensionamiento de válvulas", "emergency-lighting": "Iluminación de emergencia", "exterior-lighting": "Iluminación exterior", "interior-lighting": "Iluminación interior", luminaires: "Luminarias",
  "lux-map": "Mapa de iluminancia", "rotating-duty": "Potencia de equipos rotantes", "mv-short-circuit": "Cortocircuito en media tensión", "pipe-sizing": "Dimensionamiento de cañerías", schedule: "Cronograma", "boq-intake": "Cómputo", "sprinkler-hydraulics": "Hidráulica de rociadores",
  "fire-pump": "Bomba de incendio", "water-supply": "Suministro de agua", "detector-layout": "Distribución de detectores", extinguishers: "Extintores", evacuation: "Evacuación", "fire-risk": "Riesgo de incendio", spaces: "Locales",
};

const DISCIPLINES_ES: Record<string, string> = {
  "tender-specification": "Pliego", "low-voltage": "Baja tensión", "medium-voltage": "Media tensión", hvac: "Climatización", lighting: "Iluminación", "earthing-lightning": "Puesta a tierra y rayos", "civil-structural": "Civil y estructuras", "fire-protection": "Protección contra incendios", telecommunications: "Telecomunicaciones",
  "instrumentation-control": "Instrumentación y control", mechanical: "Mecánica", "piping-plumbing": "Cañerías y sanitarios", photovoltaic: "Fotovoltaica", drawing: "Planos", "3d-modeling": "Modelo 3D", "project-management": "Gestión del proyecto", procurement: "Compras",
};

/** The values the low-voltage harness takes in a field that is a choice, by `module/field` or by field (its schemas only say that it is a text). The other harnesses use the same names for other things. */
const CHOICES: Record<string, string[]> = {
  "load-schedule/kind": ["lighting", "sockets", "power", "motor", "hvac", "other"], "load-schedule/phase": ["R", "S", "T"], "source-allocation/kind": ["busway", "board", "transformer", "other"], phases: ["1", "3"],
  earthing_system: ["TT", "TN-S", "TN-C-S", "TN-C", "IT"], conductor_material: ["copper", "aluminium"], cable_material: ["copper", "aluminium"], material: ["copper", "aluminium"], insulation: ["XLPE", "PVC"], cable_insulation: ["XLPE", "PVC"], rcd_type: ["AC", "A", "F", "B"], rcd_class: ["AC", "A", "F", "B"],
  curve: ["B", "C", "D", "MCCB"], topology: ["dol", "dol_ol", "dol_rcd", "star_delta", "softstarter", "vfd"], shape: ["conduit", "trunking", "tray"], role: ["main_sectional", "final"], wall: ["south", "east", "north", "west"], premises: ["dwelling", "office", "premises"], norm_section: ["771", "770"],
};

const VALUES_ES: Record<string, string> = {
  lighting: "Iluminación", sockets: "Tomacorrientes", power: "Fuerza motriz", motor: "Motor", hvac: "Climatización", other: "Otra", busway: "Blindobarra", board: "Tablero", transformer: "Transformador", copper: "Cobre", aluminium: "Aluminio", dol: "Directo", dol_ol: "Directo con relé térmico",
  dol_rcd: "Directo con diferencial", star_delta: "Estrella-triángulo", softstarter: "Arrancador suave", vfd: "Variador de frecuencia", conduit: "Caño", trunking: "Cablecanal", tray: "Bandeja", main_sectional: "Principal o seccional", final: "Terminal", south: "Sur", east: "Este", north: "Norte", west: "Oeste",
  dwelling: "Vivienda", office: "Oficina", premises: "Local", tender: "Licitación", internal: "Interno", pending: "Pendiente", in_review: "En revisión", approved: "Aprobado", short_circuit: "Cortocircuito", voltage_drop: "Caída de tensión",
};

const words = (id: string) => { const s = id.replace(/[_-]+/g, " ").trim(); return s.charAt(0).toUpperCase() + s.slice(1); };
const own = (map: Record<string, string>, id: string): string | undefined => (Object.prototype.hasOwnProperty.call(map, id) ? map[id] : undefined);

/** The name and the unit of a field: `length_m` is "Longitud" in "m". */
export function fieldName(id: string, lang: Lang): { name: string; unit: string } {
  const whole = own(FIELDS_ES, id);
  if (whole) return { name: lang === "es" ? whole : words(id), unit: "" };
  const [end, unit] = UNITS.find(([e]) => id.endsWith(e) && id.length > e.length) ?? ["", ""];
  const base = id.slice(0, id.length - end.length);
  return { name: (lang === "es" && own(FIELDS_ES, base)) || words(base), unit };
}
export const moduleName = (id: string, lang: Lang) => (lang === "es" && own(MODULES_ES, id)) || words(id);
export const harnessName = (id: string, lang: Lang) => (lang === "es" && own(DISCIPLINES_ES, id)) || words(id);
export const valueName = (value: string, lang: Lang) => (lang === "es" && own(VALUES_ES, value)) || value;
export const choicesOf = (discipline: string, module: string, field: string): string[] => (discipline !== "low-voltage" ? [] : CHOICES[`${module}/${field}`] ?? (Object.prototype.hasOwnProperty.call(CHOICES, field) ? CHOICES[field] : []));
