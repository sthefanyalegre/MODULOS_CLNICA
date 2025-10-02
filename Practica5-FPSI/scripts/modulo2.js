// Simple module de citas en localStorage (prototipo)
const A_KEY = "app_citas_v1";
window.onload = function(){
  // set default agenda date
  const today = new Date().toISOString().slice(0,10);
  const df = document.getElementById('agendaFecha'); if(df) df.value = today;
  loadTable();
  renderAgenda();
};

// Helpers
function getCitas(){
  return JSON.parse(localStorage.getItem(A_KEY) || "[]");
}
function saveCitas(list){ localStorage.setItem(A_KEY, JSON.stringify(list)); }

// Genera ID simple
function genId(){ return 'C'+Date.now().toString().slice(-6); }

// Validación y envío de formulario (Implementar formulario de citas)
document.getElementById('formCita').addEventListener('submit', function(e){
  e.preventDefault();
  const paciente = document.getElementById('paciente').value.trim();
  const especialista = document.getElementById('especialista').value;
  const fecha = document.getElementById('fecha').value;
  const hora = document.getElementById('hora').value;
  const motivo = document.getElementById('motivo').value.trim();
  const msg = document.getElementById('formMsg'); msg.textContent="";

  if(!paciente || !fecha || !hora){ msg.textContent = "Complete paciente, fecha y hora."; return; }

  // Verificar disponibilidad de horarios
  if(!isAvailable(especialista, fecha, hora)){
    msg.textContent = "Horario no disponible para ese especialista.";
    return;
  }

  const cita = {
    id: genId(),
    paciente, especialista, fecha, hora,
    motivo,
    estado: "Pendiente", // gestión de estados
    creado: new Date().toISOString()
  };

  const list = getCitas(); list.push(cita); saveCitas(list);
  alert("✅ Cita agendada.");
  this.reset();
  renderAgenda(); loadTable();
});

// Verificar disponibilidad de horarios (evita solapamiento por especialista)
function isAvailable(especialista, fecha, hora, excludeId=null){
  const list = getCitas();
  return !list.some(c => c.especialista === especialista && c.fecha === fecha && c.hora === hora && c.id !== excludeId && c.estado !== "Cancelada");
}

// RENDER AGENDA (vista diaria por especialista)
function renderAgenda(){
  const date = document.getElementById('agendaFecha') ? document.getElementById('agendaFecha').value : null;
  const esp = document.getElementById('agendaEspecialista') ? document.getElementById('agendaEspecialista').value : null;
  const grid = document.getElementById('agendaGrid'); if(!grid) return;
  grid.innerHTML = '';

  // horarios (ejemplo)
  const slots = ["08:00","09:00","10:00","11:00","12:00","14:00","15:00","16:00"];
  const citas = getCitas();

  slots.forEach(h=>{
    const occupied = citas.find(c => c.fecha===date && c.hora===h && c.especialista===esp && c.estado!=="Cancelada");
    const div = document.createElement('div');
    div.className = 'slot ' + (occupied ? 'busy' : 'free');
    div.innerHTML = `<strong>${h}</strong><div class="small">${occupied? (occupied.paciente + " - " + occupied.estado): "Disponible"}</div>`;
    if(occupied){
      // acciones rápidas
      const btnView = document.createElement('button'); btnView.textContent='Ver'; btnView.className='small action';
      btnView.onclick = ()=> openCita(occupied.id);
      div.appendChild(btnView);
      const btnReprog = document.createElement('button'); btnReprog.textContent='Reprogr.'; btnReprog.className='small action';
      btnReprog.onclick = ()=> openReprogramar(occupied.id);
      div.appendChild(btnReprog);
    } else {
      const btnNew = document.createElement('button'); btnNew.textContent='Agendar'; btnNew.className='small action';
      btnNew.onclick = ()=> {
        showSection('form');
        // prefill
        document.getElementById('fecha').value = date;
        document.getElementById('hora').value = h;
        document.getElementById('especialista').value = esp;
      };
      div.appendChild(btnNew);
    }
    grid.appendChild(div);
  });
}

// CARGAR TABLA (Listado + gestión de estados + reprogramación)
function loadTable(){
  const tbody = document.querySelector('#tablaCitas tbody'); if(!tbody) return;
  const list = getCitas();
  tbody.innerHTML = '';
  list.forEach(c => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${c.id}</td>
      <td>${c.paciente}</td>
      <td>${labelEspecialista(c.especialista)}</td>
      <td>${c.fecha}</td>
      <td>${c.hora}</td>
      <td>${c.estado}</td>
      <td>
        <button class="action" onclick="openCita('${c.id}')">Ver</button>
        <button class="action" onclick="cambiarEstado('${c.id}','Confirmada')">Confirmar</button>
        <button class="action" onclick="cambiarEstado('${c.id}','Cancelada')">Cancelar</button>
        <button class="action" onclick="openReprogramar('${c.id}')">Reprogramar</button>
      </td>`;
    tbody.appendChild(tr);
  });
}

// Etiqueta especialista
function labelEspecialista(key){
  const map = { dr_juan: "Dr. Juan", dra_maria: "Dra. María", dr_ana: "Dr. Ana" };
  return map[key] || key;
}

// Ver / Mostrar detalles simples
function openCita(id){
  const cita = getCitas().find(x=>x.id===id);
  if(!cita) return alert("Cita no encontrada.");
  const info = `ID: ${cita.id}\nPaciente: ${cita.paciente}\nEspecialista: ${labelEspecialista(cita.especialista)}\nFecha: ${cita.fecha}\nHora: ${cita.hora}\nEstado: ${cita.estado}\nMotivo: ${cita.motivo || '-'}`;
  alert(info);
}

// Cambiar estado (Implementar gestión de estados)
function cambiarEstado(id, estado){
  const list = getCitas();
  const idx = list.findIndex(c => c.id===id); if(idx<0) return;
  list[idx].estado = estado;
  // Guardar historial simple (append)
  list[idx].historial = list[idx].historial || [];
  list[idx].historial.push({ when: new Date().toISOString(), by: "usuario", estado });
  saveCitas(list); loadTable(); renderAgenda();
}

// REPROGRAMAR: abrir prompt y validar disponibilidad
function openReprogramar(id){
  const list = getCitas();
  const idx = list.findIndex(c => c.id===id); if(idx<0) return alert("No encontrado.");
  const cita = list[idx];
  const nuevaFecha = prompt("Nueva fecha (YYYY-MM-DD):", cita.fecha);
  if(!nuevaFecha) return;
  const nuevaHora = prompt("Nueva hora (HH:MM):", cita.hora);
  if(!nuevaHora) return;
  // validar disponibilidad
  if(!isAvailable(cita.especialista, nuevaFecha, nuevaHora, cita.id)){
    return alert("El nuevo horario NO está disponible.");
  }
  // aplicar
  list[idx].fecha = nuevaFecha;
  list[idx].hora = nuevaHora;
  list[idx].estado = "Reprogramada";
  list[idx].historial = list[idx].historial || [];
  list[idx].historial.push({ when: new Date().toISOString(), by: "usuario", estado: "Reprogramada", note: `a ${nuevaFecha} ${nuevaHora}` });
  saveCitas(list); loadTable(); renderAgenda();
  alert("Cita reprogramada correctamente.");
}

// MENÚ Y SECCIONES
function toggleMenu(){ document.getElementById('menu').classList.toggle('active'); }
function showSection(id){
  ['form','agenda','lista'].forEach(s => { const el=document.getElementById(s); if(el) el.style.display = (s===id? 'block':'none'); });
  if(id==='lista') loadTable();
  if(id==='agenda') renderAgenda();
}

// RECORDATORIOS AUTOMÁTICOS (simulado)
setInterval(()=> {
  const now = new Date();
  const list = getCitas();
  list.forEach(c => {
    if(c.estado === "Confirmada" || c.estado === "Pendiente"){
      // si la cita está dentro de los próximos 60 minutos => notificar (simulación)
      const citaDate = new Date(c.fecha + "T" + c.hora + ":00");
      const diffMin = (citaDate - now) / 60000;
      if(diffMin > 0 && diffMin <= 60 && !c._reminded){
        console.log(`Recordatorio: Cita ${c.id} en ${Math.round(diffMin)} min para ${c.paciente}`);
        // marcado para no notificar repetidamente
        c._reminded = true;
      }
    }
  });
  saveCitas(list);
}, 30 * 1000); // cada 30 segundos (en un prod sería un job server-side)

