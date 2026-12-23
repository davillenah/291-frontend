type Lang = string;

/** The groups of data the modules of the harnesses ask for, as the coordinator names them in its list of requirements (`loads.circuits`). */
const DATA_ES: Record<string, string> = {
  "ac.feeder": "Alimentador de corriente alterna", "ac.loss_pct": "Pérdidas en corriente alterna (%)", "array.albedo": "Albedo del suelo", "array.azimuth": "Orientación de los módulos", "array.tilt": "Inclinación de los módulos",
  "basis.settings": "Ajustes de las bases de diseño", "bom.cables": "Cómputo de cables", "catalogue.modules": "Catálogo de módulos", "dc.loss_pct": "Pérdidas en corriente continua (%)", "dc.section": "Sección en corriente continua",
  "dc.string_count": "Cantidad de cadenas", "dc.strings": "Cadenas de módulos", "dc.voc_cold_max": "Tensión máxima en vacío con frío", "design.conditions": "Condiciones de diseño", "design.criteria": "Criterios de diseño",
  "design.evacuation_strategy": "Estrategia de evacuación", "design.standard": "Norma de diseño", "diagram.sheets": "Láminas de los diagramas", "drawing.free_zone": "Zona libre del plano", "drawing.identity": "Identificación del plano",
  "drawing.modifications_list": "Lista de modificaciones del plano", "drawing.sheet_format": "Formato de lámina", "drawing.title_block": "Rótulo", "earthing.checks": "Verificaciones de puesta a tierra", "earthing.resistance": "Resistencia de puesta a tierra",
  "earthing.system": "Esquema de conexión a tierra", "economics.money": "Datos económicos", "feeders.sections": "Secciones de alimentadores", "fit.modules": "Módulos que entran en la superficie", "grid.country": "País de la red",
  "grid.profile": "Características de la red", "interior.rooms": "Locales interiores", "inverter.ac_power": "Potencia alterna del inversor", "inverter.clipping": "Recorte del inversor", "inverter.dc_ac_ratio": "Relación entre potencia continua y alterna",
  "inverter.dc_power": "Potencia continua del inversor", "inverter.efficiency": "Rendimiento del inversor", "inverter.modules": "Módulos por inversor", "inverter.unit": "Inversor", "inverter.units": "Cantidad de inversores", "layout.areas": "Áreas de implantación",
  "layout.configuration": "Configuración de la implantación", "layout.dc_power": "Potencia continua instalada", "layout.frame": "Referencia de la implantación", "layout.high_edge_rise": "Altura del borde superior", "layout.module_area": "Superficie de módulos",
  "layout.module_count": "Cantidad de módulos", "layout.occupied_length": "Longitud ocupada", "layout.overhang_per_side": "Voladizo por lado", "layout.pitch": "Separación entre módulos", "layout.placements": "Ubicación de los módulos",
  "layout.projected_width": "Ancho proyectado", "layout.row_pitch": "Separación entre filas", "layout.rows": "Filas", "load.profile": "Perfil de consumo", "loads.boards": "Cargas por tablero", "loads.circuits": "Cargas por circuito",
  "loads.total_demand_kva": "Demanda total (kVA)", "loads.total_required_kva": "Potencia total requerida (kVA)", "luminaire.catalogue": "Catálogo de luminarias", "model.neutral": "Modelo de intercambio", "production.accumulated": "Producción acumulada",
  "production.annual": "Producción anual", "production.degradation": "Degradación anual", "production.mean_day": "Producción del día medio", "production.p90": "Producción con probabilidad del 90 %", "protection.devices": "Dispositivos de protección",
  "pv_module.datasheet": "Ficha técnica del módulo", "pv_module.electrical": "Datos eléctricos del módulo", "pv_module.length": "Largo del módulo", "pv_module.mechanical": "Datos mecánicos del módulo", "pv_module.model": "Modelo del módulo",
  "pv_module.power": "Potencia del módulo", "pv_module.weight": "Peso del módulo", "pv_module.width": "Ancho del módulo", "shading.height_losses": "Pérdidas por sombra según la altura", "shading.obstacles": "Obstáculos que dan sombra", "sheets.list": "Lista de láminas",
  "short_circuit.circuits": "Cortocircuito por circuito", "short_circuit.origin": "Cortocircuito en el origen", "site.latitude": "Latitud", "site.longitude": "Longitud", "site.mount_height": "Altura de montaje", "site.project": "Datos del proyecto y del sitio",
  "soil.resistivity": "Resistividad del suelo", "solar.monthly": "Radiación mensual", "solar.optimum_tilt": "Inclinación óptima", "solar.poa_daily": "Radiación diaria en el plano de los módulos", "spaces.list": "Lista de locales",
  "sprinklers.demand": "Demanda de rociadores", "standby.generator": "Grupo electrógeno", "storage.demand": "Demanda del almacenamiento", "storage.inverter_power": "Potencia del inversor de baterías", "structure.geometry": "Geometría de la estructura",
  "supply.short_circuit_ka": "Cortocircuito en la acometida (kA)", "supply.short_circuit_origin": "Origen del cortocircuito de la acometida", "supply.system": "Sistema de suministro", "system.type": "Tipo de sistema", "transformer.rating": "Potencia del transformador",
  "voltage_drop.circuits": "Caída de tensión por circuito", "voltage_drop.worst_pct": "Peor caída de tensión (%)", "water.demand": "Demanda de agua", "zones.schedule": "Lista de zonas",
};

const words = (id: string) => { const s = id.replace(/[._-]+/g, " ").trim(); return s.charAt(0).toUpperCase() + s.slice(1); };
export const dataName = (id: string, lang: Lang) => (lang === "es" && Object.prototype.hasOwnProperty.call(DATA_ES, id) && DATA_ES[id]) || words(id);
