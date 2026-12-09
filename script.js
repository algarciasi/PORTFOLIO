// =========================================================
// Portfolio Alberto García · v2
// =========================================================
(function () {
  "use strict";
 
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 
  // ---------- Menú responsive ----------
  const cabecera = $("#cabecera");
  const nav = $("#nav");
  const toggle = $("#navToggle");
 
  function cerrarMenu() {
    nav.classList.remove("abierto");
    cabecera.classList.remove("menu-abierto");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Abrir menú");
  }
 
  toggle.addEventListener("click", () => {
    const abierto = nav.classList.toggle("abierto");
    cabecera.classList.toggle("menu-abierto", abierto);
    toggle.setAttribute("aria-expanded", String(abierto));
    toggle.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
  });
  $$("a", nav).forEach((a) => a.addEventListener("click", cerrarMenu));
  document.addEventListener("keydown", (e) => e.key === "Escape" && cerrarMenu());
 
  // ---------- Scroll: cabecera, barra de progreso y botón arriba ----------
  const barra = $(".progreso-scroll");
  const arriba = $(".arriba");
 
  function alHacerScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    cabecera.classList.toggle("con-fondo", y > 20);
    arriba.classList.toggle("visible", y > 600);
    barra.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  }
  window.addEventListener("scroll", alHacerScroll, { passive: true });
  alHacerScroll();
 
  // ---------- Enlace activo según la sección visible ----------
  const enlaces = $$(".nav a");
  const secciones = $$("main section[id]");
  const observadorNav = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        enlaces.forEach((a) =>
          a.classList.toggle("activo", a.getAttribute("href") === "#" + entrada.target.id)
        );
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  secciones.forEach((s) => observadorNav.observe(s));
 
  // ---------- Aparición de elementos al hacer scroll ----------
  const revelables = $$(".revelar");
  if (sinMovimiento || !("IntersectionObserver" in window)) {
    revelables.forEach((el) => el.classList.add("visible"));
  } else {
    const observador = new IntersectionObserver(
      (entradas, obs) => {
        entradas.forEach((entrada) => {
          if (!entrada.isIntersecting) return;
          const hermanos = $$(".revelar", entrada.target.parentElement);
          const retraso = Math.max(0, hermanos.indexOf(entrada.target)) * 80;
          entrada.target.style.transitionDelay = Math.min(retraso, 400) + "ms";
          entrada.target.classList.add("visible");
          obs.unobserve(entrada.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revelables.forEach((el) => observador.observe(el));
  }
 
  // ---------- Efecto "máquina de escribir" en el rol ----------
  const roles = [
    "SRE · DevOps & Observability",
    "Grafana · Elastic · OpenTelemetry",
    "Gestión de cambios & Kubernetes",
    "Desarrollador FullStack",
  ];
  const rolTexto = $("#rolTexto");
  if (rolTexto && !sinMovimiento) {
    let i = 0, j = roles[0].length, borrando = true;
    const tick = () => {
      const actual = roles[i];
      rolTexto.textContent = actual.slice(0, j);
      if (borrando) {
        j--;
        if (j < 0) { borrando = false; i = (i + 1) % roles.length; j = 0; }
        setTimeout(tick, 35);
      } else {
        j++;
        if (j > roles[i].length) { borrando = true; j = roles[i].length; setTimeout(tick, 2200); return; }
        setTimeout(tick, 70);
      }
    };
    setTimeout(tick, 2200);
  }
 
  // ---------- Contadores animados ----------
  const contadores = $$("[data-contador]");
  const animarContador = (el) => {
    const fin = parseInt(el.dataset.contador, 10);
    const sufijo = el.dataset.sufijo || "";
    if (sinMovimiento) { el.textContent = fin + sufijo; return; }
    const inicio = performance.now();
    const dur = 1400;
    const paso = (t) => {
      const p = Math.min((t - inicio) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(fin * eased) + (p === 1 ? sufijo : "");
      if (p < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  };
  const obsContadores = new IntersectionObserver((entradas, obs) => {
    entradas.forEach((e) => {
      if (e.isIntersecting) { animarContador(e.target); obs.unobserve(e.target); }
    });
  }, { threshold: 0.6 });
  contadores.forEach((c) => obsContadores.observe(c));
 
  // ---------- Brillo que sigue al ratón en las tarjetas de skills ----------
  $$(".skill-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - r.left + "px");
      card.style.setProperty("--my", e.clientY - r.top + "px");
    });
  });
 
  // ---------- Pestañas Experiencia / Formación ----------
  const pestanas = $$(".pestana");
  pestanas.forEach((btn) => {
    btn.addEventListener("click", () => {
      pestanas.forEach((b) => {
        const activa = b === btn;
        b.classList.toggle("activa", activa);
        b.setAttribute("aria-selected", String(activa));
        const panel = document.getElementById(b.dataset.panel);
        panel.hidden = !activa;
        panel.classList.toggle("activo", activa);
        if (activa) $$(".revelar", panel).forEach((el) => el.classList.add("visible"));
      });
    });
  });
 
  // ---------- Formulario de contacto (abre el correo con el mensaje redactado) ----------
  const EMAIL_DESTINO = "garcia.simo86@gmail.com";
  const form = $("#formContacto");
  const estado = $("#formEstado");
 
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const campos = ["nombre", "email", "asunto", "mensaje"].map((id) => form.elements[id]);
    let ok = true;
    campos.forEach((c) => {
      const valido = c.value.trim() !== "" && (c.type !== "email" || /\S+@\S+\.\S+/.test(c.value));
      c.parentElement.classList.toggle("error", !valido);
      if (!valido) ok = false;
    });
 
    if (!ok) {
      estado.textContent = "Revisa los campos marcados, por favor.";
      estado.classList.add("error");
      return;
    }
 
    const [nombre, email, asunto, mensaje] = campos.map((c) => c.value.trim());
    const cuerpo = `${mensaje}\n\n— ${nombre} (${email})`;
    window.location.href =
      `mailto:${EMAIL_DESTINO}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
 
    estado.classList.remove("error");
    estado.textContent = "¡Gracias! Se ha abierto tu cliente de correo con el mensaje listo para enviar.";
    form.reset();
  });
 
  // ---------- Año del footer ----------
  const anio = $("#anio");
  if (anio) anio.textContent = new Date().getFullYear();
})();
 