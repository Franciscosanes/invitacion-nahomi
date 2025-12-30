document.addEventListener("DOMContentLoaded", async () => {
  const panel = document.getElementById("panel-pases");
  const saludoEl = document.getElementById("saludo-familia");
  if (!panel) return;

  // SanchezEstrada -> Sanchez Estrada
  function formatearFamilia(raw) {
    if (!raw) return "";
    return String(raw)
      .replace(/[_-]+/g, " ")
      .replace(/([a-záéíóúñ])([A-ZÁÉÍÓÚÑ])/g, "$1 $2")
      .replace(/\s+/g, " ")
      .trim();
  }

  try {
    const res = await fetch("/api/me");
    if (!res.ok) throw new Error("No auth");

    const me = await res.json();
    const pases = Number(me.pases);
    const familiaBonita = formatearFamilia(me.familia);

    const esSolo = pases === 1;

    // ✅ Saludo singular/plural
    if (saludoEl) {
      const saludo = esSolo ? "Bienvenid@" : "Bienvenidos";
      const sujeto = esSolo ? familiaBonita : `Familia ${familiaBonita}`;
      saludoEl.textContent = `${saludo}, ${sujeto}`;
      saludoEl.style.display = "block";
    }

    // ✅ Texto personalizado para el apartado de pases
    const titulo = esSolo ? `${familiaBonita}` : `Familia ${familiaBonita}`;

    const texto = esSolo
      ? `${titulo}, con mucho cariño hemos asignado este pase para ti.
Esperamos contar con tu presencia para celebrar los XV años de Nahomi.`
      : `${titulo}, con mucho cariño hemos asignado estos pases para ustedes.
Esperamos contar con su presencia para celebrar los XV años de Nahomi.`;

    // ✅ Imagen del pase según número
    const imgName = `p${pases}.png`;
    const imgPath = `/pases/${imgName}`;

    panel.innerHTML = `
      <div class="ticket-wrap">
        <div class="ticket-text">${texto.replace(/\n/g, "<br>")}</div>

        <button class="ticket-btn" type="button" aria-label="Ver pase asignado">
          <img class="ticket-img"
               src="${imgPath}"
               alt="Pases asignados: ${pases}"
               loading="lazy"
               onerror="this.style.display='none'; this.closest('.ticket-wrap').querySelector('.ticket-fallback').style.display='block';">
        </button>

        <div class="ticket-fallback" style="display:none;">
          <strong>Pases asignados:</strong> ${pases}
        </div>

        <div class="ticket-hint">Toca tu pase para ver el mensaje</div>

        <div class="ticket-toast" role="status" aria-live="polite">
          Presenta este pase el día del evento 🎟️
        </div>
      </div>
    `;

    // animación de entrada
    const wrap = panel.querySelector(".ticket-wrap");
    requestAnimationFrame(() => wrap.classList.add("is-in"));

    // tap/click -> toast + bounce
    const btn = panel.querySelector(".ticket-btn");
    const toast = panel.querySelector(".ticket-toast");

    btn.addEventListener("click", () => {
      wrap.classList.remove("is-bounce");
      void wrap.offsetWidth;
      wrap.classList.add("is-bounce");

      toast.classList.add("show");
      clearTimeout(window.__ticketToastTimer);
      window.__ticketToastTimer = setTimeout(() => {
        toast.classList.remove("show");
      }, 2200);
    });

  } catch (e) {
    panel.innerHTML = `
      <div class="ticket-fallback">
        No se pudo cargar la información de pases.
      </div>
    `;
  }
});