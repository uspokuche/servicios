document.getElementById("year").textContent = new Date().getFullYear();

const demoDialog = document.getElementById("product-demo");
const demoClose = document.getElementById("demo-close");
let lastDemoTrigger = null;

document.querySelectorAll("[data-demo-open]").forEach((trigger) => {
  trigger.addEventListener("click", () => {
    lastDemoTrigger = trigger;
    demoDialog.showModal();
    demoClose.focus();
  });
});

demoClose.addEventListener("click", () => demoDialog.close());
demoDialog.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    demoDialog.close();
  }
});
demoDialog.addEventListener("click", (event) => {
  if (event.target === demoDialog) demoDialog.close();
});
demoDialog.addEventListener("close", () => {
  if (lastDemoTrigger) lastDemoTrigger.focus();
});

const chatMessages = document.getElementById("chat-messages");
const chatActions = document.getElementById("chat-actions");
const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input-field");
const chatReset = document.getElementById("chat-reset");
const demoMissionButtons = Array.from(document.querySelectorAll("[data-demo-scenario]"));
const adminPanelElements = {
  status: document.getElementById("admin-status"),
  card: document.getElementById("admin-event-card"),
  icon: document.getElementById("admin-event-icon"),
  eventStatus: document.getElementById("admin-event-status"),
  category: document.getElementById("admin-event-category"),
  title: document.getElementById("admin-event-title"),
  detail: document.getElementById("admin-event-detail"),
  meta: document.getElementById("admin-event-meta"),
};

function formatDemoDateOffset(daysFromToday) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

let chatStep = "menu";
const demoServices = [
  { plate: "ABC-123", name: "GPS Plan Básico", balance: 25, due: formatDemoDateOffset(15) },
  { plate: "XYZ-789", name: "GPS Plan Plus", balance: 18.5, due: formatDemoDateOffset(20) },
];
let selectedPaymentService = demoServices[0];
let selectedGpsVehicle = demoServices[0];
let paymentAmount = 0;
let paymentMethod = "";
let gpsAlertsEnabled = false;
let gpsLiveEnabled = false;

function setActiveDemoScenario(name) {
  demoMissionButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.demoScenario === name));
  });
}

function updateAdminPanel(category, title, detail, status, icon) {
  adminPanelElements.status.textContent = status;
  adminPanelElements.category.textContent = category;
  adminPanelElements.title.textContent = title;
  adminPanelElements.detail.textContent = detail;
  adminPanelElements.eventStatus.textContent = status;
  adminPanelElements.icon.textContent = icon;
  adminPanelElements.meta.textContent = "Actualización de la simulación local · no modifica el sistema real.";
  adminPanelElements.card.classList.remove("demo-updated");
  void adminPanelElements.card.offsetWidth;
  adminPanelElements.card.classList.add("demo-updated");
}

function formatMoney(amount) {
  return `${amount.toFixed(2).replace(".", ",")} USD`;
}

function normalizeDemoText(value) {
  return value.toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
}

function addChatMessage(text, sender) {
  const message = document.createElement("div");
  message.className = sender === "user" ? "chat-bubble outgoing" : "chat-bubble";
  message.textContent = text;
  chatMessages.appendChild(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function setChatActions(actions) {
  chatActions.replaceChildren();
  actions.forEach((action) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = action.label;
    button.dataset.chatAction = action.action;
    if (action.value !== undefined) button.dataset.value = action.value;
    chatActions.appendChild(button);
  });
  chatActions.hidden = actions.length === 0;
}

function configureChatInput({ focus = false, placeholder = "Escribe un mensaje...", maxLength = 2000 } = {}) {
  chatInput.placeholder = placeholder;
  chatInput.maxLength = maxLength;
  if (focus) {
    chatInput.value = "";
    chatInput.focus();
  }
}

function mainMenuActions() {
  return [
    { label: "Estado de cuenta", action: "account" },
    { label: "Reportar pago", action: "payment" },
    { label: "Soporte técnico", action: "support" },
    { label: "Opciones GPS", action: "gps" },
  ];
}

function showMenuPrompt() {
  chatStep = "menu";
  configureChatInput({ placeholder: "Escribe hola, saldo, pago o GPS..." });
  addChatMessage("¿En qué podemos ayudarte hoy? Selecciona una opción:", "bot");
  setChatActions(mainMenuActions());
  chatReset.hidden = false;
}

function showCancelActions(actions) {
  setChatActions([
    ...actions,
    { label: "Cancelar", action: "cancel" },
    { label: "Volver al menú", action: "menu" },
  ]);
}

function showGpsReturnActions() {
  setChatActions([
    { label: "Opciones GPS", action: "gps-back" },
    { label: "Cambiar vehículo", action: "gps-change" },
    { label: "Menú principal", action: "menu" },
  ]);
}

function showPaymentProofPrompt() {
  chatStep = "proof";
  configureChatInput({ placeholder: "Escribe «comprobante» u «omitir»..." });
  addChatMessage(
    "📷 Si tienes el comprobante, envía una foto en formato JPG, PNG o WEBP.\n\nSi no deseas adjuntarlo, escribe OMITIR.",
    "bot"
  );
  showCancelActions([
    { label: "Simular comprobante", action: "proof" },
    { label: "Omitir", action: "proof-skip" },
  ]);
}

function finishPaymentReport() {
  const amount = paymentAmount.toFixed(2).replace(".", ",");
  chatStep = "complete";
  configureChatInput({ placeholder: "Escribe «menu» para iniciar otra conversación..." });
  addChatMessage(
    `✅ Reporte recibido\n\nServicio: ${selectedPaymentService.name} · ${selectedPaymentService.plate}\nMonto: ${amount} USD\nMétodo: ${paymentMethod || "No indicado"}\n\nEl reporte quedó pendiente de validación. El saldo no cambia hasta que el administrador apruebe el pago.`,
    "bot"
  );
  updateAdminPanel(
    "Pagos por revisar",
    "Reporte pendiente de aprobación",
    `${selectedPaymentService.name} · ${selectedPaymentService.plate}\n${amount} USD · ${paymentMethod || "Método no indicado"}\nEl saldo no cambia hasta que el administrador apruebe.`,
    "Pendiente",
    "$"
  );
  setChatActions([{ label: "Menú principal", action: "menu" }]);
  chatReset.hidden = false;
}

function startPaymentReport() {
  chatStep = "payment-service";
  configureChatInput({ placeholder: "Escribe 1, 2 o la placa..." });
  updateAdminPanel(
    "Atención · reporte de pago",
    "Selecciona un servicio",
    "Cliente Demo tiene dos servicios de muestra. El reporte quedará pendiente de aprobación.",
    "En preparación",
    "$"
  );
  addChatMessage(
    "🧾 Reportar un pago\n\nSelecciona el servicio al que corresponde. Puedes registrar un abono parcial; el saldo no se actualizará hasta la aprobación.",
    "bot"
  );
  showCancelActions(demoServices.map((service, index) => ({
    label: `${service.plate} · ${formatMoney(service.balance)}`,
    action: "payment-service",
    value: String(index),
  })));
}

function startAmountStep() {
  chatStep = "amount";
  paymentAmount = 0;
  configureChatInput({ focus: true, placeholder: "Ejemplo: 12,50", maxLength: 24 });
  updateAdminPanel(
    "Atención · reporte de pago",
    "Capturando el monto",
    `${selectedPaymentService.name} · ${selectedPaymentService.plate}\nSaldo de muestra: ${formatMoney(selectedPaymentService.balance)}`,
    "En preparación",
    "$"
  );
  addChatMessage(
    `🧾 ${selectedPaymentService.name} · ${selectedPaymentService.plate}\nSaldo de ejemplo: ${formatMoney(selectedPaymentService.balance)}\n\nEnvía el monto pagado. Se permiten abonos parciales.`,
    "bot"
  );
  showCancelActions([]);
}

function showGpsVehicleSelector() {
  chatStep = "gps-vehicle";
  configureChatInput({ placeholder: "Escribe 1, 2 o una placa..." });
  updateAdminPanel(
    "GPS · selección de vehículo",
    "Elige una unidad",
    "La consulta se realizará solo con datos de demostración.",
    "En espera",
    "GPS"
  );
  addChatMessage(
    "🛰️ Tienes dos vehículos de muestra con GPS vinculado. Elige cuál quieres consultar:",
    "bot"
  );
  showCancelActions(demoServices.map((service, index) => ({
    label: service.plate,
    action: "gps-vehicle",
    value: String(index),
  })));
}

const gpsOptions = [
  { label: "Ubicación actual", action: "location" },
  { label: "Estado en tiempo real", action: "status" },
  { label: "Recorrido de hoy", action: "route-today" },
  { label: "Recorrido de ayer", action: "route-yesterday" },
  { label: "Geocercas", action: "geofences" },
  { label: "Alertas GPS", action: "alerts" },
  { label: "Comandos disponibles", action: "commands" },
  { label: "Seguimiento minuto a minuto", action: "live" },
  { label: "Compartir ubicación temporal", action: "share" },
  { label: "Escudo antirrobo", action: "shield" },
  { label: "Mantenimiento preventivo", action: "maintenance" },
];

function showGpsMenu() {
  chatStep = "gps-menu";
  configureChatInput({ placeholder: "Escribe un número (1-11) o una consulta GPS..." });
  updateAdminPanel(
    "GPS · vehículo seleccionado",
    selectedGpsVehicle.plate,
    "Elige una función GPS. La respuesta será ilustrativa y no consultará ningún dispositivo.",
    "Vehículo de demo",
    "GPS"
  );
  addChatMessage(
    `🛰️ Centro de control · ${selectedGpsVehicle.plate}\n\n` +
    gpsOptions.map((option, index) => `${index + 1}. ${option.label}`).join("\n") +
    "\n\nTodos los datos de este recorrido son ficticios.",
    "bot"
  );
  showCancelActions([
    ...gpsOptions.map((option, index) => ({
      label: `${index + 1}. ${option.label}`,
      action: "gps-option",
      value: option.action,
    })),
    { label: "Cambiar vehículo", action: "gps-change" },
  ]);
}

function showGpsResult(action) {
  const plate = selectedGpsVehicle.plate;
  const results = {
    location: `📍 Ubicación de ${plate}\n\nVista de mapa ilustrativa. No se consultaron coordenadas ni se generó un enlace real.`,
    status: `🚘 Estado del GPS · ${plate}\n\nConexión: en línea (ejemplo)\nVelocidad: 0 km/h (ejemplo)\nBatería: 92 % (ejemplo)\n\nValores ficticios; no provienen de un dispositivo.`,
    "route-today": `🗺️ Recorrido de hoy · ${plate}\n\nDistancia y paradas: resumen de demostración.\nNo se solicitó ni se dibujó una ruta real.`,
    "route-yesterday": `🗓️ Recorrido de ayer · ${plate}\n\nResumen de recorrido de ejemplo. No se consultó el historial de un vehículo.`,
    geofences: `🚧 Geocercas · ${plate}\n\nCasa Demo · zona de ejemplo\nOficina Demo · zona de ejemplo\n\nNo corresponden a ubicaciones reales.`,
    commands: `⚙️ Funciones disponibles · ${plate}\n\nLa lista depende del modelo y la configuración del equipo. Esta vista muestra consultas de ubicación y estado; no incluye comandos de apagado o encendido de motor por WhatsApp.`,
    share: `🔗 Ubicación temporal · ${plate}\n\nEn el sistema real se puede compartir un enlace temporal válido por hasta 2 horas. Esta demostración no crea ni publica ningún enlace.`,
    shield: `🛡️ Escudo antirrobo · ${plate}\n\nEl sistema puede gestionar el modo de parqueo con validación de seguridad. Esta demo no solicita claves ni modifica la configuración del equipo.`,
    maintenance: `🔧 Mantenimiento preventivo · ${plate}\n\nNo hay recordatorios cargados en este vehículo de muestra. El panel permite registrar alertas de aceite, cauchos, batería o seguro.`,
  };

  if (action === "alerts") {
    updateAdminPanel(
      "GPS · alertas",
      "Preferencias de alertas",
      `Estado de muestra: ${gpsAlertsEnabled ? "activadas" : "desactivadas"} para ${plate}.`,
      "Solo local",
      "!"
    );
    addChatMessage(
      `🔔 Alertas GPS · ${plate}\n\nAvisos de demostración: ${gpsAlertsEnabled ? "activados" : "desactivados"}. Este cambio solo existe en esta ventana.`,
      "bot"
    );
    setChatActions([
      { label: "Activar alertas", action: "gps-alert-toggle", value: "on" },
      { label: "Desactivar alertas", action: "gps-alert-toggle", value: "off" },
      { label: "Opciones GPS", action: "gps-back" },
      { label: "Menú principal", action: "menu" },
    ]);
    return;
  }

  if (action === "live") {
    gpsLiveEnabled = !gpsLiveEnabled;
    results.live = `📡 Seguimiento en vivo · ${plate}\n\nSeguimiento de demostración ${gpsLiveEnabled ? "activado" : "detenido"}. En el servicio real la sesión dura hasta 1 hora; aquí no se consulta ni modifica ningún GPS.`;
  }

  const eventDetails = {
    location: ["GPS · ubicación", "Ubicación ilustrativa", `Vehículo ${plate}\nNo se consultaron coordenadas ni se generó un enlace real.`, "Vista de demo", "⌖"],
    status: ["GPS · estado", "Estado del dispositivo", `Vehículo ${plate}\nConexión, velocidad y batería de ejemplo; sin datos reales.`, "Vista de demo", "GPS"],
    "route-today": ["GPS · recorrido", "Recorrido de hoy", `Vehículo ${plate}\nResumen ilustrativo; no se consultó ni dibujó una ruta real.`, "Vista de demo", "↗"],
    "route-yesterday": ["GPS · recorrido", "Recorrido de ayer", `Vehículo ${plate}\nResumen ilustrativo; no se consultó el historial de un vehículo.`, "Vista de demo", "↗"],
    geofences: ["GPS · geocercas", "Zonas de ejemplo", `Vehículo ${plate}\nCasa Demo · Oficina Demo\nNo son ubicaciones reales.`, "Vista de demo", "⌂"],
    commands: ["GPS · funciones", "Consultas informativas", `Vehículo ${plate}\nNo se incluyen comandos de apagado o encendido de motor por WhatsApp.`, "Solo consulta", "GPS"],
    live: ["GPS · seguimiento", "Seguimiento minuto a minuto", `Vehículo ${plate}\nSeguimiento simulado ${gpsLiveEnabled ? "activado" : "detenido"}; no se consultó ningún GPS.`, "Solo local", "◷"],
    share: ["GPS · compartir", "Ubicación temporal", `Vehículo ${plate}\nNo se creó ni se publicó un enlace.`, "No generado", "↗"],
    shield: ["GPS · seguridad", "Escudo antirrobo", `Vehículo ${plate}\nNo se solicitaron claves ni se modificó el equipo.`, "No activado", "🔒"],
    maintenance: ["GPS · mantenimiento", "Recordatorios preventivos", `Vehículo ${plate}\nNo hay recordatorios cargados en este vehículo de muestra.`, "Sin registros", "🔧"],
  };
  const event = eventDetails[action];
  if (event) updateAdminPanel(...event);
  addChatMessage(results[action], "bot");
  showGpsReturnActions();
}

function handleChatAction(action, value, label, fromInput) {
  if (action === "menu") {
    chatStep = "menu";
    selectedPaymentService = demoServices[0];
    selectedGpsVehicle = demoServices[0];
    paymentMethod = "";
    gpsAlertsEnabled = false;
    gpsLiveEnabled = false;
    setActiveDemoScenario(null);
    updateAdminPanel(
      "Sistema listo",
      "Elige un recorrido para comenzar",
      "Observa cómo cada mensaje se convierte en una actualización para el equipo.",
      "En espera",
      "···"
    );
    chatMessages.replaceChildren();
    addChatMessage(
      "👋 ¡Hola, Cliente Demo!\n\nTe damos la bienvenida a Gestión de Servicios. Estoy aquí para ayudarte con tus suscripciones, pagos y solicitudes de soporte.",
      "bot"
    );
    showMenuPrompt();
    return;
  }

  if (action === "cancel") {
    if (!fromInput) addChatMessage("CANCELAR", "user");
    const cancellingSupport = chatStep === "support";
    const cancellingGps = chatStep.startsWith("gps-");
    const cancelMessage = cancellingSupport
      ? "Solicitud de demostración cancelada."
      : cancellingGps
        ? "Consulta GPS cancelada."
        : "Registro de pago cancelado.";
    chatStep = "menu";
    setActiveDemoScenario(null);
    updateAdminPanel(
      cancellingSupport ? "Atención · soporte técnico" : cancellingGps ? "GPS · consulta" : "Atención · reporte de pago",
      cancellingSupport ? "Solicitud cancelada" : cancellingGps ? "Consulta cancelada" : "Reporte cancelado",
      "El flujo se detuvo sin crear solicitudes ni modificar datos reales.",
      "Cancelado",
      "×"
    );
    addChatMessage(cancelMessage, "bot");
    setChatActions([{ label: "Menú principal", action: "menu" }]);
    configureChatInput({ placeholder: "Escribe hola, saldo, pago o GPS..." });
    return;
  }

  if (action === "open-menu") {
    addChatMessage("Ver opciones", "user");
    addChatMessage("Selecciona una opción:", "bot");
    setChatActions(mainMenuActions());
    chatReset.hidden = false;
    return;
  }

  if (action === "account") {
    if (!fromInput) addChatMessage(label, "user");
    setActiveDemoScenario(null);
    updateAdminPanel(
      "Atención · consulta de cuenta",
      "Estado de cuenta consultado",
      "Cliente Demo · dos servicios ficticios con sus saldos y vencimientos de muestra.",
      "Consulta de demo",
      "$"
    );
    addChatMessage(
      "📋 Estado de cuenta · Cliente Demo\n\n" +
      demoServices.map((service) =>
        `${service.name} · ${service.plate}\nSaldo: ${formatMoney(service.balance)}\nVence: ${service.due}\nEstado: pendiente`
      ).join("\n\n") +
      "\n\nInformación ficticia de la demostración.",
      "bot"
    );
    showMenuPrompt();
    return;
  }

  if (action === "payment") {
    if (!fromInput) addChatMessage(label, "user");
    setActiveDemoScenario("payment");
    startPaymentReport();
    return;
  }

  if (action === "gps") {
    if (!fromInput) addChatMessage(label, "user");
    setActiveDemoScenario("gps");
    showGpsVehicleSelector();
    return;
  }

  if (action === "payment-service") {
    const serviceIndex = Number(value);
    if (!Number.isInteger(serviceIndex) || !demoServices[serviceIndex]) return;
    selectedPaymentService = demoServices[serviceIndex];
    if (!fromInput) addChatMessage(label, "user");
    startAmountStep();
    return;
  }

  if (action === "support") {
    if (!fromInput) addChatMessage(label, "user");
    setActiveDemoScenario("support");
    chatStep = "support";
    configureChatInput({ focus: true, placeholder: "Describe brevemente el problema...", maxLength: 2000 });
    updateAdminPanel(
      "Atención · soporte técnico",
      "Esperando el detalle",
      "La solicitud se mostrará aquí como pendiente de revisión; no se creará un ticket real.",
      "En preparación",
      "?"
    );
    addChatMessage(
      "🛠️ Describe brevemente el problema técnico que estás teniendo y, si es posible, cuándo comenzó. Con esa información crearemos una solicitud para que el administrador pueda revisarla.\n\nEscribe CANCELAR si deseas volver al menú.",
      "bot"
    );
    showCancelActions([]);
    return;
  }

  if (action === "gps-vehicle") {
    const vehicleIndex = Number(value);
    if (!Number.isInteger(vehicleIndex) || !demoServices[vehicleIndex]) return;
    selectedGpsVehicle = demoServices[vehicleIndex];
    if (!fromInput) addChatMessage(label, "user");
    showGpsMenu();
    return;
  }

  if (action === "gps-option") {
    const option = gpsOptions.find((item) => item.action === value);
    if (!option) return;
    if (!fromInput) addChatMessage(option.label, "user");
    showGpsResult(value);
    return;
  }

  if (action === "gps-alert-toggle") {
    gpsAlertsEnabled = value === "on";
    if (!fromInput) addChatMessage(value === "on" ? "Activar alertas" : "Desactivar alertas", "user");
    updateAdminPanel(
      "GPS · alertas",
      "Preferencias de alertas",
      `Alertas ${gpsAlertsEnabled ? "activadas" : "desactivadas"} solo dentro de esta demostración.`,
      "Solo local",
      "!"
    );
    addChatMessage(
      `Las alertas quedaron ${gpsAlertsEnabled ? "activadas" : "desactivadas"} solo para esta demostración local.`,
      "bot"
    );
    showGpsReturnActions();
    return;
  }

  if (action === "gps-back") {
    showGpsMenu();
    return;
  }

  if (action === "gps-change") {
    if (!fromInput) addChatMessage("Cambiar vehículo", "user");
    showGpsVehicleSelector();
    return;
  }

  if (action === "method") {
    if (!fromInput) addChatMessage(`${value}. ${label}`, "user");
    paymentMethod = label;
    updateAdminPanel(
      "Atención · reporte de pago",
      "Método seleccionado",
      `${selectedPaymentService.plate} · ${paymentMethod}\nEl pago continúa pendiente de revisión.`,
      "En preparación",
      "$"
    );
    chatStep = "reference";
    configureChatInput({ focus: true, placeholder: "Número de referencia u OMITIR", maxLength: 120 });
    addChatMessage(
      "🧾 Envía el número de referencia de la operación. Si no tienes una referencia, escribe OMITIR.",
      "bot"
    );
    showCancelActions([{ label: "Omitir referencia", action: "reference-skip" }]);
    return;
  }

  if (action === "reference-skip") {
    addChatMessage("OMITIR", "user");
    updateAdminPanel(
      "Atención · reporte de pago",
      "Referencia omitida",
      `${selectedPaymentService.plate} · el cliente no indicó una referencia.`,
      "En preparación",
      "$"
    );
    showPaymentProofPrompt();
    return;
  }

  if (action === "proof" || action === "proof-skip") {
    if (!fromInput) addChatMessage(action === "proof" ? "Comprobante de ejemplo adjunto" : "OMITIR", "user");
    finishPaymentReport();
  }
}

function isValidDemoDate(value) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (!match) return false;
  const [, day, month, year] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  return date.getFullYear() === Number(year)
    && date.getMonth() === Number(month) - 1
    && date.getDate() === Number(day)
    && date <= today;
}

chatActions.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-chat-action]");
  if (!button) return;
  handleChatAction(button.dataset.chatAction, button.dataset.value, button.textContent);
});

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = chatInput.value.trim();
  if (!value) return;
  addChatMessage(value, "user");
  chatInput.value = "";

  const normalizedValue = normalizeDemoText(value);
  if (normalizedValue === "menu") {
    handleChatAction("menu");
    return;
  }
  if (normalizedValue === "cancelar") {
    handleChatAction("cancel", "", "", true);
    return;
  }

  if (chatStep === "menu") {
    const routes = [
      { terms: ["cuenta", "saldo", "estado de cuenta", "cobro"], action: "account", label: "Estado de cuenta" },
      { terms: ["pago", "reportar", "abono"], action: "payment", label: "Reportar pago" },
      { terms: ["soporte", "ayuda tecnica", "problema"], action: "support", label: "Soporte técnico" },
      { terms: ["gps", "ubicacion", "vehiculo", "opciones"], action: "gps", label: "Opciones GPS" },
    ];
    const route = routes.find((item) => item.terms.some((term) => normalizedValue.includes(term)));
    if (route) {
      handleChatAction(route.action, "", route.label, true);
    } else if (["hola", "buenas", "buenos dias", "buenas tardes"].some((greeting) => normalizedValue.includes(greeting))) {
      addChatMessage("¡Hola! Puedes consultar tu saldo, reportar un pago, pedir soporte o revisar las opciones GPS.", "bot");
      setChatActions(mainMenuActions());
    } else {
      addChatMessage("No reconocí esa opción. Escribe «saldo», «pago», «soporte» u «Opciones GPS», o elige un botón.", "bot");
      setChatActions(mainMenuActions());
    }
  } else if (chatStep === "payment-service") {
    const serviceIndex = /^[12]$/.test(normalizedValue)
      ? Number(normalizedValue) - 1
      : demoServices.findIndex((service) =>
        normalizedValue.includes(normalizeDemoText(service.plate))
        || normalizedValue.includes(normalizeDemoText(service.name))
      );
    if (serviceIndex < 0 || !demoServices[serviceIndex]) {
      addChatMessage("No reconocí el servicio. Escribe 1, 2 o la placa del vehículo.", "bot");
      return;
    }
    handleChatAction("payment-service", String(serviceIndex), demoServices[serviceIndex].plate, true);
  } else if (chatStep === "gps-vehicle") {
    const vehicleIndex = /^[12]$/.test(normalizedValue)
      ? Number(normalizedValue) - 1
      : demoServices.findIndex((service) => normalizedValue.includes(normalizeDemoText(service.plate)));
    if (vehicleIndex < 0 || !demoServices[vehicleIndex]) {
      addChatMessage("No reconocí ese vehículo. Escribe 1, 2 o una de las placas de muestra.", "bot");
      return;
    }
    handleChatAction("gps-vehicle", String(vehicleIndex), demoServices[vehicleIndex].plate, true);
  } else if (chatStep === "gps-menu") {
    if (normalizedValue.includes("cambiar") || normalizedValue.includes("otro vehiculo")) {
      handleChatAction("gps-change", "", "", true);
      return;
    }
    if (normalizedValue.includes("desactivar alertas")) {
      handleChatAction("gps-alert-toggle", "off", "", true);
      return;
    }
    if (normalizedValue.includes("activar alertas")) {
      handleChatAction("gps-alert-toggle", "on", "", true);
      return;
    }
    const aliases = [
      ["ubicacion", "mapa"],
      ["estado", "conexion"],
      ["recorrido hoy", "ruta hoy"],
      ["recorrido ayer", "ruta ayer"],
      ["geocerca"],
      ["alerta"],
      ["comando"],
      ["seguimiento", "en vivo"],
      ["compartir", "enlace"],
      ["escudo", "parqueo"],
      ["mantenimiento", "servicio"],
    ];
    const numericOption = /^\d{1,2}$/.test(normalizedValue) ? Number(normalizedValue) - 1 : -1;
    let optionIndex = numericOption;
    if (optionIndex < 0 && normalizedValue.includes("recorrido")) {
      optionIndex = normalizedValue.includes("ayer") ? 3 : 2;
    } else if (optionIndex < 0 && normalizedValue.includes("ruta")) {
      optionIndex = normalizedValue.includes("ayer") ? 3 : 2;
    } else if (optionIndex < 0) {
      optionIndex = aliases.findIndex((terms) => terms.some((term) => normalizedValue.includes(term)));
    }
    if (optionIndex < 0 || !gpsOptions[optionIndex]) {
      addChatMessage("No reconocí esa opción GPS. Escribe un número del 1 al 11 o el nombre de la consulta.", "bot");
      return;
    }
    handleChatAction("gps-option", gpsOptions[optionIndex].action, gpsOptions[optionIndex].label, true);
  } else if (chatStep === "method") {
    const methods = ["Transferencia", "Pago móvil", "Efectivo", "Otro"];
    const methodIndex = /^[1-4]$/.test(normalizedValue)
      ? Number(normalizedValue) - 1
      : methods.findIndex((method) => normalizedValue.includes(normalizeDemoText(method)));
    if (methodIndex < 0 || !methods[methodIndex]) {
      addChatMessage("No reconocí el método. Escribe transferencia, pago móvil, efectivo u otro.", "bot");
      return;
    }
    handleChatAction("method", String(methodIndex + 1), methods[methodIndex], true);
  } else if (chatStep === "proof") {
    if (["omitir", "no", "sin comprobante"].includes(normalizedValue)) {
      handleChatAction("proof-skip", "", "", true);
    } else if (["comprobante", "adjuntar", "enviar comprobante"].some((term) => normalizedValue.includes(term))) {
      handleChatAction("proof", "", "", true);
    } else {
      addChatMessage("Para esta demo escribe «comprobante» para simular el adjunto o «omitir» para continuar sin él.", "bot");
    }
  } else if (chatStep === "amount") {
    const amount = Number(value.replace(",", "."));
    if (!Number.isFinite(amount) || amount <= 0) {
      addChatMessage("No pude reconocer ese monto. Envía una cantidad mayor que cero, por ejemplo 25.50.", "bot");
      return;
    }
    if (amount > selectedPaymentService.balance) {
      addChatMessage(`El monto supera el saldo pendiente de ${formatMoney(selectedPaymentService.balance)}. Envía una cantidad igual o menor.`, "bot");
      return;
    }
    paymentAmount = amount;
    chatStep = "date";
    configureChatInput({ focus: true, placeholder: "DD/MM/AAAA", maxLength: 10 });
    updateAdminPanel(
      "Atención · reporte de pago",
      "Monto registrado en la demo",
      `${selectedPaymentService.plate} · ${formatMoney(paymentAmount)}\nEl saldo no se actualiza con un reporte sin aprobar.`,
      "Borrador",
      "$"
    );
    addChatMessage(
      "📅 ¿Qué día realizaste el pago?\n\nEnvía la fecha en formato DD/MM/AAAA. No se aceptan fechas futuras.",
      "bot"
    );
  } else if (chatStep === "date") {
    if (!isValidDemoDate(value)) {
      addChatMessage("Fecha no válida. Usa DD/MM/AAAA y asegúrate de que no sea posterior a hoy.", "bot");
      return;
    }
    chatStep = "method";
    configureChatInput({ placeholder: "Escribe transferencia, pago móvil, efectivo u otro..." });
    updateAdminPanel(
      "Atención · reporte de pago",
      "Fecha del pago capturada",
      `${selectedPaymentService.plate} · ${value}\nEl reporte aún no está aprobado.`,
      "En preparación",
      "$"
    );
    addChatMessage(
      "💳 ¿Cómo realizaste el pago?\n\n1. Transferencia\n2. Pago móvil\n3. Efectivo\n4. Otro\n\nResponde con el número de la opción.",
      "bot"
    );
    showCancelActions([
      { label: "Transferencia", action: "method", value: "1" },
      { label: "Pago móvil", action: "method", value: "2" },
      { label: "Efectivo", action: "method", value: "3" },
      { label: "Otro", action: "method", value: "4" },
    ]);
  } else if (chatStep === "reference") {
    if (value.length > 120) {
      addChatMessage("La referencia no puede superar 120 caracteres. Inténtalo otra vez o escribe OMITIR.", "bot");
      return;
    }
    if (normalizedValue === "omitir") {
      updateAdminPanel(
        "Atención · reporte de pago",
        "Referencia omitida",
        `${selectedPaymentService.plate} · el cliente no indicó una referencia.`,
        "En preparación",
        "$"
      );
      showPaymentProofPrompt();
    } else {
      paymentMethod = `${paymentMethod} · Ref. ${value}`;
      updateAdminPanel(
        "Atención · reporte de pago",
        "Referencia capturada",
        `${selectedPaymentService.plate} · se incluirá en el reporte de muestra.`,
        "En preparación",
        "$"
      );
      showPaymentProofPrompt();
    }
  } else if (chatStep === "support") {
    chatStep = "complete";
    configureChatInput({ placeholder: "Escribe «menu» para iniciar otra conversación..." });
    updateAdminPanel(
      "Atención · soporte técnico",
      "Solicitud lista para revisión",
      `Cliente Demo · ${value.slice(0, 120)}${value.length > 120 ? "…" : ""}`,
      "Pendiente en la demo",
      "?"
    );
    addChatMessage(
      "✅ En esta demostración, la solicitud quedaría lista para revisión. No se envió al sistema ni se creó un ticket real.",
      "bot"
    );
    setChatActions([{ label: "Menú principal", action: "menu" }]);
    chatReset.hidden = false;
  } else if (chatStep === "complete") {
    addChatMessage("La simulación de este flujo terminó. Escribe «menu» para iniciar otra conversación.", "bot");
  }
});

function startDemoScenario(name) {
  const scenarios = {
    payment: { action: "payment", message: "Quiero reportar un pago", label: "Reportar un pago" },
    gps: { action: "gps", message: "Opciones GPS", label: "Opciones GPS" },
    support: { action: "support", message: "Necesito soporte técnico", label: "Soporte técnico" },
  };
  const scenario = scenarios[name];
  if (!scenario) return;
  handleChatAction("menu");
  addChatMessage(scenario.message, "user");
  handleChatAction(scenario.action, "", scenario.label, true);
}

demoMissionButtons.forEach((button) => {
  button.addEventListener("click", () => startDemoScenario(button.dataset.demoScenario));
});

chatReset.addEventListener("click", () => handleChatAction("menu"));

const filterButtons = document.querySelectorAll("[data-filter]");
const moduleCards = document.querySelectorAll(".module-card");
const moduleResults = document.getElementById("module-results");
const categoryNames = {
  all: "todas las áreas",
  ventas: "Ventas y WhatsApp",
  operaciones: "Operaciones",
  administracion: "Administración",
  automatizacion: "Automatización",
  tecnologia: "Tecnología",
};

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const category = button.dataset.filter;
    let visibleCount = 0;

    filterButtons.forEach((filter) => {
      filter.setAttribute("aria-pressed", String(filter === button));
    });

    moduleCards.forEach((card) => {
      const visible = category === "all" || card.dataset.category === category;
      card.hidden = !visible;
      if (visible) visibleCount += 1;
    });

    const label = visibleCount === 1 ? "solución" : "soluciones";
    const areaName = categoryNames[category] || category;
    moduleResults.textContent = category === "all"
      ? `Mostrando ${visibleCount} ${label}`
      : `Mostrando ${visibleCount} ${label} en ${areaName}`;
  });
});

// Hero interactive preview tabs
const previewTabs = document.querySelectorAll("[data-preview-tab]");
const previewPanels = document.querySelectorAll("[data-preview-panel]");

previewTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const target = tab.dataset.previewTab;
    previewTabs.forEach((item) => {
      item.setAttribute("aria-selected", String(item === tab));
    });
    previewPanels.forEach((panel) => {
      panel.hidden = panel.dataset.previewPanel !== target;
    });
  });
});

// Dynamic WhatsApp topic picker in Contact section
const topicChips = document.querySelectorAll("[data-topic]");
const contactWaCta = document.getElementById("contact-wa-cta");
const WHATSAPP_NUMBER = "584124653147";

function selectContactTopic(topicKey) {
  topicChips.forEach((chip) => {
    const active = chip.dataset.topic === topicKey;
    chip.setAttribute("aria-pressed", String(active));
    if (active && contactWaCta) {
      const msg = chip.dataset.topicMessage || "Hola, quiero conversar sobre una solución para mi negocio.";
      contactWaCta.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
    }
  });
}

topicChips.forEach((chip) => {
  chip.addEventListener("click", () => selectContactTopic(chip.dataset.topic));
});

document.querySelectorAll("[data-select-topic]").forEach((link) => {
  link.addEventListener("click", () => selectContactTopic(link.dataset.selectTopic));
});
