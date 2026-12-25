/* Comportamiento de cada página. La selección de la compra viaja en sessionStorage. */

const $ = (sel, raiz = document) => raiz.querySelector(sel);
const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];

/* ---------- Buscador: Home lleva a Eventos con los filtros; Eventos filtra la cartelera ---------- */
const buscador = $("vp-buscador");
const cartelera = $("#cartelera");

function filtrar({ evento, ciudad, fecha }) {
  let visibles = 0;
  $$("[data-evento]", cartelera).forEach((ticket) => {
    const filas = $$(".fila-fecha", ticket);
    filas.forEach((f) => { f.hidden = Boolean((ciudad && f.dataset.ciudad !== ciudad) || (fecha && f.dataset.fecha !== fecha)); });
    const conFecha = filas.length ? filas.some((f) => !f.hidden) : !ciudad && !fecha;
    ticket.hidden = Boolean(evento && ticket.dataset.evento !== evento) || !conFecha;
    if (!ticket.hidden) visibles++;
  });
  $("#sin-resultados").hidden = visibles > 0;
}

if (buscador && cartelera) {
  const params = new URLSearchParams(location.search);
  Object.keys(buscador.valores).forEach((id) => buscador.elegir(id, params.get(id) || ""));
  filtrar(buscador.valores);
  buscador.addEventListener("buscar", () => {
    filtrar(buscador.valores);
    cartelera.scrollIntoView();
  });
  $("#limpiar-filtros").addEventListener("click", () => {
    Object.keys(buscador.valores).forEach((id) => buscador.elegir(id, ""));
    filtrar(buscador.valores);
  });
} else if (buscador) {
  buscador.addEventListener("buscar", () => {
    const params = new URLSearchParams(Object.entries(buscador.valores).filter(([, v]) => v));
    location.href = "eventos.html" + (params.size ? `?${params}` : "");
  });
}

/* ---------- Compra ---------- */
const FUNCIONES = {
  18: { fecha: "18 oct 2025", sede: "Estadio Ruca Che, Neuquén" },
  20: { fecha: "20 oct 2025", sede: "Predio Ferial, Comodoro Rivadavia" },
};
const INICIAL = { funcion: "18", sector: "Platea baja B3", cantidad: 2 };
const MAX_ENTRADAS = 6;

function leer() {
  try { return { ...INICIAL, ...JSON.parse(sessionStorage.getItem("vp-compra")) }; } catch { return { ...INICIAL }; }
}
function guardar(cambios) {
  Object.assign(compra, cambios);
  try { sessionStorage.setItem("vp-compra", JSON.stringify(compra)); } catch { /* sin almacenamiento, sigue en memoria */ }
  pintar();
}
const compra = leer();

function pintar() {
  const datos = { ...FUNCIONES[compra.funcion], sector: compra.sector, cantidad: compra.cantidad };
  $$("[data-compra]").forEach((el) => { el.textContent = datos[el.dataset.compra]; });
  $$("[data-sector]").forEach((el) => el.setAttribute("aria-pressed", el.dataset.sector === compra.sector));
  const menos = $("#menos"), mas = $("#mas");
  if (menos) { menos.disabled = compra.cantidad <= 1; mas.disabled = compra.cantidad >= MAX_ENTRADAS; }
}

if ($("[data-compra]")) {
  const pedida = new URLSearchParams(location.search).get("funcion");
  guardar(FUNCIONES[pedida] ? { funcion: pedida } : {});
}

$$("[data-sector]").forEach((el) => {
  const elegir = () => guardar({ sector: el.dataset.sector });
  el.addEventListener("click", elegir);
  if (el.tagName !== "BUTTON") el.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); elegir(); }
  });
});
$("#menos")?.addEventListener("click", () => guardar({ cantidad: Math.max(1, compra.cantidad - 1) }));
$("#mas")?.addEventListener("click", () => guardar({ cantidad: Math.min(MAX_ENTRADAS, compra.cantidad + 1) }));

/* Zoom del plano, manteniendo el centro */
const marco = $(".plano__marco");
if (marco) {
  let zoom = 1;
  const acercar = (delta) => {
    const cx = (marco.scrollLeft + marco.clientWidth / 2) / zoom, cy = (marco.scrollTop + marco.clientHeight / 2) / zoom;
    zoom = Math.min(2.5, Math.max(1, zoom + delta));
    marco.style.setProperty("--zoom", zoom);
    marco.scrollTo(cx * zoom - marco.clientWidth / 2, cy * zoom - marco.clientHeight / 2);
    $("#alejar").disabled = zoom === 1;
    $("#acercar").disabled = zoom === 2.5;
  };
  $("#alejar").addEventListener("click", () => acercar(-.5));
  $("#acercar").addEventListener("click", () => acercar(.5));
}

/* Pago: con Mercado Pago no se piden los datos de la tarjeta.
   TODO backend: acá va la pasarela. Los datos no se guardan ni se envían. */
const pago = $("#form-pago");
if (pago) {
  const tarjeta = $("#datos-tarjeta");
  const actualizar = () => { tarjeta.hidden = tarjeta.disabled = !$("#con-tarjeta").checked; };
  pago.addEventListener("change", actualizar);
  actualizar();
  pago.addEventListener("submit", (e) => { e.preventDefault(); location.href = "validacion.html"; });
}
if (document.body.dataset.pagina === "validacion") setTimeout(() => location.replace("listo.html"), 3000);
$("#volver")?.addEventListener("click", () => { try { sessionStorage.removeItem("vp-compra"); } catch { /* nada que limpiar */ } });
