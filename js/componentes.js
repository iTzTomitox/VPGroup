/* Piezas que se repiten en todas las páginas: nav, footer, buscador y modales.
   Se carga en el <head> sin defer para que se dibujen junto con la página. */

const SECCIONES = [
  ["eventos.html", "Eventos"],
  ["regalos-empresariales.html", "Regalos empresariales"],
  ["club-empresa-amigos.html", "Club Empresa Amigos"],
  ["management-artistas.html", "Management artistas"],
  ["nuestro-equipo.html", "Nuestro equipo", "Expertise de nuestro equipo"],
];
const MAIL = "info@musicmanagement.com";

customElements.define("vp-nav", class extends HTMLElement {
  connectedCallback() {
    const activa = this.getAttribute("activa");
    this.innerHTML = `
      <nav class="nav" aria-label="Principal">
        <a class="nav__logo" href="index.html">VP GROUP</a>
        <button class="nav__toggle" type="button" aria-expanded="false" aria-controls="nav-links" aria-label="Abrir menú"></button>
        <div class="nav__links" id="nav-links">
          ${SECCIONES.map(([url, texto]) => `<a href="${url}"${url === activa ? ' aria-current="page"' : ""}>${texto}</a>`).join("")}
          <a class="boton boton--dorado boton--ancho nav__cta-movil" href="eventos.html"><span>Comprar entradas</span></a>
        </div>
        <a class="boton boton--dorado" href="eventos.html"><span>Comprar entradas</span></a>
      </nav>`;
    const toggle = this.querySelector(".nav__toggle");
    const abrir = (si) => {
      toggle.setAttribute("aria-expanded", si);
      toggle.setAttribute("aria-label", si ? "Cerrar menú" : "Abrir menú");
    };
    toggle.addEventListener("click", () => abrir(toggle.getAttribute("aria-expanded") !== "true"));
    this.addEventListener("keydown", (e) => { if (e.key === "Escape") { abrir(false); toggle.focus(); } });
    this.querySelector(".nav__links").addEventListener("click", (e) => { if (e.target.closest("a")) abrir(false); });
    matchMedia("(min-width: 1100px)").addEventListener("change", () => abrir(false));
  }
});

customElements.define("vp-footer", class extends HTMLElement {
  connectedCallback() {
    // Las redes y los legales todavía no tienen destino en el diseño: cuando existan, pasarlos a <a>.
    this.innerHTML = `
      <footer class="footer">
        <div class="footer__columnas">
          <div class="footer__marca">
            <a class="t-m" href="index.html">VP GROUP</a>
            <div class="footer__redes">
              <span class="t-etiqueta suave">Seguinos</span>
              ${["Instagram", "Facebook", "YouTube", "WhatsApp"].map((r) => `<img src="assets/iconos/${r.toLowerCase()}.svg" width="32" height="32" alt="${r}">`).join("")}
            </div>
          </div>
          <div class="footer__contacto">
            <p class="t-etiqueta suave">Contacto</p>
            <a class="t-subtitulo" href="mailto:${MAIL}">${MAIL}</a>
          </div>
          <div class="footer__secciones">
            <p class="t-etiqueta suave">Secciones</p>
            <ul>${SECCIONES.map(([url, corto, largo]) => `<li><a href="${url}">${largo || corto}</a></li>`).join("")}</ul>
          </div>
        </div>
        <div class="footer__legales t-etiqueta">
          <p>Copyright © 2026 VP GROUP</p>
          <div><span>Términos de servicio</span><span>Política de privacidad</span></div>
        </div>
      </footer>
      <p class="aviso sobre-papel" role="note"><strong>Sitio de demostración.</strong> No se venden entradas, no se cobra ni se envían datos. No ingreses datos reales.</p>`;
  }
});

const FILTROS = {
  evento: ["Evento", ["Todos los eventos", "Luis Miguel", "Luciano Pavarotti", "Andrea Bocelli"]],
  ciudad: ["Ciudad", ["Todas las ciudades", "Neuquén", "Comodoro Rivadavia"]],
  fecha: ["Fecha", ["Cualquier fecha", "18 oct 2025", "20 oct 2025"]],
};

/* Emite "buscar" con los filtros elegidos ("" = sin filtrar). */
customElements.define("vp-buscador", class extends HTMLElement {
  connectedCallback() {
    this.valores = { evento: "", ciudad: "", fecha: "" };
    this.innerHTML = `
      <div class="buscador" role="search">
        ${Object.entries(FILTROS).map(([id, [titulo, opciones]]) => `
          <div class="buscador__campo sobre-papel" data-filtro="${id}">
            <button class="buscador__boton" type="button" aria-haspopup="true" aria-expanded="false">
              <span><span class="t-etiqueta tinta-suave">${titulo}</span><span class="t-subtitulo" data-valor>${opciones[0]}</span></span>
              <img src="assets/iconos/chevron.svg" width="28" height="28" alt="">
            </button>
            <div class="menu" hidden>${opciones.map((o, i) => `<button class="t-subtitulo" type="button" data-opcion="${i ? o : ""}">${o}</button>`).join("")}</div>
          </div>`).join("")}
        <button class="buscador__buscar t-boton" type="button">Buscar entradas<img src="assets/iconos/lupa.svg" width="26" height="26" alt=""></button>
      </div>`;
    this.addEventListener("click", (e) => {
      const campo = e.target.closest("[data-filtro]");
      const opcion = e.target.closest("[data-opcion]");
      if (opcion) {
        this.elegir(campo.dataset.filtro, opcion.dataset.opcion);
        this.cerrar();
        campo.querySelector(".buscador__boton").focus();
      } else if (campo && e.target.closest(".buscador__boton")) {
        const estaba = !campo.querySelector(".menu").hidden;
        this.cerrar();
        if (!estaba) this.abrir(campo);
      } else if (e.target.closest(".buscador__buscar")) {
        this.cerrar();
        this.dispatchEvent(new CustomEvent("buscar", { detail: this.valores }));
      }
    });
    this.addEventListener("keydown", (e) => {
      const menu = e.target.closest("[data-filtro]")?.querySelector(".menu:not([hidden])");
      if (!menu) return;
      if (e.key === "Escape") {
        this.cerrar();
        menu.previousElementSibling.focus();
      } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const ops = [...menu.children];
        const i = ops.indexOf(document.activeElement) + (e.key === "ArrowDown" ? 1 : -1);
        ops.at(i % ops.length).focus();
      }
    });
    document.addEventListener("click", (e) => { if (!this.contains(e.target)) this.cerrar(); });
  }
  abrir(campo) {
    const menu = campo.querySelector(".menu");
    menu.hidden = false;
    campo.querySelector(".buscador__boton").setAttribute("aria-expanded", "true");
    menu.scrollIntoView({ block: "nearest" });
  }
  cerrar() {
    this.querySelectorAll(".menu").forEach((m) => { m.hidden = true; });
    this.querySelectorAll(".buscador__boton").forEach((b) => b.setAttribute("aria-expanded", "false"));
  }
  elegir(id, valor) {
    const opciones = FILTROS[id][1];
    const valido = opciones.indexOf(valor) > 0 ? valor : "";
    this.valores[id] = valido;
    this.querySelector(`[data-filtro="${id}"] [data-valor]`).textContent = valido || opciones[0];
  }
});

/* Modales: cualquier [data-modal="avisarme|consulta"] los abre. */
const modal = (id, titulo, bajada, campos, boton) => `
  <dialog class="modal" id="modal-${id}" aria-labelledby="modal-${id}-titulo">
    <form method="dialog">
      <div class="modal__titulo">
        <h2 class="t-titulo" id="modal-${id}-titulo">${titulo}</h2>
        <button class="modal__cerrar" type="button" data-cerrar aria-label="Cerrar"><img src="assets/iconos/cerrar.svg" width="24" height="24" alt=""></button>
      </div>
      <p class="suave">${bajada}</p>
      ${campos}
      <p class="t-etiqueta suave">Sitio de demostración: no se envía ningún dato.</p>
      <button class="boton boton--dorado boton--ancho" type="submit"><span>${boton}</span></button>
    </form>
  </dialog>`;
const campo = (titulo, ejemplo, extra = "") => `<label class="campo"><span>${titulo}</span><input placeholder="${ejemplo}" required ${extra}></label>`;
const campoMail = campo("Tu mail", "nombre@mail.com", 'type="email" autocomplete="email"');

customElements.define("vp-modales", class extends HTMLElement {
  connectedCallback() {
    this.innerHTML =
      modal("avisarme", "Te avisamos cuando salgan las entradas", "Dejá tu mail y te escribimos apenas haya fecha y venta.", campoMail, "Avisarme") +
      modal("consulta", "Contanos qué necesitás", "Te respondemos por mail con una propuesta.",
        campo("Nombre completo", "Ingresá tu nombre completo", 'autocomplete="name"') + campoMail + campo("¿Cuál es tu consulta?", "Contanos sobre tu proyecto"), "Enviar consulta") +
      modal("enviado", "Recibimos tu mensaje", "Te vamos a escribir a la casilla que nos dejaste.", "", "Entendido");

    document.addEventListener("click", (e) => {
      const abre = e.target.closest("[data-modal]");
      if (abre) this.mostrar(abre.dataset.modal);
      if (e.target.closest("[data-cerrar]") || e.target.matches("dialog.modal")) e.target.closest("dialog").close();
    });
    // TODO backend: hoy los formularios sólo muestran la confirmación, no envían los datos a ningún lado.
    document.addEventListener("submit", (e) => {
      if (!e.target.closest("#modal-avisarme, #modal-consulta, [data-formulario-consulta]")) return;
      e.preventDefault();
      e.target.reset();
      e.target.closest("dialog")?.close();
      this.mostrar("enviado");
    });
  }
  mostrar(id) { this.querySelector(`#modal-${id}`).showModal(); }
});
