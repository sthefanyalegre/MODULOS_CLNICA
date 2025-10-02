const clave = "secreta123"; // Clave de cifrado AES

// Cargar historial al inicio
window.onload = mostrarHistorial;

// REGISTRO DE PACIENTE
document.getElementById("formRegistro").addEventListener("submit", function(event) {
  event.preventDefault();
  let valido = true;

  let dni = document.getElementById("dni").value.trim();
  let nombres = document.getElementById("nombres").value.trim();
  let apellidos = document.getElementById("apellidos").value.trim();
  let telefono = document.getElementById("telefono").value.trim();
  let correo = document.getElementById("correo").value.trim();
  let fecha = document.getElementById("fechaNacimiento").value;

  document.querySelectorAll(".error").forEach(e => e.textContent = "");

  // Validaciones
  if (!/^\d{8}$/.test(dni)) {
    document.getElementById("errorDni").textContent = "Error: DNI inválido (8 dígitos).";
    valido = false;
  }
  if (nombres === "") {
    document.getElementById("errorNombres").textContent = "Error: Campo obligatorio.";
    valido = false;
  }
  if (apellidos === "") {
    document.getElementById("errorApellidos").textContent = "Error: Campo obligatorio.";
    valido = false;
  }
  if (!/^\d{9}$/.test(telefono)) {
    document.getElementById("errorTelefono").textContent = "Error: Teléfono debe tener 9 dígitos.";
    valido = false;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    document.getElementById("errorCorreo").textContent = "Error: Formato de correo incorrecto.";
    valido = false;
  }
  if (fecha === "") {
    document.getElementById("errorFecha").textContent = "Error: Selecciona una fecha.";
    valido = false;
  }

  if (valido) {
    // Cifrar datos sensibles
    let paciente = {
      dni: CryptoJS.AES.encrypt(dni, clave).toString(),
      nombres: nombres,
      apellidos: apellidos,
      telefono: CryptoJS.AES.encrypt(telefono, clave).toString(),
      correo: CryptoJS.AES.encrypt(correo, clave).toString(),
      fecha: fecha
    };

    // Guardar en localStorage
    let registros = JSON.parse(localStorage.getItem("pacientes")) || [];
    registros.push(paciente);
    localStorage.setItem("pacientes", JSON.stringify(registros));

    alert("✅ Paciente registrado con éxito");
    document.getElementById("formRegistro").reset();
    mostrarHistorial();
  }
});

// MOSTRAR HISTORIAL EN TABLA
function mostrarHistorial() {
  let registros = JSON.parse(localStorage.getItem("pacientes")) || [];
  let tbody = document.querySelector("#tablaPacientes tbody");
  if (!tbody) return; // Evita error si la tabla no existe
  tbody.innerHTML = "";
  registros.forEach(p => {
    let fila = `<tr>
      <td>${CryptoJS.AES.decrypt(p.dni, clave).toString(CryptoJS.enc.Utf8)}</td>
      <td>${p.nombres}</td>
      <td>${p.apellidos}</td>
      <td>${CryptoJS.AES.decrypt(p.telefono, clave).toString(CryptoJS.enc.Utf8)}</td>
      <td>${CryptoJS.AES.decrypt(p.correo, clave).toString(CryptoJS.enc.Utf8)}</td>
      <td>${p.fecha}</td>
    </tr>`;
    tbody.innerHTML += fila;
  });
}

// MENÚ RESPONSIVE
function toggleMenu() {
  document.getElementById("menu").classList.toggle("active");
}

// CAMBIAR ENTRE SECCIONES
function mostrarSeccion(id) {
  let secciones = ["busqueda", "historial"];
  secciones.forEach(sec => {
    let el = document.getElementById(sec);
    if (el) el.style.display = "none";
  });

  let target = document.getElementById(id);
  if (target) target.style.display = "block";
}

// BUSCADOR POR DNI O NOMBRE (con redirección a login)
function buscarPaciente() {
  let query = document.getElementById("buscar").value.trim().toLowerCase();
  let registros = JSON.parse(localStorage.getItem("pacientes")) || [];
  let encontrado = false;

  registros.forEach(p => {
    let dni = CryptoJS.AES.decrypt(p.dni, clave).toString(CryptoJS.enc.Utf8);
    if (dni.includes(query) || p.nombres.toLowerCase().includes(query)) {
      encontrado = true;
    }
  });

  if (encontrado) {
    alert("Paciente encontrado ✅, redirigiendo a inicio de sesión...");
    window.location.href = "login.html"; // siguiente módulo
  } else {
    alert("❌ No se encontró el paciente.");
  }
}
