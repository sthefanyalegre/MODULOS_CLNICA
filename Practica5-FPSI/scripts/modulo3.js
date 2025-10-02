const form = document.getElementById("pagoForm");
const mensaje = document.getElementById("mensaje");
const listaPagos = document.getElementById("listaPagos");

// Simulación de cifrado (Base64)
function cifrarDato(dato) {
  return btoa(dato);
}

// Función simulada para pasarela de pago
function procesarPago() {
  const estados = ["Aprobada ✅", "Rechazada ❌", "Pendiente ⏳"];
  return estados[Math.floor(Math.random() * estados.length)];
}

// Validar tarjeta (16 dígitos)
function validarTarjeta(numero) {
  return /^\d{16}$/.test(numero);
}

// Validar DNI (8 dígitos)
function validarDNI(dni) {
  return /^\d{8}$/.test(dni);
}

// Evento del formulario
form.addEventListener("submit", function(e) {
  e.preventDefault();

  const dni = document.getElementById("dni").value;
  const titular = document.getElementById("titular").value;
  const tarjeta = document.getElementById("tarjeta").value;
  const fecha = document.getElementById("fecha").value;
  const cvv = document.getElementById("cvv").value;
  const monto = document.getElementById("monto").value;
  const concepto = document.getElementById("concepto").value;

  if (!validarDNI(dni)) {
    mensaje.textContent = "❌ DNI inválido (debe tener 8 dígitos)";
    mensaje.className = "error";
    return;
  }

  if (!validarTarjeta(tarjeta)) {
    mensaje.textContent = "❌ Número de tarjeta inválido (16 dígitos)";
    mensaje.className = "error";
    return;
  }

  if (!/^\d{3}$/.test(cvv)) {
    mensaje.textContent = "❌ CVV inválido (3 dígitos)";
    mensaje.className = "error";
    return;
  }

  // Procesar pago simulado
  const estado = procesarPago();

  // Guardar en historial
  const pago = {
    id: Date.now(),
    dni: cifrarDato(dni),
    titular: cifrarDato(titular),
    tarjeta: cifrarDato(tarjeta.slice(-4)), // solo últimos 4 dígitos
    monto,
    concepto,
    estado,
    fecha: new Date().toLocaleString()
  };

  let historial = JSON.parse(localStorage.getItem("pagos")) || [];
  historial.push(pago);
  localStorage.setItem("pagos", JSON.stringify(historial));

  mostrarHistorial();

  mensaje.textContent = `Resultado: ${estado}`;
  mensaje.className = estado.includes("Aprobada") ? "aprobado" : estado.includes("Pendiente") ? "pendiente" : "error";

  form.reset();
});

// Mostrar historial
function mostrarHistorial() {
  listaPagos.innerHTML = "";
  let historial = JSON.parse(localStorage.getItem("pagos")) || [];
  historial.forEach(pago => {
    let li = document.createElement("li");
    li.textContent = `ID: ${pago.id} | Estado: ${pago.estado} | Monto: S/${pago.monto} | Concepto: ${pago.concepto} | Fecha: ${pago.fecha}`;
    listaPagos.appendChild(li);
  });
}

// Añadir Tarea simulada
function agregarTarea() {
  alert("📌 Nueva tarea añadida al sistema (simulada).");
}

// Cargar historial al inicio
mostrarHistorial();
