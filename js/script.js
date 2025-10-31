document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("missionForm");
  const alerta = document.getElementById("alertaCodigo");
  const lista = document.getElementById("listaMisiones");
  const btnDashboard = document.getElementById("btnDashboard");
  const btnLeaderboard = document.getElementById("btnLeaderboard");
  const iframe = document.getElementById("dashboardFrame");
  const totalPuntos = document.getElementById("totalPuntos");
  const misionesRealizadas = document.getElementById("misionesRealizadas");
  const autoRealizadas = document.getElementById("autoRealizadas");
  const autoPropuestas = document.getElementById("autoPropuestas");

  let misiones = JSON.parse(localStorage.getItem("misiones") || "[]");

  if (btnDashboard && btnLeaderboard) {
    btnDashboard.onclick = () => {
      btnDashboard.classList.add("active");
      btnLeaderboard.classList.remove("active");
      iframe.src = "https://lookerstudio.google.com/reporting/f21c45dd-e33c-4c22-8c76-a716ca3703bc";
    };
    btnLeaderboard.onclick = () => {
      btnLeaderboard.classList.add("active");
      btnDashboard.classList.remove("active");
      iframe.src = "https://lookerstudio.google.com/reporting/84cbf649-fefe-4a4d-a705-5a23fa189bfc";
    };
  }

  if (form) {
    form.addEventListener("submit", e => {
      e.preventDefault();
      const tipo = document.getElementById("tipo").value;
      const codigo = document.getElementById("codigo").value.trim();
      const software = document.getElementById("software").value.trim();
      const semana = document.getElementById("semana").value;

      const regex = /^[aA]\d{6}_\d{4} \[\+\d+\]$/;
      if (!regex.test(codigo)) {
        alerta.textContent = "Formato incorrecto. Ej: AAMMDD_HHHH [+PP]";
        return;
      }
      alerta.textContent = "";

      const puntos = parseInt(codigo.match(/\[\+(\d+)\]/)[1]);

      misiones.push({
        tipo, codigo, software, semana,
        puntos,
        realizada: false,
        enviada: false,
        propuesta: false
      });

      localStorage.setItem("misiones", JSON.stringify(misiones));
      form.reset();
      actualizarResumen();
    });
  }

  function actualizarResumen() {
    const total = misiones.reduce((acc, m) => acc + (m.realizada ? m.puntos : 0), 0);
    const mRealizadas = misiones.filter(m => m.tipo === "mision" && m.realizada).length;
    const aRealizadas = misiones.filter(m => m.tipo === "automision" && m.realizada).length;
    const aPropuestas = misiones.filter(m => m.tipo === "automision" && m.propuesta).length;
    if (totalPuntos) totalPuntos.textContent = total;
    if (misionesRealizadas) misionesRealizadas.textContent = mRealizadas;
    if (autoRealizadas) autoRealizadas.textContent = aRealizadas;
    if (autoPropuestas) autoPropuestas.textContent = aPropuestas;
  }

  if (lista) {
    renderMisiones();
  }

  function renderMisiones() {
    lista.innerHTML = "";
    misiones.forEach((m, i) => {
      const item = document.createElement("div");
      item.className = "mision-item";
      item.innerHTML = `
        <b>${m.codigo}</b> - ${m.software} (Semana ${m.semana})<br>
        ${m.tipo === "mision" ? `
          <button onclick="toggleEstado(${i}, 'realizada')">${m.realizada ? 'Realizada' : 'Pendiente'}</button>
          <button onclick="toggleEstado(${i}, 'enviada')">${m.enviada ? 'Enviada al GES' : 'No enviada'}</button>
        ` : `
          <button onclick="toggleEstado(${i}, 'realizada')">${m.realizada ? 'Realizada' : 'Pendiente'}</button>
          <button onclick="toggleEstado(${i}, 'enviada')">${m.enviada ? 'Enviada al GES' : 'No enviada'}</button>
          <button onclick="toggleEstado(${i}, 'propuesta')">${m.propuesta ? 'Propuesta' : 'No propuesta'}</button>
        `}
      `;
      lista.appendChild(item);
    });
  }

  window.toggleEstado = function(index, campo) {
    misiones[index][campo] = !misiones[index][campo];
    localStorage.setItem("misiones", JSON.stringify(misiones));
    renderMisiones();
    actualizarResumen();
  };

  actualizarResumen();
});
