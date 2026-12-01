// @ts-nocheck
import React, { useState, useMemo } from 'react';
import {
  BarChart3,
  Calculator,
  GitBranch,
  ShieldCheck,
  TrendingUp,
  Clock,
  DollarSign,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Check,
  Sliders,
  Building2,
  Mail,
  Layers,
  Sparkles,
  Lock,
  ArrowRight,
  Info,
  Scale,
  Users
} from 'lucide-react';

// ============================================================================
// DATOS AUDITADOS DEL CHALLENGE ONE G11 — TARANIS BLACK (RUTA 1: VENTAS B2B)
// ============================================================================

const PIPELINE_TOTAL = 4693630;
const CUENTAS_ACTIVAS = 20;
const HORAS_LIBERADAS_ANUAL = 18240; // 38 ejecutivos * 10h/sem * 48 sem
const EFICIENCIA_OPERATIVA_USD = 839040; // Separada del flujo neto (sin doble conteo)
const RECUPERACION_CREDITO_ANUAL = 1250000; // <4h vs 48h
const ELIMINACION_NFE_ANUAL = 390000; // Cero errores NF-e
const FLETES_EXPRES_REFERENCIA = 960000; // Nota de gobernanza logística (no sumado directo)

const ESCENARIOS = {
  conservador: {
    id: 'conservador',
    nombre: 'Conservador (25% desbloqueo)',
    tasaDesbloqueo: 0.25,
    desbloqueoPipeline: 1173407.5,
    impactoFinancieroTotal: 2157408, // Flujo financiero auditado conservador
    roiNeto: '4.8x',
    paybackMeses: 2.6
  },
  objetivo: {
    id: 'objetivo',
    nombre: 'Objetivo (35% desbloqueo)',
    tasaDesbloqueo: 0.35,
    desbloqueoPipeline: 1642770.5,
    impactoFinancieroTotal: 2626771, // Flujo financiero auditado objetivo
    roiNeto: '5.9x',
    paybackMeses: 2.1
  }
};

const MATRIZ_INICIATIVAS = [
  {
    id: 'ola1',
    ola: 'Ola 1 · Quick Win',
    nombre: 'Copiloto Comercial & Simulador B2B',
    impacto: 4.8,
    esfuerzo: 1.3,
    color: '#10b981', // Emerald
    horizonte: 'Semanas 1 – 3',
    inversion: 'USD 18,500',
    descripcion:
      'Playbook consultivo, Gem de respuesta auditada y simulador de objeciones con reglas estrictas de catálogo (ErgoPro Core USD 1,890 / 3 años garantía; SmartDesk Studio USD 3,600 / 5 años estructura).',
    kpiClave: 'Reducción de 16h a 6h/sem en carga administrativa (-60%) y 0 alucinaciones técnicas.'
  },
  {
    id: 'ola2',
    ola: 'Ola 2 · Estratégico',
    nombre: 'Motor Secuencias IF/ELSE en CRM',
    impacto: 4.1,
    esfuerzo: 2.6,
    color: '#06b6d4', // Cyan
    horizonte: 'Semanas 4 – 6',
    inversion: 'USD 34,000',
    descripcion:
      'Automatización condicional tras >4 días hábiles en estatus «Esperando contorno» o «Negociación Travada», segmentada por objeción (Plazo, Precio/TCO, Presupuesto Congelado).',
    kpiClave: 'Desbloqueo de 25% a 35% del pipeline estancado (USD 1.17M – USD 1.64M).'
  },
  {
    id: 'ola3',
    ola: 'Ola 3 · Transformación Core',
    nombre: 'Validación Crédito-ERP & NF-e (<4h)',
    impacto: 4.9,
    esfuerzo: 4.2,
    color: '#f59e0b', // Amber
    horizonte: 'Semanas 7 – 12',
    inversion: 'USD 68,000',
    descripcion:
      'Integración pre-aprobación CNPJ (>2 años) y validación automática de campos fiscales NF-e y reglas de Flete CIF (>USD 35,000 capitales Sur/Sudeste).',
    kpiClave: 'Recuperación de USD 1.25M/año por aprobación <4h + USD 390K/año por eliminación de errores NF-e.'
  },
  {
    id: 'descartado',
    ola: 'Descartado · Fuera de foco',
    nombre: 'Chatbot Genérico D2C sin HITL',
    impacto: 1.8,
    esfuerzo: 4.3,
    color: '#64748b', // Slate
    horizonte: 'No priorizado',
    inversion: 'USD 55,000 (Evitado)',
    descripcion:
      'Descartado por alto riesgo de alucinación contractual, exposición de datos personales sin consentimiento (Ley 172-13 / LGPD) y bajo encaje con venta consultiva B2B.',
    kpiClave: 'Ahorro de inversión mal asignada y mitigación de riesgo legal.'
  }
];

const LEADS_CRM = [
  {
    id: '#1042',
    empresa: 'FinCloud Tecnologías',
    contacto: 'Mariana Souza',
    rol: 'Gerente de Facilities',
    valor: 54200,
    estatus: 'Negociación Travada',
    diasSinRespuesta: 5,
    objecionTipo: 'Plazo de entrega',
    detalleObjecion: 'Requiere habilitar 20 puestos antes de auditoría operativa; teme demora estándar.',
    destinoCapitalSurSudeste: true,
    cnpjAnos: 4,
    productoResumen: '20x ErgoPro Core + 4x SmartDesk Studio'
  },
  {
    id: '#1043',
    empresa: 'LogiMax Transportes',
    contacto: 'Carlos Eduardo Prado',
    rol: 'Gerente de Compras',
    valor: 65880,
    estatus: 'Esperando contorno',
    diasSinRespuesta: 6,
    objecionTipo: 'Precio o Proveedor Actual',
    detalleObjecion: 'Compara contra silla genérica de USD 800 y pide 25% de descuento al contado.',
    destinoCapitalSurSudeste: true,
    cnpjAnos: 7,
    productoResumen: '12x ErgoPro Core + 12x SmartDesk Studio'
  },
  {
    id: '#1045',
    empresa: 'Vanguarda Logística',
    contacto: 'Ricardo Montenegro',
    rol: 'Director de Operaciones',
    valor: 44280,
    estatus: 'Negociación Travada',
    diasSinRespuesta: 5,
    objecionTipo: 'Presupuesto Congelado',
    detalleObjecion: 'CAPEX semestral cerrado; exige caso de negocio auditable para el CFO.',
    destinoCapitalSurSudeste: true,
    cnpjAnos: 5,
    productoResumen: '12x ErgoPro Core + 6x SmartDesk Studio'
  },
  {
    id: '#1050',
    empresa: 'Atlas Servicios Corporativos',
    contacto: 'Fernanda Lima',
    rol: 'Coordinadora de Compras',
    valor: 38900,
    estatus: 'Esperando contorno',
    diasSinRespuesta: 4,
    objecionTipo: 'Precio o Proveedor Actual',
    detalleObjecion: 'Proveedor tradicional ofrece mobiliario económico sin informe NR-17.',
    destinoCapitalSurSudeste: false,
    cnpjAnos: 3,
    productoResumen: '15x ErgoPro Core + 3x SmartDesk Studio'
  },
  {
    id: '#1052',
    empresa: 'Apex Capital',
    contacto: 'Henrique Vasconcelos',
    rol: 'VP de Operaciones & RR. HH.',
    valor: 82500,
    estatus: 'Negociación Travada',
    diasSinRespuesta: 7,
    objecionTipo: 'Customización / HITL',
    detalleObjecion: 'Solicita cláusulas especiales de SLA, acuerdo de datos y validación de comité.',
    destinoCapitalSurSudeste: true,
    cnpjAnos: 9,
    productoResumen: '25x ErgoPro Core + 10x SmartDesk Studio'
  }
];

const HOJA_RUTA_OLAS = [
  {
    id: 'ola-1',
    titulo: 'Ola 1 · Quick Win Comercial',
    semanas: 'Semanas 1 – 3',
    badge: 'Implementación Inmediata',
    accent: 'emerald',
    objetivo: 'Estandarizar la venta consultiva B2B y frenar concesiones de margen o datos no verificados.',
    entregables: [
      'Despliegue del Playbook Consultivo en 4 fases y matriz de las 5 objeciones frecuentes.',
      'Activación del Gem en Gemini (Modo Redacción Auditada + Modo Simulador B2B).',
      'Entrenamiento práctico de 38 ejecutivos y SDR con rúbrica de precisión técnica y TCO.'
    ],
    metricas: 'Meta: -60% en carga administrativa (de 16h a 6h/sem) y >85% adopción semanal.'
  },
  {
    id: 'ola-2',
    titulo: 'Ola 2 · Automatización CRM & Nutrición IF/ELSE',
    semanas: 'Semanas 4 – 6',
    badge: 'Escalamiento de Pipeline',
    accent: 'cyan',
    objetivo: 'Reactivar cuentas en «Esperando contorno» o «Negociación Travada» (>4 días hábiles) sin spam.',
    entregables: [
      'Flujos condicionales IF/ELSE conectados al motivo de bloqueo registrado en CRM.',
      'Plantillas dinámicas de asuntos anti-spam (<55 caracteres) y correos auditables.',
      'Protocolo de piloto comparativo A/B de 15 días en 2 puestos (sujeto a aprobación interna).'
    ],
    metricas: 'Meta: Desbloqueo de 25% (USD 1.17M) a 35% (USD 1.64M) del pipeline activo.'
  },
  {
    id: 'ola-3',
    titulo: 'Ola 3 · Integración Crédito-ERP & Cero Errores NF-e',
    semanas: 'Semanas 7 – 12',
    badge: 'Transformación Core',
    accent: 'amber',
    objetivo: 'Eliminar cuellos de botella de aprobación financiera, logística CIF y facturación.',
    entregables: [
      'Pre-validación automatizada de CNPJ (>2 años) y scoring crediticio en <4h (vs. 48h actuales).',
      'Regla de bloqueo preventivo para Flete CIF (>USD 35,000 en capitales Sur/Sudeste) y NF-e.',
      'Tablero ejecutivo auditado con trazabilidad trimestral ante el Comité de IA y Finanzas.'
    ],
    metricas: 'Meta: USD 1.25M/año recuperados en crédito ágil + USD 390K/año sin errores NF-e.'
  }
];

const formatUSD = (val) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(val);

const formatUSDDecimal = (val) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(val);

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

export default function App() {
  const [activeTab, setActiveTab] = useState('resumen');

  // --- Estado Pestaña 1: Resumen Ejecutivo & ROI ---
  const [escenarioKey, setEscenarioKey] = useState('conservador');
  const [selectedIniciativa, setSelectedIniciativa] = useState(MATRIZ_INICIATIVAS[0]);

  // --- Estado Pestaña 2: Calculadora TCO & Simulador Comercial ---
  const [cantidadPuestos, setCantidadPuestos] = useState(12);
  const [incluirSmartDesk, setIncluirSmartDesk] = useState(true);
  const [diasLaborables, setDiasLaborables] = useState(750);
  const [precioCompetidor, setPrecioCompetidor] = useState(800);
  const [modalidadPago, setModalidadPago] = useState('fases'); // 'contado' | 'credito' | 'fases'
  const [esCapitalSurSudeste, setEsCapitalSurSudeste] = useState(true);
  const [cnpjMayorDosAnos, setCnpjMayorDosAnos] = useState(true);

  // --- Estado Pestaña 3: Pipeline CRM & Motor IF/ELSE ---
  const [filtroObjecion, setFiltroObjecion] = useState('Todas');
  const [leadSeleccionadoId, setLeadSeleccionadoId] = useState('#1043');
  const [diasSinRespSim, setDiasSinRespSim] = useState(5);
  const [eventoInteraccion, setEventoInteraccion] = useState('abre_no_responde'); // 'abre_no_responde' | 'clic_duda' | 'no_abre'
  const [copiado, setCopiado] = useState(false);

  // --- Estado Pestaña 4: Gobernanza & Hoja de Ruta ---
  const [olaActiva, setOlaActiva] = useState('ola-1');

  const escenario = ESCENARIOS[escenarioKey];

  // Cálculos dinámicos Pestaña 2 (TCO & Reglas HITL)
  const calculoTCO = useMemo(() => {
    const precioErgoPro = 1890;
    const precioSmartDesk = 3600;
    const reemplazosEn3Anos = 3; // Silla económica cada 14 meses -> 3 compras en 36 meses

    const costoErgoProTotal = cantidadPuestos * precioErgoPro;
    const costoSmartDeskTotal = incluirSmartDesk ? cantidadPuestos * precioSmartDesk : 0;
    const totalPedido = costoErgoProTotal + costoSmartDeskTotal;

    const costoDiarioErgoPro = precioErgoPro / diasLaborables;
    const costoCompetidor3AnosPorPuesto = precioCompetidor * reemplazosEn3Anos;
    const costoCompetidor3AnosTotal = costoCompetidor3AnosPorPuesto * cantidadPuestos;

    const ahorroReposicionPorPuesto = costoCompetidor3AnosPorPuesto - precioErgoPro;
    const ahorroReposicionTotal = ahorroReposicionPorPuesto * cantidadPuestos;

    // Despliegue en 2 Fases (estilo LogiMax: 100% sillas + 50% escritorios en Fase 1)
    const escritoriosFase1 = incluirSmartDesk ? Math.ceil(cantidadPuestos / 2) : 0;
    const escritoriosFase2 = incluirSmartDesk ? cantidadPuestos - escritoriosFase1 : 0;
    const montoFase1 = costoErgoProTotal + escritoriosFase1 * precioSmartDesk;
    const montoFase2 = escritoriosFase2 * precioSmartDesk;

    // Reglas HITL de Gobernanza
    const montoEvaluadoCIF = modalidadPago === 'fases' ? montoFase1 : totalPedido;
    const calificaCIF = montoEvaluadoCIF > 35000 && esCapitalSurSudeste;
    const calificaCredito306090 = cnpjMayorDosAnos;
    const cuota306090 = totalPedido / 3;

    return {
      precioErgoPro,
      precioSmartDesk,
      costoErgoProTotal,
      costoSmartDeskTotal,
      totalPedido,
      costoDiarioErgoPro,
      costoCompetidor3AnosPorPuesto,
      costoCompetidor3AnosTotal,
      ahorroReposicionPorPuesto,
      ahorroReposicionTotal,
      escritoriosFase1,
      escritoriosFase2,
      montoFase1,
      montoFase2,
      montoEvaluadoCIF,
      calificaCIF,
      calificaCredito306090,
      cuota306090
    };
  }, [
    cantidadPuestos,
    incluirSmartDesk,
    diasLaborables,
    precioCompetidor,
    modalidadPago,
    esCapitalSurSudeste,
    cnpjMayorDosAnos
  ]);

  // Cálculos dinámicos Pestaña 3 (Motor IF/ELSE)
  const leadsFiltrados = useMemo(() => {
    if (filtroObjecion === 'Todas') return LEADS_CRM;
    return LEADS_CRM.filter((l) => l.objecionTipo === filtroObjecion);
  }, [filtroObjecion]);

  const leadActual = useMemo(
    () => LEADS_CRM.find((l) => l.id === leadSeleccionadoId) || LEADS_CRM[1],
    [leadSeleccionadoId]
  );

  const salidaMotorIFELSE = useMemo(() => {
    const disparadorActivo = diasSinRespSim > 4;
    const primerNombre = leadActual.contacto.split(' ')[0];

    let ramaAplicada = '';
    let asunto = '';
    let cuerpo = '';
    let alertaHITL = '';

    if (!disparadorActivo) {
      ramaAplicada = 'EN ESPERA (<= 4 días hábiles) — Sin disparo automático';
      asunto = `[En monitoreo CRM] ${leadActual.empresa}: seguimiento programado al día 5`;
      cuerpo = `Hola ${primerNombre},\n\nDejamos constancia de nuestra última conversación sobre ${leadActual.productoResumen}. Quedo atento a tus comentarios internos para avanzar cuando lo consideres oportuno.\n\nSaludos cordiales,\nEjecutivo de Cuentas B2B — Taranis Black`;
      alertaHITL = 'El motor respeta la ventana de enfriamiento de 4 días hábiles para evitar saturación comercial.';
      return { disparadorActivo, ramaAplicada, asunto, cuerpo, alertaHITL };
    }

    if (leadActual.objecionTipo === 'Plazo de entrega') {
      if (eventoInteraccion === 'abre_no_responde') {
        ramaAplicada = 'IF Objeción == Plazo de entrega → Sub-regla: Abre y no responde en 3d (Día 4)';
        asunto = `${leadActual.empresa}: cronograma escalonado en 7 días hábiles`;
        cuerpo = `Hola ${primerNombre},\n\nVi que pudiste revisar nuestra propuesta para ${leadActual.empresa}. Para evitar frenar tu operación mientras completamos todo el despliegue, podemos activar una entrega escalonada inicial en 7 días hábiles desde nuestro CD de Santa Catarina, acompañada de la ficha de conformidad NR-17 y el informe ergonómico corporativo aplicable.\n\n¿Te parece si revisamos en 15 minutos qué puestos son prioritarios para esta primera ventana?\n\nSaludos cordiales,\nEjecutivo de Cuentas B2B — Taranis Black`;
      } else if (eventoInteraccion === 'clic_duda') {
        ramaAplicada = 'IF Objeción == Plazo de entrega → Sub-regla: Clic / duda técnica';
        asunto = `${leadActual.empresa}: validación logística y ficha técnica NR-17`;
        cuerpo = `Hola ${primerNombre},\n\nGracias por revisar el detalle técnico de ${leadActual.productoResumen}. Confirmamos que ErgoPro Core cuenta con 3 años de garantía integral y SmartDesk Studio con 5 años en estructura y 2 en electrónica. Podemos coordinar un despacho parcial en 7 días hábiles desde CD Santa Catarina previa validación de dirección de entrega.\n\n¿Agendamos 15 minutos con Facilities para cerrar el cronograma?\n\nSaludos cordiales,\nEjecutivo de Cuentas B2B — Taranis Black`;
      } else {
        ramaAplicada = 'IF Objeción == Plazo de entrega → Sub-regla ELSE: No abre correo';
        asunto = `${leadActual.empresa}: reducción de fatiga postural sin esperar lote total`;
        cuerpo = `Hola ${primerNombre},\n\nRetomo brevemente nuestro contacto tras ${diasSinRespSim} días hábiles para compartirte una vía rápida: no necesitas esperar el plazo estándar completo para proteger tus puestos críticos. Podemos programar una entrega escalonada en 7 días hábiles desde CD Santa Catarina con respaldo técnico ergonómico.\n\n¿Conversamos 10 minutos esta semana para validar prioridades?\n\nSaludos cordiales,\nEjecutivo de Cuentas B2B — Taranis Black`;
      }
      alertaHITL = 'Validar disponibilidad real de stock en CD Santa Catarina antes de confirmar fecha cerrada.';
    } else if (leadActual.objecionTipo === 'Precio o Proveedor Actual') {
      if (eventoInteraccion === 'clic_duda') {
        ramaAplicada = 'ELSE IF Objeción == Precio / Proveedor → Sub-regla: Clic o duda técnica (Piloto A/B)';
        asunto = `${leadActual.empresa}: piloto comparativo de 2 puestos por 15 días`;
        cuerpo = `Hola ${primerNombre},\n\nPara que Finanzas y Compras evalúen con evidencia propia frente a alternativas económicas, proponemos activar un piloto comparativo controlado de 2 puestos completos durante 15 días (sujeto a validación interna y condiciones comerciales), contrastando fatiga postural y uso real frente a puestos convencionales sin compromiso de compra.\n\n¿Definimos qué área participaría en la prueba de 15 días?\n\nSaludos cordiales,\nEjecutivo de Cuentas B2B — Taranis Black`;
      } else if (eventoInteraccion === 'abre_no_responde') {
        ramaAplicada = 'ELSE IF Objeción == Precio / Proveedor → Sub-regla: Abre y no responde en 3d';
        asunto = `${leadActual.empresa}: comparativa TCO (USD 2.52/día) vs. reposición`;
        cuerpo = `Hola ${primerNombre},\n\nComparto el resumen financiero para comparar sin supuestos inflados: bajo un horizonte de 750 días laborables, ErgoPro Core (USD 1,890, 3 años de garantía integral y conformidad NR-17) representa USD 2.52/día por puesto y evita compras repetidas de sillas económicas (p. ej., USD 800 cada 14 meses = USD 2,400 en 3 años, un ahorro potencial de USD 510/puesto solo en reposición).\n\n¿Revisamos estos números en 15 minutos con tu equipo?\n\nSaludos cordiales,\nEjecutivo de Cuentas B2B — Taranis Black`;
      } else {
        ramaAplicada = 'ELSE IF Objeción == Precio / Proveedor → Sub-regla ELSE: No abre correo';
        asunto = `${leadActual.empresa}: garantía integral de 3 años y respaldo NR-17`;
        cuerpo = `Hola ${primerNombre},\n\nTras ${diasSinRespSim} días hábiles, te dejo 3 puntos clave de nuestra propuesta (${formatUSD(leadActual.valor)}): (1) ErgoPro Core con 3 años de garantía integral e informe ergonómico corporativo aplicable; (2) SmartDesk Studio con 5 años en estructura y 2 en electrónica; y (3) posibilidad de evaluar impacto mediante piloto comparativo acotado.\n\n¿Tiene sentido retomarlo esta semana?\n\nSaludos cordiales,\nEjecutivo de Cuentas B2B — Taranis Black`;
      }
      alertaHITL = 'Prohibido conceder descuentos unilaterales o inventar costos de rotación sin datos de RR. HH. del cliente.';
    } else if (leadActual.objecionTipo === 'Presupuesto Congelado') {
      if (eventoInteraccion === 'clic_duda' || eventoInteraccion === 'abre_no_responde') {
        ramaAplicada = 'ELSE IF Objeción == Presupuesto Congelado → Sub-regla: Interacción / Revisión CFO';
        asunto = `${leadActual.empresa}: estructura por fases para revisión del CFO`;
        cuerpo = `Hola ${primerNombre},\n\nEntiendo que con el presupuesto congelado en ${leadActual.empresa} cada desembolso exige sustento frente a Finanzas. Podemos estructurar el caso separando el costo auditado del equipamiento (ErgoPro Core USD 1,890; SmartDesk Studio USD 3,600) de las variables de ausentismo y rotación —que validaremos con los datos reales de tu RR. HH.— y evaluar un despliegue en fases o facturación 30/60/90 días (sujeta a antigüedad de CNPJ y comité financiero).\n\n¿Agendamos 15 minutos para ajustar la plantilla con Finanzas?\n\nSaludos cordiales,\nEjecutivo de Cuentas B2B — Taranis Black`;
      } else {
        ramaAplicada = 'ELSE IF Objeción == Presupuesto Congelado → Sub-regla ELSE: Sin apertura';
        asunto = `${leadActual.empresa}: opción por fases para próximo corte presupuestario`;
        cuerpo = `Hola ${primerNombre},\n\nPara facilitar tu próxima revisión presupuestaria, dejamos preparada una propuesta modular que permite iniciar con los puestos operativos más críticos y programar el resto para el siguiente trimestre, manteniendo transparencia total en flete y condiciones crediticias previas a cualquier orden.\n\n¿Quieres que te envíe el resumen ejecutivo de una página?\n\nSaludos cordiales,\nEjecutivo de Cuentas B2B — Taranis Black`;
      }
      alertaHITL = 'Flete CIF gratuito solo aplica si la fase/pedido supera USD 35,000 y entrega en capital Sur/Sudeste.';
    } else {
      ramaAplicada = 'ELSE (Customización / Escalamiento HITL) → Derivación a revisión humana';
      asunto = `${leadActual.empresa}: revisión conjunta de alcance técnico y SLA`;
      cuerpo = `Hola ${primerNombre},\n\nDado que ${leadActual.empresa} requiere condiciones específicas de alcance y cumplimiento para ${leadActual.productoResumen} (${formatUSD(leadActual.valor)}), he escalado los puntos contractuales con nuestro comité técnico-comercial para darte una respuesta formal y verificada.\n\n¿Podemos coordinar una breve llamada de 15 minutos para alinear los criterios de validación?\n\nSaludos cordiales,\nEjecutivo de Cuentas B2B — Taranis Black`;
      alertaHITL = 'OBLIGATORIO HITL: Cotizaciones >USD 50,000 o cláusulas especiales requieren revisión humana antes de envío.';
    }

    return { disparadorActivo, ramaAplicada, asunto, cuerpo, alertaHITL };
  }, [leadActual, diasSinRespSim, eventoInteraccion]);

  const handleCopyCorreo = () => {
    const textoCompleto = `Asunto: ${salidaMotorIFELSE.asunto}\n\n${salidaMotorIFELSE.cuerpo}`;
    const textArea = document.createElement('textarea');
    textArea.value = textoCompleto;
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch (err) {
      console.error('Error al copiar:', err);
    }
    document.body.removeChild(textArea);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* ====================================================================
          HEADER EJECUTIVO & NAVEGACIÓN PRINCIPAL
      ==================================================================== */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Identidad Corporativa */}
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-emerald-500/20 via-cyan-500/20 to-slate-900 border border-emerald-500/40 flex items-center justify-center shadow-lg shadow-emerald-950/50 shrink-0">
                <TrendingUp className="h-6 w-6 text-emerald-400" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                    Challenge ONE G11 · AI for Business
                  </span>
                  <span className="text-xs font-medium text-slate-400">
                    Ruta 1: IA para Ventas y Gestión Comercial
                  </span>
                </div>
                <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white mt-1">
                  Taranis Black — Centro de Comando Comercial B2B
                </h1>
              </div>
            </div>

            {/* Navegación por 4 Pestañas */}
            <nav className="flex flex-wrap gap-1.5 bg-slate-900/90 p-1.5 rounded-xl border border-slate-800">
              {[
                { id: 'resumen', label: 'Resumen Ejecutivo & ROI', icon: BarChart3 },
                { id: 'tco', label: 'Calculadora TCO & Simulador', icon: Calculator },
                { id: 'crm', label: 'Pipeline CRM & Motor IF/ELSE', icon: GitBranch },
                { id: 'gobernanza', label: 'Gobernanza & Hoja de Ruta', icon: ShieldCheck }
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                      active
                        ? 'bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 text-white border border-emerald-500/40 shadow-sm'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${active ? 'text-emerald-400' : 'text-slate-500'}`} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      {/* ====================================================================
          CONTENIDO DINÁMICO POR PESTAÑA
      ==================================================================== */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* ------------------------------------------------------------------
            PESTAÑA 1: RESUMEN EJECUTIVO & ROI
        ------------------------------------------------------------------ */}
        {activeTab === 'resumen' && (
          <div className="space-y-6">
            {/* Barra de Filtro de Escenario */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/70 border border-slate-800 rounded-2xl p-4">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Proyección de Impacto Financiero y Operativo (Año 1)
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Cifras auditadas sin doble contabilización: el flujo financiero neto se separa de la capacidad operativa liberada.
                </p>
              </div>
              <div className="flex items-center gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800 self-start sm:self-auto">
                {Object.values(ESCENARIOS).map((esc) => (
                  <button
                    key={esc.id}
                    onClick={() => setEscenarioKey(esc.id)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      escenarioKey === esc.id
                        ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {esc.nombre}
                  </button>
                ))}
              </div>
            </div>

            {/* 4 KPI Cards Superiores */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {/* KPI 1 */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 hover:border-cyan-500/40 transition-colors">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Pipeline B2B Activo
                  </span>
                  <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400">
                    <Building2 className="h-4 w-4" />
                  </div>
                </div>
                <div className="mt-3 text-2xl sm:text-3xl font-bold text-white">
                  {formatUSD(PIPELINE_TOTAL)}
                </div>
                <div className="mt-2 flex items-center gap-2 text-xs text-cyan-400">
                  <span className="px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/20 font-medium">
                    {CUENTAS_ACTIVAS} cuentas B2B
                  </span>
                  <span className="text-slate-400">Facturación base USD 48M/año</span>
                </div>
              </div>

              {/* KPI 2 */}
              <div className="bg-slate-900/80 border border-emerald-500/30 rounded-2xl p-5 shadow-lg shadow-emerald-950/20">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-emerald-300 uppercase tracking-wider">
                    Impacto Financiero Año 1
                  </span>
                  <div className="p-2 rounded-lg bg-emerald-500/15 text-emerald-400">
                    <DollarSign className="h-4 w-4" />
                  </div>
                </div>
                <div className="mt-3 text-2xl sm:text-3xl font-bold text-emerald-400">
                  {formatUSD(escenario.impactoFinancieroTotal)}
                </div>
                <div className="mt-2 flex items-center gap-2 text-xs text-slate-300">
                  <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-semibold">
                    ROI {escenario.roiNeto}
                  </span>
                  <span className="text-slate-400">Payback: {escenario.paybackMeses} meses</span>
                </div>
              </div>

              {/* KPI 3 */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 hover:border-amber-500/40 transition-colors">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Capacidad Operativa Liberada
                  </span>
                  <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
                    <Clock className="h-4 w-4" />
                  </div>
                </div>
                <div className="mt-3 text-2xl sm:text-3xl font-bold text-white">
                  {HORAS_LIBERADAS_ANUAL.toLocaleString('en-US')} h/año
                </div>
                <div className="mt-2 flex items-center gap-2 text-xs">
                  <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20 font-medium">
                    {formatUSD(EFICIENCIA_OPERATIVA_USD)}/año
                  </span>
                  <span className="text-slate-400">Separado del flujo neto</span>
                </div>
              </div>

              {/* KPI 4 */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 hover:border-cyan-500/40 transition-colors">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Ahorro Carga Administrativa
                  </span>
                  <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400">
                    <Users className="h-4 w-4" />
                  </div>
                </div>
                <div className="mt-3 text-2xl sm:text-3xl font-bold text-white">-60%</div>
                <div className="mt-2 flex items-center gap-2 text-xs text-slate-300">
                  <span className="px-2 py-0.5 rounded bg-slate-800 text-cyan-300 font-medium">
                    16h → 6h/sem
                  </span>
                  <span className="text-slate-400">En 38 ejecutivos B2B</span>
                </div>
              </div>
            </div>

            {/* Grid Central: Gráfico SVG de Recuperación Financiera + Matriz Esfuerzo x Impacto */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Gráfico SVG de Barras Comparativas */}
              <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-white">
                      Desglose de Recuperación Financiera Auditada (USD)
                    </h3>
                    <span className="text-xs px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                      Escenario: {escenario.nombre}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Comparativa visual de palancas financieras directas frente a la eficiencia operativa no monetizada en flujo.
                  </p>

                  {/* SVG Barras Horizontales Interactivas */}
                  <div className="mt-6">
                    {(() => {
                      const barras = [
                        {
                          label: `Desbloqueo Pipeline CRM (${Math.round(escenario.tasaDesbloqueo * 100)}%)`,
                          valor: escenario.desbloqueoPipeline,
                          color: '#10b981',
                          sub: 'Reactivación cuentas trabadas >4 días hábiles'
                        },
                        {
                          label: 'Recuperación Crédito Ágil (<4h vs 48h)',
                          valor: RECUPERACION_CREDITO_ANUAL,
                          color: '#06b6d4',
                          sub: 'Reducción de caídas por demora en comité'
                        },
                        {
                          label: 'Eliminación Errores Facturación NF-e',
                          valor: ELIMINACION_NFE_ANUAL,
                          color: '#f59e0b',
                          sub: 'Validación previa fiscal y de condiciones'
                        },
                        {
                          label: 'Capacidad Operativa Liberada (No flujo)',
                          valor: EFICIENCIA_OPERATIVA_USD,
                          color: '#64748b',
                          sub: '18,240 h/año reasignadas a prospección activa'
                        }
                      ];
                      const maxVal = 1800000;

                      return (
                        <svg
                          viewBox="0 0 640 275"
                          className="w-full h-auto overflow-visible"
                          role="img"
                          aria-label="Gráfico comparativo de recuperación financiera"
                        >
                          {/* Líneas guía verticales */}
                          {[0, 450000, 900000, 1350000, 1800000].map((tick, idx) => {
                            const x = 10 + (tick / maxVal) * 610;
                            return (
                              <g key={idx}>
                                <line
                                  x1={x}
                                  y1={8}
                                  x2={x}
                                  y2={245}
                                  stroke="#1e293b"
                                  strokeDasharray="4 4"
                                />
                                <text
                                  x={x}
                                  y={264}
                                  fill="#64748b"
                                  fontSize="10"
                                  textAnchor="middle"
                                >
                                  {tick === 0 ? '$0' : `$${(tick / 1000000).toFixed(2)}M`}
                                </text>
                              </g>
                            );
                          })}

                          {barras.map((b, i) => {
                            const y = 16 + i * 58;
                            const barWidth = Math.max(8, (b.valor / maxVal) * 610);
                            return (
                              <g key={b.label}>
                                <text x={10} y={y + 11} fill="#e2e8f0" fontSize="11.5" fontWeight="600">
                                  {b.label}
                                </text>
                                <text x={620} y={y + 11} fill={b.color} fontSize="12" fontWeight="700" textAnchor="end">
                                  {formatUSD(b.valor)}
                                </text>
                                <rect
                                  x={10}
                                  y={y + 18}
                                  width={610}
                                  height={16}
                                  rx={6}
                                  fill="#0f172a"
                                  stroke="#1e293b"
                                />
                                <rect
                                  x={10}
                                  y={y + 18}
                                  width={barWidth}
                                  height={16}
                                  rx={6}
                                  fill={b.color}
                                  className="transition-all duration-500"
                                />
                                <text x={14} y={y + 45} fill="#94a3b8" fontSize="10">
                                  {b.sub}
                                </text>
                              </g>
                            );
                          })}
                        </svg>
                      );
                    })()}
                  </div>
                </div>

                {/* Nota de Gobernanza sobre Fletes Exprés */}
                <div className="mt-5 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                  <div className="text-xs text-slate-300 leading-relaxed">
                    <span className="font-semibold text-amber-300">Nota de Gobernanza Financiera:</span> El
                    sobrecosto histórico de <span className="font-semibold text-white">Fletes Exprés (USD 960,000/año)</span> se
                    monitorea como indicador de mitigación logística mediante entregas escalonadas desde CD Santa Catarina, sin
                    duplicarse en el cálculo del ROI comercial directo.
                  </div>
                </div>
              </div>

              {/* Matriz Interactiva Esfuerzo x Impacto */}
              <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-semibold text-white">
                    Matriz Esfuerzo × Impacto (4 Iniciativas)
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Haz clic en cada burbuja para auditar el alcance, inversión y orden de despliegue.
                  </p>

                  {/* Plano SVG 2D */}
                  <div className="mt-4 bg-slate-950/90 border border-slate-800 rounded-xl p-3">
                    <svg viewBox="0 0 340 240" className="w-full h-auto">
                      {/* Cuadrantes */}
                      <rect x="42" y="14" width="140" height="92" fill="#10b981" fillOpacity="0.06" />
                      <rect x="182" y="14" width="140" height="92" fill="#06b6d4" fillOpacity="0.05" />
                      <rect x="42" y="106" width="140" height="92" fill="#334155" fillOpacity="0.12" />
                      <rect x="182" y="106" width="140" height="92" fill="#ef4444" fillOpacity="0.05" />

                      {/* Ejes */}
                      <line x1="42" y1="14" x2="42" y2="198" stroke="#475569" strokeWidth="1.5" />
                      <line x1="42" y1="198" x2="322" y2="198" stroke="#475569" strokeWidth="1.5" />
                      <line x1="182" y1="14" x2="182" y2="198" stroke="#334155" strokeDasharray="4 4" />
                      <line x1="42" y1="106" x2="322" y2="106" stroke="#334155" strokeDasharray="4 4" />

                      <text x="112" y="28" fill="#34d399" fontSize="9" fontWeight="600" textAnchor="middle">
                        QUICK WINS (Alto Impacto / Bajo Esfuerzo)
                      </text>
                      <text x="252" y="28" fill="#38bdf8" fontSize="9" fontWeight="600" textAnchor="middle">
                        ESTRATÉGICOS / CORE
                      </text>
                      <text x="252" y="188" fill="#94a3b8" fontSize="9" textAnchor="middle">
                        DESCARTAR
                      </text>

                      {/* Etiquetas de ejes */}
                      <text x="182" y="226" fill="#94a3b8" fontSize="10" textAnchor="middle">
                        Esfuerzo de Implementación (1 a 5) →
                      </text>
                      <text
                        x="14"
                        y="106"
                        fill="#94a3b8"
                        fontSize="10"
                        textAnchor="middle"
                        transform="rotate(-90 14 106)"
                      >
                        Impacto de Negocio (1 a 5) →
                      </text>

                      {/* Burbujas */}
                      {MATRIZ_INICIATIVAS.map((item) => {
                        const cx = 42 + ((item.esfuerzo - 0.5) / 4.8) * 280;
                        const cy = 198 - ((item.impacto - 0.5) / 4.8) * 184;
                        const isSelected = selectedIniciativa.id === item.id;
                        return (
                          <g
                            key={item.id}
                            onClick={() => setSelectedIniciativa(item)}
                            className="cursor-pointer"
                          >
                            {isSelected && (
                              <circle
                                cx={cx}
                                cy={cy}
                                r={22}
                                fill="none"
                                stroke={item.color}
                                strokeWidth="2"
                                strokeDasharray="3 2"
                              />
                            )}
                            <circle
                              cx={cx}
                              cy={cy}
                              r={isSelected ? 16 : 13}
                              fill={item.color}
                              fillOpacity={isSelected ? 0.95 : 0.75}
                              stroke="#0f172a"
                              strokeWidth="2"
                            />
                            <text
                              x={cx}
                              y={cy + 3.5}
                              fill="#020617"
                              fontSize="9"
                              fontWeight="800"
                              textAnchor="middle"
                            >
                              {item.impacto}/{item.esfuerzo}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                </div>

                {/* Tarjeta de detalle de iniciativa seleccionada */}
                <div className="mt-4 p-4 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full"
                      style={{
                        backgroundColor: `${selectedIniciativa.color}20`,
                        color: selectedIniciativa.color
                      }}
                    >
                      {selectedIniciativa.ola}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">
                      {selectedIniciativa.horizonte} · {selectedIniciativa.inversion}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white mt-2">{selectedIniciativa.nombre}</h4>
                  <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                    {selectedIniciativa.descripcion}
                  </p>
                  <div className="mt-2.5 pt-2.5 border-t border-slate-800/80 text-xs text-emerald-400 font-medium">
                    {selectedIniciativa.kpiClave}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------
            PESTAÑA 2: CALCULADORA TCO & SIMULADOR COMERCIAL
        ------------------------------------------------------------------ */}
        {activeTab === 'tco' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Panel Izquierdo: Controles Interactivos */}
            <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <Sliders className="h-4 w-4 text-emerald-400" />
                    Parámetros de Cotización B2B
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Caso base precargado: #1043 LogiMax Transportes (12 puestos).
                  </p>
                </div>
                <button
                  onClick={() => {
                    setCantidadPuestos(12);
                    setIncluirSmartDesk(true);
                    setDiasLaborables(750);
                    setPrecioCompetidor(800);
                    setModalidadPago('fases');
                    setEsCapitalSurSudeste(true);
                    setCnpjMayorDosAnos(true);
                  }}
                  className="text-xs px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
                >
                  Restaurar LogiMax
                </button>
              </div>

              {/* Slider Cantidad de Puestos */}
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-slate-300 font-medium">Cantidad de puestos ergonómicos</span>
                  <span className="text-emerald-400 font-bold">{cantidadPuestos} puestos</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={50}
                  value={cantidadPuestos}
                  onChange={(e) => setCantidadPuestos(Number(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                  <span>1 puesto</span>
                  <span>12 (LogiMax)</span>
                  <span>50 puestos</span>
                </div>
              </div>

              {/* Toggle SmartDesk Studio */}
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                <div>
                  <div className="text-xs font-semibold text-white">
                    Incluir Taranis SmartDesk Studio (USD 3,600)
                  </div>
                  <div className="text-[11px] text-slate-400">
                    5 años garantía estructura / 2 años electrónica · Motor doble silencioso
                  </div>
                </div>
                <button
                  onClick={() => setIncluirSmartDesk(!incluirSmartDesk)}
                  className={`w-11 h-6 rounded-full transition-colors p-0.5 ${
                    incluirSmartDesk ? 'bg-emerald-500' : 'bg-slate-700'
                  }`}
                >
                  <div
                    className={`h-5 w-5 rounded-full bg-white transition-transform ${
                      incluirSmartDesk ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Slider Días Laborables */}
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-slate-300 font-medium">Horizonte de uso (días laborables en 3 años)</span>
                  <span className="text-cyan-400 font-bold">{diasLaborables} días</span>
                </div>
                <input
                  type="range"
                  min={500}
                  max={1250}
                  step={50}
                  value={diasLaborables}
                  onChange={(e) => setDiasLaborables(Number(e.target.value))}
                  className="w-full accent-cyan-500 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                  <span>500 d</span>
                  <span>750 d (Base 3 años = USD 2.52/día)</span>
                  <span>1,250 d</span>
                </div>
              </div>

              {/* Slider Precio Silla Competidora */}
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-slate-300 font-medium">Precio silla genérica competidora (c/14 meses)</span>
                  <span className="text-amber-400 font-bold">{formatUSD(precioCompetidor)} / unidad</span>
                </div>
                <input
                  type="range"
                  min={450}
                  max={1300}
                  step={50}
                  value={precioCompetidor}
                  onChange={(e) => setPrecioCompetidor(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              {/* Modalidad de Pago */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">
                  Estructura financiera propuesta
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'contado', label: 'Contado' },
                    { id: 'credito', label: '30/60/90 días' },
                    { id: 'fases', label: '2 Fases' }
                  ].map((mod) => (
                    <button
                      key={mod.id}
                      onClick={() => setModalidadPago(mod.id)}
                      className={`py-2 px-2.5 rounded-xl text-xs font-semibold border transition-all ${
                        modalidadPago === mod.id
                          ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {mod.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Validadores Logísticos y Crediticios */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={esCapitalSurSudeste}
                    onChange={(e) => setEsCapitalSurSudeste(e.target.checked)}
                    className="accent-emerald-500 rounded"
                  />
                  <span className="text-xs text-slate-300">Entrega en capital Sur / Sudeste</span>
                </label>
                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cnpjMayorDosAnos}
                    onChange={(e) => setCnpjMayorDosAnos(e.target.checked)}
                    className="accent-emerald-500 rounded"
                  />
                  <span className="text-xs text-slate-300">CNPJ activo &gt; 2 años</span>
                </label>
              </div>
            </div>

            {/* Panel Derecho: Resultados Auditados & Validador HITL */}
            <div className="lg:col-span-7 space-y-5">
              {/* Tarjetas de Comparativa TCO */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
                  <div className="text-xs text-slate-400">Costo Diario ErgoPro Core</div>
                  <div className="text-2xl font-bold text-cyan-400 mt-1">
                    {formatUSDDecimal(calculoTCO.costoDiarioErgoPro)}/día
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">
                    USD 1,890 ÷ {diasLaborables} días · 3 años garantía
                  </div>
                </div>

                <div className="bg-slate-900/80 border border-emerald-500/30 rounded-2xl p-4">
                  <div className="text-xs text-emerald-300">Ahorro en Reposición (3 años)</div>
                  <div className="text-2xl font-bold text-emerald-400 mt-1">
                    {formatUSD(calculoTCO.ahorroReposicionTotal)}
                  </div>
                  <div className="text-[11px] text-slate-300 mt-1">
                    {formatUSD(calculoTCO.ahorroReposicionPorPuesto)}/puesto (3 compras genéricas vs. 1 ErgoPro)
                  </div>
                </div>

                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4">
                  <div className="text-xs text-slate-400">Inversión Total Taranis Black</div>
                  <div className="text-2xl font-bold text-white mt-1">
                    {formatUSD(calculoTCO.totalPedido)}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">
                    {cantidadPuestos} ErgoPro {incluirSmartDesk ? `+ ${cantidadPuestos} SmartDesk` : ''}
                  </div>
                </div>
              </div>

              {/* Desglose Financiero según Modalidad Elegida */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Estructura Comercial Recomendada al CFO
                </h3>

                {modalidadPago === 'fases' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-slate-950 border border-emerald-500/30">
                      <div className="text-xs font-semibold text-emerald-400">
                        Fase 1 — Despliegue Inmediato
                      </div>
                      <div className="text-xl font-bold text-white mt-1">
                        {formatUSD(calculoTCO.montoFase1)}
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        {cantidadPuestos} sillas ErgoPro Core + {calculoTCO.escritoriosFase1} escritorios SmartDesk Studio.
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                      <div className="text-xs font-semibold text-cyan-400">
                        Fase 2 — Próximo Trimestre
                      </div>
                      <div className="text-xl font-bold text-white mt-1">
                        {formatUSD(calculoTCO.montoFase2)}
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        {calculoTCO.escritoriosFase2} escritorios SmartDesk Studio restantes (flete cotizado aparte si &lt;USD 35k).
                      </p>
                    </div>
                  </div>
                )}

                {modalidadPago === 'credito' && (
                  <div className="p-4 rounded-xl bg-slate-950 border border-cyan-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold text-cyan-400">
                        Facturación Corporativa 30 / 60 / 90 días
                      </div>
                      <div className="text-xl font-bold text-white mt-1">
                        3 cuotas de {formatUSD(calculoTCO.cuota306090)}
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        Sujeta a validación de CNPJ (&gt;2 años) y comité financiero (no presentar como «sin intereses» sin aprobación).
                      </p>
                    </div>
                  </div>
                )}

                {modalidadPago === 'contado' && (
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                    <div className="text-xs font-semibold text-slate-300">Orden Única al Contado</div>
                    <div className="text-xl font-bold text-white mt-1">
                      {formatUSD(calculoTCO.totalPedido)}
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Incluye conformidad con requisitos mínimos NR-17 e informe ergonómico corporativo individualizado.
                    </p>
                  </div>
                )}

                {/* Comparativa Visual TCO 3 años */}
                <div className="pt-2 space-y-2.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300">
                      Silla genérica ({formatUSD(precioCompetidor)} × 3 reemplazos en 3 años · {cantidadPuestos} puestos)
                    </span>
                    <span className="font-bold text-rose-400">
                      {formatUSD(calculoTCO.costoCompetidor3AnosTotal)}
                    </span>
                  </div>
                  <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                    <div className="h-full bg-rose-500/80 rounded-full" style={{ width: '100%' }} />
                  </div>

                  <div className="flex justify-between text-xs pt-1">
                    <span className="text-slate-300">
                      Taranis ErgoPro Core (USD 1,890 · 3 años garantía integral · {cantidadPuestos} puestos)
                    </span>
                    <span className="font-bold text-emerald-400">
                      {formatUSD(calculoTCO.costoErgoProTotal)}
                    </span>
                  </div>
                  <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.round(
                            (calculoTCO.costoErgoProTotal /
                              Math.max(1, calculoTCO.costoCompetidor3AnosTotal)) *
                              100
                          )
                        )}%`
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Validador Automático de Reglas HITL */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
                  <ShieldCheck className="h-4 w-4" />
                  Validador Automático de Gobernanza HITL (Catálogo Oficial)
                </div>

                {/* Regla CIF */}
                <div
                  className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
                    calculoTCO.calificaCIF
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                      : 'bg-amber-500/10 border-amber-500/30 text-amber-200'
                  }`}
                >
                  {calculoTCO.calificaCIF ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <span className="font-semibold">Flete CIF: </span>
                    {calculoTCO.calificaCIF
                      ? `Califica para CIF gratuito (orden activa de ${formatUSD(
                          calculoTCO.montoEvaluadoCIF
                        )} > USD 35,000 en capital Sur/Sudeste). Confirmar dirección exacta antes de emitir OC.`
                      : `No cumple automáticamente CIF gratuito (requiere orden > USD 35,000 Y entrega en capital Sur/Sudeste). Cotizar flete compartido/FOB por escrito.`}
                  </div>
                </div>

                {/* Regla Crédito */}
                <div
                  className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
                    calculoTCO.calificaCredito306090
                      ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-200'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-200'
                  }`}
                >
                  <Info className="h-4 w-4 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold">Política Crediticia: </span>
                    {calculoTCO.calificaCredito306090
                      ? 'CNPJ > 2 años cumple pre-requisito para solicitar boletos 30/60/90 días ante el Comité Financiero.'
                      : 'CNPJ < 2 años: bloquear oferta de crédito 30/60/90 días; ofrecer pago al contado o despliegue acotado.'}
                  </div>
                </div>

                {/* Regla Anti-Alucinación */}
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 flex items-start gap-2.5">
                  <Lock className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-white">Freno a Supuestos No Validados: </span>
                    Este simulador calcula únicamente ahorro tangible por reposición de mobiliario. Cualquier ahorro adicional por reducción de rotación (turnover) o ausentismo debe calcularse con el salario real validado por RR. HH. del cliente.
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------
            PESTAÑA 3: PIPELINE CRM & MOTOR IF/ELSE
        ------------------------------------------------------------------ */}
        {activeTab === 'crm' && (
          <div className="space-y-6">
            {/* Tabla Filtrable de Cuentas Reales del CRM */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
                <div>
                  <h2 className="text-base font-bold text-white">
                    Cuentas B2B Prioritarias en CRM (Muestra Auditada)
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Selecciona una cuenta para cargar su contexto en el Motor de Seguimiento Condicional IF/ELSE.
                  </p>
                </div>

                {/* Filtros por Objeción */}
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'Todas',
                    'Plazo de entrega',
                    'Precio o Proveedor Actual',
                    'Presupuesto Congelado',
                    'Customización / HITL'
                  ].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setFiltroObjecion(cat)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                        filtroObjecion === cat
                          ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-300'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                      <th className="py-3 px-3">Lead / Cuenta</th>
                      <th className="py-3 px-3">Contacto</th>
                      <th className="py-3 px-3">Estatus CRM</th>
                      <th className="py-3 px-3">Objeción Principal</th>
                      <th className="py-3 px-3 text-right">Valor Cotizado</th>
                      <th className="py-3 px-3 text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-xs">
                    {leadsFiltrados.map((lead) => {
                      const isSelected = lead.id === leadSeleccionadoId;
                      return (
                        <tr
                          key={lead.id}
                          onClick={() => {
                            setLeadSeleccionadoId(lead.id);
                            setDiasSinRespSim(lead.diasSinRespuesta);
                          }}
                          className={`cursor-pointer transition-colors ${
                            isSelected ? 'bg-emerald-500/10' : 'hover:bg-slate-800/40'
                          }`}
                        >
                          <td className="py-3.5 px-3">
                            <div className="font-bold text-white">
                              {lead.id} · {lead.empresa}
                            </div>
                            <div className="text-[11px] text-slate-400">{lead.productoResumen}</div>
                          </td>
                          <td className="py-3.5 px-3">
                            <div className="text-slate-200 font-medium">{lead.contacto}</div>
                            <div className="text-[11px] text-slate-400">{lead.rol}</div>
                          </td>
                          <td className="py-3.5 px-3">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20 font-medium">
                              {lead.estatus} ({lead.diasSinRespuesta}d)
                            </span>
                          </td>
                          <td className="py-3.5 px-3">
                            <div className="font-semibold text-cyan-300">{lead.objecionTipo}</div>
                            <div className="text-[11px] text-slate-400 max-w-xs truncate">
                              {lead.detalleObjecion}
                            </div>
                          </td>
                          <td className="py-3.5 px-3 text-right font-bold text-white">
                            {formatUSD(lead.valor)}
                          </td>
                          <td className="py-3.5 px-3 text-right">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setLeadSeleccionadoId(lead.id);
                                setDiasSinRespSim(lead.diasSinRespuesta);
                              }}
                              className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                                isSelected
                                  ? 'bg-emerald-500 text-slate-950'
                                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                              }`}
                            >
                              {isSelected ? 'Activo' : 'Simular'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Simulador Interactivo del Flujo IF / ELSE */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Panel de Configuración del Disparador */}
              <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-5">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                    Motor Automatizado IF / ELSE
                  </span>
                  <h3 className="text-base font-bold text-white mt-1">
                    Simulador de Disparador & Respuesta
                  </h3>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                  <div className="text-xs text-slate-400">Cuenta seleccionada:</div>
                  <div className="text-sm font-bold text-white">
                    {leadActual.id} — {leadActual.empresa} ({formatUSD(leadActual.valor)})
                  </div>
                  <div className="text-xs text-cyan-400">
                    Objeción: {leadActual.objecionTipo} · Estatus: {leadActual.estatus}
                  </div>
                </div>

                {/* Control días hábiles sin respuesta */}
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-300 font-medium">
                      Días hábiles sin respuesta en CRM (Umbral &gt; 4d)
                    </span>
                    <span
                      className={`font-bold ${
                        diasSinRespSim > 4 ? 'text-emerald-400' : 'text-amber-400'
                      }`}
                    >
                      {diasSinRespSim} días hábiles
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={diasSinRespSim}
                    onChange={(e) => setDiasSinRespSim(Number(e.target.value))}
                    className="w-full accent-emerald-500 cursor-pointer"
                  />
                </div>

                {/* Evento de interacción del prospecto */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-2">
                    Comportamiento del prospecto tras envío Día 1
                  </label>
                  <div className="space-y-2">
                    {[
                      {
                        id: 'abre_no_responde',
                        titulo: 'IF: Abre correo y no responde en 3 días',
                        desc: 'Activa seguimiento con argumento técnico/TCO y CTA de 15 min.'
                      },
                      {
                        id: 'clic_duda',
                        titulo: 'IF: Hace clic en ficha o responde con duda',
                        desc: 'Activa propuesta de piloto comparativo o revisión con Finanzas/CFO.'
                      },
                      {
                        id: 'no_abre',
                        titulo: 'ELSE: No abre el correo',
                        desc: 'Reenvía con nuevo asunto anti-spam enfocado en continuidad operativa.'
                      }
                    ].map((ev) => (
                      <button
                        key={ev.id}
                        onClick={() => setEventoInteraccion(ev.id)}
                        className={`w-full text-left p-3 rounded-xl border transition-all ${
                          eventoInteraccion === ev.id
                            ? 'bg-emerald-500/15 border-emerald-500/50'
                            : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="text-xs font-bold text-white">{ev.titulo}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{ev.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Panel de Salida del Correo Auditado */}
              <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                      {salidaMotorIFELSE.ramaAplicada}
                    </span>

                    <button
                      onClick={handleCopyCorreo}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-colors shadow-sm"
                    >
                      {copiado ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Copiado al portapapeles</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copiar asunto y correo</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Caja visual de correo */}
                  <div className="rounded-xl bg-slate-950 border border-slate-800 overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-800 bg-slate-900/60 flex items-center gap-2">
                      <Mail className="h-4 w-4 text-cyan-400 shrink-0" />
                      <span className="text-xs text-slate-400">Asunto anti-spam:</span>
                      <span className="text-xs font-bold text-white">{salidaMotorIFELSE.asunto}</span>
                    </div>
                    <div className="p-4 text-xs sm:text-sm text-slate-200 whitespace-pre-line leading-relaxed font-normal">
                      {salidaMotorIFELSE.cuerpo}
                    </div>
                  </div>
                </div>

                {/* Control HITL del mensaje */}
                <div className="p-3.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-start gap-2.5 text-xs text-cyan-200">
                  <ShieldCheck className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold">Control HITL Aplicado: </span>
                    {salidaMotorIFELSE.alertaHITL}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------
            PESTAÑA 4: GOBERNANZA & HOJA DE RUTA 12 SEMANAS
        ------------------------------------------------------------------ */}
        {activeTab === 'gobernanza' && (
          <div className="space-y-6">
            {/* Timeline Interactivo 3 Olas */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <Layers className="h-4 w-4 text-emerald-400" />
                    Hoja de Ruta de Implementación en 12 Semanas
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Despliegue escalonado basado en la Matriz Esfuerzo × Impacto de Taranis Black.
                  </p>
                </div>
              </div>

              {/* Selector de Olas */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {HOJA_RUTA_OLAS.map((ola) => {
                  const active = olaActiva === ola.id;
                  return (
                    <button
                      key={ola.id}
                      onClick={() => setOlaActiva(ola.id)}
                      className={`text-left p-4 rounded-2xl border transition-all ${
                        active
                          ? 'bg-slate-950 border-emerald-500/50 shadow-lg shadow-emerald-950/30'
                          : 'bg-slate-950/50 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-emerald-400">{ola.semanas}</span>
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                          {ola.badge}
                        </span>
                      </div>
                      <div className="text-sm font-bold text-white mt-2">{ola.titulo}</div>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">{ola.objetivo}</p>
                    </button>
                  );
                })}
              </div>

              {/* Detalle de la Ola seleccionada */}
              {(() => {
                const current = HOJA_RUTA_OLAS.find((o) => o.id === olaActiva) || HOJA_RUTA_OLAS[0];
                return (
                  <div className="mt-5 p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-white">
                        {current.titulo} ({current.semanas})
                      </h3>
                      <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full">
                        {current.metricas}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-300">{current.objetivo}</p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                      {current.entregables.map((ent, idx) => (
                        <div
                          key={idx}
                          className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-start gap-2.5 text-xs text-slate-200"
                        >
                          <ArrowRight className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{ent}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Panel de Cumplimiento Legal, HITL y Bloqueo de Alucinaciones */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Bloque 1: Privacidad y Legislación */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-cyan-400 font-bold text-sm">
                  <Scale className="h-4 w-4" />
                  Cumplimiento Normativo (Ley 172-13 & LGPD)
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Alineación estricta con la <span className="text-white font-semibold">Ley No. 172-13</span> (República Dominicana) y la <span className="text-white font-semibold">LGPD</span> (Brasil) para tratamiento de datos corporativos en CRM y herramientas generativas.
                </p>
                <ul className="space-y-2 text-xs text-slate-400">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                    <span>Prohibido ingresar datos personales sensibles, nóminas reales o estados financieros confidenciales en prompts públicos.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                    <span>Anonimización obligatoria de prospectos antes de análisis comparativos.</span>
                  </li>
                </ul>
              </div>

              {/* Bloque 2: Controles Human-in-the-Loop */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                  <ShieldCheck className="h-4 w-4" />
                  Supervisión Human-in-the-Loop (HITL)
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  La IA redacta, diagnostica y simula; la aprobación contractual y financiera permanece bajo firma humana autorizada.
                </p>
                <ul className="space-y-2 text-xs text-slate-400">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Propuestas &gt; USD 50,000 o con pilotos de 15 días requieren visto bueno de Gerencia Comercial.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Crédito 30/60/90 días condicionado a validación de CNPJ (&gt;2 años) y Comité Financiero.</span>
                  </li>
                </ul>
              </div>

              {/* Bloque 3: Bloqueo de Alucinaciones */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                  <Sparkles className="h-4 w-4" />
                  Reglas Anti-Alucinación del Catálogo
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Auditoría automática incorporada en el Gem y en los prompts maestros para evitar pasivos legales o promesas no documentadas.
                </p>
                <ul className="space-y-2 text-xs text-slate-400">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>ErgoPro Core: USD 1,890 · 3 años garantía integral · Conformidad requisitos mínimos NR-17 (no prometer «cero multas»).</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>Flete CIF gratuito solo en pedidos &gt; USD 35,000 hacia capitales Sur/Sudeste previa validación de dirección.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
