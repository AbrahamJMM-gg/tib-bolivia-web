/* ═══════════════════════════════════════
   TIB BOLIVIA 2026  |  script.js
═══════════════════════════════════════ */


/* ── FAMTRIP MODAL ────────────────────── */
/* Modal de anuncio que aparece al cargar la página.
   También se puede abrir desde el botón "Famtrip" del footer.
   Cierre: botón X, click en backdrop, tecla ESC.

   Para cambiar el comportamiento de apertura inicial, editar la
   constante FAMTRIP_AUTO_OPEN o reemplazar por lógica de sessionStorage. */
(function initFamtripModal() {
  const modal = document.getElementById('famtripModal');
  if (!modal) return;

  const FAMTRIP_AUTO_OPEN = true;       // ← cambiar a false para no abrir automático
  const FAMTRIP_AUTO_DELAY = 600;        // ms antes de abrir (deja respirar al hero)

  // Estado global del Famtrip accesible por otros módulos (ej. animación del Hero)
  window.FAMTRIP_AUTO_OPEN = FAMTRIP_AUTO_OPEN;
  window.isFamtripOpen = false;
  window.hasFamtripClosed = false;

  function openModal() {
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    window.isFamtripOpen = true;
    document.dispatchEvent(new CustomEvent('famtripOpened'));
  }

  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    window.isFamtripOpen = false;
    window.hasFamtripClosed = true;
    document.dispatchEvent(new CustomEvent('famtripClosed'));
  }

  // Cualquier elemento con data-famtrip-close cierra el modal
  modal.querySelectorAll('[data-famtrip-close]').forEach(el => {
    el.addEventListener('click', closeModal);
  });

  // Cualquier elemento con data-famtrip-open (ej. botón del footer) abre el modal
  document.querySelectorAll('[data-famtrip-open]').forEach(el => {
    el.addEventListener('click', openModal);
  });

  // ESC para cerrar
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });

  // Revelar imágenes solo cuando el src real esté cargado (ocultar placeholder)
  modal.querySelectorAll('.famtrip-img img').forEach(img => {
    const wrap = img.parentElement;
    if (!wrap) return;
    if (img.getAttribute('src') && img.complete && img.naturalWidth > 0) {
      wrap.classList.add('has-image');
    }
    img.addEventListener('load', () => {
      if (img.naturalWidth > 0) wrap.classList.add('has-image');
    });
    img.addEventListener('error', () => wrap.classList.remove('has-image'));
  });

  if (FAMTRIP_AUTO_OPEN) {
    window.addEventListener('load', () => {
      setTimeout(openModal, FAMTRIP_AUTO_DELAY);
    });
  }

  // Exponer para uso externo
  window.openFamtripModal = openModal;
  window.closeFamtripModal = closeModal;
})();



/* ── THEME TOGGLE ─────────────────────── */
/* El tema se aplica antes en el <head> para evitar flash. Aquí solo manejamos el toggle. */
(function initTheme() {
  const root = document.documentElement;
  const stored = (() => { try { return localStorage.getItem('tib-theme'); } catch (e) { return null; } })();
  const initial = stored === 'light' || stored === 'dark' ? stored : 'light';
  root.setAttribute('data-theme', initial);

  function setTheme(t) {
    root.setAttribute('data-theme', t);
    try { localStorage.setItem('tib-theme', t); } catch (e) {}
  }

  function toggle() {
    const current = root.getAttribute('data-theme') || 'dark';
    setTheme(current === 'dark' ? 'light' : 'dark');
  }

  const desktopBtn = document.getElementById('themeToggle');
  const mobileBtn  = document.getElementById('mobileThemeToggle');
  if (desktopBtn) desktopBtn.addEventListener('click', toggle);
  if (mobileBtn)  mobileBtn.addEventListener('click', toggle);
})();


/* ── NAVBAR SCROLL & VISIBILIDAD DEL LOGO ───
   El logo permanece oculto en la parte superior (inicio) para una cabecera
   más limpia. Solo aparece al scrollear hacia abajo (> 40px).
   Al scrollear hacia arriba o hacer clic en el logo (o en "Inicio"),
   el logo se desvanece sutilmente de forma inmediata mientras se desplaza al inicio. */
const navbar = document.getElementById('navbar');
let isScrollingToTop = false;

window.addEventListener('scroll', () => {
  if (isScrollingToTop) {
    if (window.scrollY <= 15) {
      isScrollingToTop = false;
      navbar.classList.remove('scrolled');
    }
    return;
  }
  navbar.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

// Manejador específico para enlaces a #inicio (logo y enlace de menú)
document.querySelectorAll('a[href="#inicio"]').forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    isScrollingToTop = true;
    navbar.classList.remove('scrolled'); // Desvanece el logo sutilmente de inmediato
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
    setTimeout(() => { isScrollingToTop = false; }, 1000);
  });
});


/* ── HAMBURGER MENU ───────────────────── */
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  mobileMenu.classList.toggle('open');
});

mobileMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
    const homeMenu = document.getElementById('mobileHomeMenu');
    const homeToggle = document.getElementById('mobileHomeToggle');
    if (homeMenu) homeMenu.classList.remove('open');
    if (homeToggle) homeToggle.setAttribute('aria-expanded', 'false');
  });
});


/* ── COUNTDOWN ────────────────────────── */
const EVENT_DATE = new Date('2026-10-22T09:00:00-04:00');

function padZ(n, digits = 2) {
  return String(n).padStart(digits, '0');
}

function updateCountdown() {
  const diff = EVENT_DATE - new Date();
  if (diff <= 0) {
    document.getElementById('cd-days').textContent  = '000';
    document.getElementById('cd-hours').textContent = '00';
    document.getElementById('cd-min').textContent   = '00';
    document.getElementById('cd-sec').textContent   = '00';
    return;
  }
  document.getElementById('cd-days').textContent  = padZ(Math.floor(diff / 86400000), 3);
  document.getElementById('cd-hours').textContent = padZ(Math.floor((diff % 86400000) / 3600000));
  document.getElementById('cd-min').textContent   = padZ(Math.floor((diff % 3600000)  / 60000));
  document.getElementById('cd-sec').textContent   = padZ(Math.floor((diff % 60000)    / 1000));
}
updateCountdown();
setInterval(updateCountdown, 1000);


/* ── SCROLL REVEAL ────────────────────── */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        setTimeout(() => el.classList.add('visible'), el.dataset.delay || 0);
        revealObserver.unobserve(el);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

document.querySelectorAll(
  '.benefit-card, .org-card, .part-item, .media-card, .stat-card, .alianza-card, .mh-item'
).forEach((el, i) => {
  el.dataset.delay = (i % 6) * 80;
});


/* ── LOGO PLACEHOLDERS  (sponsors / organizers / alianzas) ──────
   Cada slot tiene <img src="..."> + fallback de texto/iniciales.
   Si el src está vacío (placeholder), se oculta la imagen y se
   muestra el fallback. Cuando se agrega una URL real al src, este
   script marca el contenedor con .has-logo para revelar el <img>
   y ocultar el fallback. */
function refreshLogoPlaceholders() {
  const slots = [
    { sel: '.sponsor-pill img', parentClass: 'has-logo' },
    { sel: '.org-card img[data-logo]', parentSel: '.org-card', parentClass: 'has-logo' },
    { sel: '.alianza-card img[data-logo]', parentSel: '.alianza-card', parentClass: 'has-logo' }
  ];

  slots.forEach(({ sel, parentSel, parentClass }) => {
    document.querySelectorAll(sel).forEach(img => {
      const parent = parentSel ? img.closest(parentSel) : img.parentElement;
      if (!parent) return;

      const hasSrc = !!img.getAttribute('src');
      parent.classList.toggle(parentClass, hasSrc);

      // Si el img falla al cargar, volver al fallback
      img.addEventListener('error', () => {
        parent.classList.remove(parentClass);
      }, { once: true });
    });
  });
}
refreshLogoPlaceholders();
// Exponer para que el cliente pueda refrescar tras inyectar logos dinámicamente
window.refreshLogoPlaceholders = refreshLogoPlaceholders;


/* ── MEMORY 3D CAROUSEL ───────────────── */
(function initMemory3DCarousel() {
  const carousel = document.querySelector('.memory-3d-carousel');
  if (!carousel) return;

  const ring = carousel.querySelector('.memory-3d-carousel__ring');
  if (!ring) return;

  const faces = Array.from(ring.querySelectorAll('.memory-3d-carousel__face'));
  if (faces.length === 0) return;

  function arrangeFaces() {
    const faceWidth = faces[0].offsetWidth;
    const radius = faces.length < 3
      ? faceWidth * 0.65
      : faceWidth / (2 * Math.tan(Math.PI / faces.length));

    faces.forEach((face, index) => {
      face.style.setProperty('--face-angle', `${index * 360 / faces.length}deg`);
      face.style.setProperty('--face-radius', `${radius}px`);
    });
  }

  arrangeFaces();
  window.addEventListener('resize', arrangeFaces, { passive: true });
})();
/* ── SPONSORS MARQUEE ──────────────────
   Duplica automáticamente el grupo de logos para que el carrusel pueda
   reiniciar en continuidad, sin el salto visible del final al principio. */
(function initSponsorsMarquee() {
  const scroll = document.getElementById('sponsorsScroll');
  if (!scroll || !scroll.children.length) return;

  const firstGroup = document.createElement('div');
  firstGroup.className = 'sponsors-group';

  Array.from(scroll.children).forEach(item => firstGroup.appendChild(item));
  const secondGroup = firstGroup.cloneNode(true);
  secondGroup.setAttribute('aria-hidden', 'true');

  scroll.append(firstGroup, secondGroup);

  const track = scroll.parentElement;
  const previousButton = track?.querySelector('.sponsors-arrow-left');
  const nextButton = track?.querySelector('.sponsors-arrow-right');
  if (!track || !previousButton || !nextButton) return;

  let offset = 0;
  let manualMode = false;
  let resetAfterTransition = false;

  function setOffset(value, animate = true) {
    scroll.style.transition = animate ? 'transform .45s ease' : 'none';
    offset = value;
    scroll.style.setProperty('--sponsors-offset', `${offset}px`);
  }

  function enterManualMode() {
    if (manualMode) return;

    const transform = getComputedStyle(scroll).transform;
    const currentX = transform !== 'none' ? new DOMMatrix(transform).m41 : 0;
    const groupWidth = firstGroup.getBoundingClientRect().width;
    offset = groupWidth ? ((-currentX % groupWidth) + groupWidth) % groupWidth : 0;
    manualMode = true;
    scroll.classList.add('manual');
    setOffset(offset, false);
  }

  function move(direction) {
    enterManualMode();
    const groupWidth = firstGroup.getBoundingClientRect().width;
    const step = track.clientWidth * 0.8;

    if (direction > 0 && offset + step >= groupWidth) {
      resetAfterTransition = true;
      setOffset(groupWidth);
      return;
    }

    if (direction < 0 && offset - step < 0) {
      setOffset(offset + groupWidth, false);
      setOffset(offset + groupWidth - step);
      return;
    }

    setOffset(offset + direction * step);
  }

  scroll.addEventListener('transitionend', event => {
    if (event.propertyName !== 'transform' || !resetAfterTransition) return;
    resetAfterTransition = false;
    setOffset(0, false);
  });

  previousButton.addEventListener('click', () => move(-1));
  nextButton.addEventListener('click', () => move(1));
})();
/* tarjetas del equipo */

(function initTeamCards() {
  const cards = document.querySelectorAll('.organigrama-seccion .tarjeta');

  cards.forEach((card) => {
    const front = card.querySelector('.tarjeta-frente');
    const back = card.querySelector('.tarjeta-reverso');
    const name = front.querySelector('.tarjeta-nombre').textContent.trim();

    function setFlipped(flipped) {
      card.classList.toggle('is-flipped', flipped);
      card.setAttribute('aria-expanded', String(flipped));
      front.setAttribute('aria-hidden', String(flipped));
      back.setAttribute('aria-hidden', String(!flipped));
      card.setAttribute(
        'aria-label',
        `${flipped ? 'Mostrar frente de' : 'Mostrar más información de'} ${name}`
      );
    }

    setFlipped(false);

    card.addEventListener('click', () => {
      const shouldFlip = card.getAttribute('aria-expanded') !== 'true';
      cards.forEach((otherCard) => {
        if (otherCard === card || otherCard.getAttribute('aria-expanded') !== 'true') return;

        const otherFront = otherCard.querySelector('.tarjeta-frente');
        const otherBack = otherCard.querySelector('.tarjeta-reverso');
        const otherName = otherFront.querySelector('.tarjeta-nombre').textContent.trim();
        otherCard.classList.remove('is-flipped');
        otherCard.setAttribute('aria-expanded', 'false');
        otherFront.setAttribute('aria-hidden', 'false');
        otherBack.setAttribute('aria-hidden', 'true');
        otherCard.setAttribute('aria-label', `Mostrar más información de ${otherName}`);
      });
      setFlipped(shouldFlip);
    });

    card.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && card.getAttribute('aria-expanded') === 'true') {
        setFlipped(false);
      }
    });
  });
})();


/* ── PHONE CODE "OTRO" ────────────────── */
/* Cuando se selecciona "Otro" en el código de país, aparece un input manual */
document.querySelectorAll('.phone-wrap').forEach(wrap => {
  const select = wrap.querySelector('.phone-code');
  const manual = wrap.querySelector('.phone-code-manual');
  if (!select || !manual) return;

  select.addEventListener('change', () => {
    if (select.value === 'other') {
      wrap.classList.add('manual-on');
      manual.focus();
    } else {
      wrap.classList.remove('manual-on');
      manual.value = '';
    }
  });
});


/* ── VISITOR TABS ─────────────────────── */
document.querySelectorAll('.vtab').forEach(tab => {
  tab.addEventListener('click', () => {
    const target = tab.dataset.tab;
    document.querySelectorAll('.vtab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.vtab-content').forEach(c => c.classList.remove('active'));
    tab.classList.add('active');
    const content = document.getElementById('tab-' + target);
    if (content) content.classList.add('active');
  });
});


/* ── CONTACTO: SELECTOR DE FORMULARIO ─── */
/* El menú de pestañas muestra un solo formulario a la vez. Cada botón
   .ctab tiene data-cform que corresponde al id del panel (#cform-<valor>). */
document.querySelectorAll('.ctab').forEach(tab => {
  tab.addEventListener('click', () => {
    const target = tab.dataset.cform;
    document.querySelectorAll('.ctab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.cform-panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    const panel = document.getElementById('cform-' + target);
    if (panel) panel.classList.add('active');
  });
});


/* ── CONTACTO: enrutar cualquier botón con data-cform ───
   Cualquier elemento con data-cform="prensa|inscripcion|general" (botones
   "Información y Participa", "Contáctanos", el menú "Infórmate", etc.)
   activa automáticamente la pestaña correspondiente dentro de #contacto
   antes de que el scroll suave lo lleve a la sección. Así, sin importar
   desde qué parte de la web se llegue, el usuario ya ve el formulario
   correcto abierto. */
function activateContactTab(cformTarget) {
  if (!cformTarget) return;
  const tabBtn = document.querySelector(`.ctab[data-cform="${cformTarget}"]`);
  if (tabBtn) tabBtn.click();
}

document.querySelectorAll('[data-cform]').forEach(el => {
  el.addEventListener('click', () => activateContactTab(el.dataset.cform));
});


/* ── MENÚ "INFÓRMATE" (desktop + mobile) ─
   En desktop se activa al pasar el ratón (hover / mouseenter) con retardo
   suave al salir para evitar cierres accidentales. En mobile se mantiene
   el comportamiento por clic. */
function initInformateToggle(wrapId, btnId) {
  const wrap = document.getElementById(wrapId);
  const btn = document.getElementById(btnId);
  if (!wrap || !btn) return;

  let closeTimer = null;

  function open() {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
    wrap.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
  }

  function close() {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
    wrap.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
  }

  function scheduleClose(delay = 180) {
    if (closeTimer) clearTimeout(closeTimer);
    closeTimer = setTimeout(close, delay);
  }

  // Comportamiento según el tipo de menú (desktop por hover, mobile por clic)
  if (wrapId === 'navInformate') {
    wrap.addEventListener('mouseenter', open);
    wrap.addEventListener('mouseleave', () => scheduleClose(180));

    // Permitir también clic para alternar o acceder rápidamente
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (wrap.classList.contains('open')) {
        close();
      } else {
        open();
      }
    });
  } else {
    // Menú móvil (acordeón táctil por clic)
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = wrap.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(isOpen));
    });
  }

  document.addEventListener('click', (e) => {
    if (wrap.classList.contains('open') && !wrap.contains(e.target)) close();
  });

  wrap.querySelectorAll('.informate-q').forEach(link => {
    link.addEventListener('click', () => {
      close();
      if (typeof hamburger !== 'undefined' && hamburger.classList.contains('open')) {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
      }
    });
  });
}
initInformateToggle('navInformate', 'informateBtn');
initInformateToggle('mobileInformate', 'mobileInformateToggle');

/* ── MENÚ "INICIO" CON NAVEGACIÓN POR SECCIONES ── */
function initHomeMenu(wrapId, buttonId, isMobile = false) {
  const wrap = document.getElementById(wrapId);
  const button = document.getElementById(buttonId);
  if (!wrap || !button) return;

  let closeTimer = null;

  function setOpen(isOpen) {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
    wrap.classList.toggle('open', isOpen);
    button.setAttribute('aria-expanded', String(isOpen));
  }

  if (!isMobile) {
    wrap.addEventListener('mouseenter', () => setOpen(true));
    wrap.addEventListener('mouseleave', () => {
      closeTimer = setTimeout(() => setOpen(false), 180);
    });
  }

  button.addEventListener('click', (event) => {
    event.stopPropagation();
    setOpen(!wrap.classList.contains('open'));
  });

  document.addEventListener('click', (event) => {
    if (wrap.classList.contains('open') && !wrap.contains(event.target)) setOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && wrap.classList.contains('open')) {
      setOpen(false);
      button.focus();
    }
  });

  wrap.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      setOpen(false);
      if (isMobile && hamburger.classList.contains('open')) {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
      }
    });
  });
}
initHomeMenu('navHomeMenu', 'navHomeBtn');
initHomeMenu('mobileHomeMenu', 'mobileHomeToggle', true);


/* ═══════════════════════════════════════════════════════════════
   SELECTOR DE IDIOMA & INTEGRACIÓN CON GOOGLE TRANSLATE
   ═══════════════════════════════════════════════════════════════
   · Idiomas soportados: Español (original), Inglés, Francés, Indio (Hindi),
     Japonés, Chino y Alemán.
   · Sincroniza interfaz de escritorio (dropdown con hover/clic) y móvil (chips táctiles).
   · Persiste selección mediante cookie 'googtrans' y localStorage.
   · Dispara la traducción en tiempo real a través del widget oficial de Google Translate.
   ═══════════════════════════════════════════════════════════════ */
(function initLanguageSelector() {
  const navLang = document.getElementById('navLang');
  const langBtn = document.getElementById('langBtn');
  const langCurrent = document.getElementById('langCurrent');
  const desktopOpts = document.querySelectorAll('.lang-opt');
  const mobileChips = document.querySelectorAll('.mobile-lang-chip');

  const LANG_MAP = {
    'es': 'ES',
    'en': 'EN',
    'fr': 'FR',
    'hi': 'HI',
    'ja': 'JA',
    'zh-CN': 'ZH',
    'de': 'DE'
  };

  // 1. Obtener idioma guardado actualmente
  function getActiveLang() {
    try {
      const match = document.cookie.match(/(?:^|;\s*)googtrans=\/es\/([^;]+)/);
      if (match && match[1] && LANG_MAP[match[1]]) {
        return match[1];
      }
      const stored = localStorage.getItem('tib-lang');
      if (stored && LANG_MAP[stored]) {
        return stored;
      }
    } catch (e) {}
    return 'es';
  }

  // 2. Actualizar estado visual de los botones y opciones
  function updateLangUI(langCode) {
    const code = LANG_MAP[langCode] ? langCode : 'es';

    if (langCurrent) {
      langCurrent.textContent = LANG_MAP[code];
    }

    desktopOpts.forEach(opt => {
      const isMatch = opt.dataset.lang === code;
      opt.classList.toggle('active', isMatch);
      opt.setAttribute('aria-selected', String(isMatch));
    });

    mobileChips.forEach(chip => {
      const isMatch = chip.dataset.lang === code;
      chip.classList.toggle('active', isMatch);
    });
  }

  // 3. Cambiar idioma y disparar Google Translate
  function changeLanguage(langCode) {
    const code = LANG_MAP[langCode] ? langCode : 'es';

    try {
      localStorage.setItem('tib-lang', code);
    } catch (e) {}

    const domain = window.location.hostname;

    if (code === 'es') {
      // Para volver al idioma original español, limpiamos la cookie de traducción y recargamos
      document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
      if (domain) {
        document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${domain};`;
        document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.${domain};`;
      }
      updateLangUI('es');
      closeDropdown();
      window.location.reload();
      return;
    }

    // Configurar cookie requerida por Google Translate: /es/<código>
    const cookieVal = `/es/${code}`;
    document.cookie = `googtrans=${cookieVal}; path=/;`;
    if (domain) {
      document.cookie = `googtrans=${cookieVal}; path=/; domain=${domain};`;
      document.cookie = `googtrans=${cookieVal}; path=/; domain=.${domain};`;
    }

    updateLangUI(code);
    closeDropdown();

    // Disparar en el select del widget de Google Translate si ya fue inyectado
    const combo = document.querySelector('#google_translate_element select.goog-te-combo');
    if (combo) {
      combo.value = code;
      combo.dispatchEvent(new Event('change'));
    } else {
      // Si el widget aún no está en el DOM, la cookie ya guardada lo aplicará al cargar
      window.location.reload();
    }
  }

  // 4. Control de apertura/cierre del dropdown desktop
  let closeTimer = null;

  function openDropdown() {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
    if (navLang) navLang.classList.add('open');
    if (langBtn) langBtn.setAttribute('aria-expanded', 'true');
  }

  function closeDropdown() {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
    if (navLang) navLang.classList.remove('open');
    if (langBtn) langBtn.setAttribute('aria-expanded', 'false');
  }

  if (navLang && langBtn) {
    // Activación por hover en desktop con retardo suave
    navLang.addEventListener('mouseenter', openDropdown);
    navLang.addEventListener('mouseleave', () => {
      closeTimer = setTimeout(closeDropdown, 180);
    });

    // Clic en el botón toggle
    langBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (navLang.classList.contains('open')) {
        closeDropdown();
      } else {
        openDropdown();
      }
    });

    // Cerrar al hacer clic fuera
    document.addEventListener('click', (e) => {
      if (navLang.classList.contains('open') && !navLang.contains(e.target)) {
        closeDropdown();
      }
    });

    // Cerrar con tecla Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLang.classList.contains('open')) {
        closeDropdown();
        langBtn.focus();
      }
    });
  }

  // 5. Asignar eventos de clic en opciones de escritorio
  desktopOpts.forEach(opt => {
    opt.addEventListener('click', () => {
      const lang = opt.dataset.lang;
      if (lang) changeLanguage(lang);
    });
  });

  // 6. Asignar eventos de clic en chips de móvil
  mobileChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const lang = chip.dataset.lang;
      if (lang) {
        changeLanguage(lang);

        // Si el menú móvil está abierto, cerrarlo tras seleccionar
        const hamburger = document.getElementById('hamburger');
        const mobileMenu = document.getElementById('mobileMenu');
        if (hamburger && mobileMenu && mobileMenu.classList.contains('open')) {
          hamburger.classList.remove('open');
          mobileMenu.classList.remove('open');
          document.body.style.overflow = '';
        }
      }
    });
  });

  // 7. Sincronizar estado inicial
  const initial = getActiveLang();
  updateLangUI(initial);

  // 8. Reintento de sincronización cuando el script de Google Translate termine de cargar
  let attempts = 0;
  const checkGoogleInterval = setInterval(() => {
    attempts++;
    const combo = document.querySelector('#google_translate_element select.goog-te-combo');
    if (combo) {
      clearInterval(checkGoogleInterval);
      const current = getActiveLang();
      if (current !== 'es' && combo.value !== current) {
        combo.value = current;
        combo.dispatchEvent(new Event('change'));
      }
    } else if (attempts > 25) {
      clearInterval(checkGoogleInterval);
    }
  }, 400);

  // Exponer API global por si se necesita invocar desde otro módulo
  window.setTibLanguage = changeLanguage;
})();


/* ── STANDS PLANIMETRÍA ───────────────── */
const PLANI_CONFIGS = {
      /*En esta parde de reserved marcar los stands que ya están reservados 
          Ej: casa: { label: 'Casa Goitia', total: 43, reserved: ['CASA-01'] 
          Ej: patio: { label: 'Patio/Plaza', total: 25, reserved: ['PATIO-01']
          Ej: torres: { label: 'Salon Torres Mall', total: 31, reserved: ['TORRES-01'] */
  casa: { label: 'Casa Goitia', total: 43, reserved: ['',''] },
  patio: { label: 'Patio/Plaza', total: 25, reserved: ['',''] },
  torres: { label: 'Salon Torres Mall', total: 31, reserved: ['',''] }
};

let currentStand = null;

function selectStand(blockId, standId) {
  if (currentStand) {
    const previous = document.querySelector(
      `.plani-cell[data-stand="${currentStand.standId}"][data-block="${currentStand.blockId}"]`
    );
    if (previous) previous.classList.remove('selected');
  }

  currentStand = { blockId, standId };
  const cell = document.querySelector(
    `.plani-cell[data-stand="${standId}"][data-block="${blockId}"]`
  );
  if (cell) cell.classList.add('selected');

  const block = PLANI_CONFIGS[blockId];
  const display = document.getElementById('selectedStandValue');
  if (display) display.textContent = `${block.label} · Stand ${standId}`;

  const input = document.getElementById('standInput');
  if (input) input.value = `${block.label} · ${standId}`;
}

function buildStandsGrid(grid, blockId, config) {
  const columns = 8;
  const reserved = new Set(config.reserved);
  const rows = Math.ceil(config.total / columns);

  for (let row = 0; row < rows; row++) {
    const rowEl = document.createElement('div');
    rowEl.className = 'plani-row';

    const label = document.createElement('div');
    label.className = 'plani-row-label';
    label.textContent = row + 1;
    rowEl.appendChild(label);

    for (let column = 1; column <= columns; column++) {
      const number = row * columns + column;
      if (number > config.total) break;

      const standId = `${blockId.toUpperCase()}-${String(number).padStart(2, '0')}`;
      const cell = document.createElement('div');
      cell.className = 'plani-cell ' + (reserved.has(standId) ? 'reserved' : 'available');
      cell.dataset.block = blockId;
      cell.dataset.stand = standId;
      cell.textContent = String(number).padStart(2, '0');

      if (!reserved.has(standId)) {
        cell.addEventListener('click', () => selectStand(blockId, standId));
      }
      rowEl.appendChild(cell);
    }
    grid.appendChild(rowEl);
  }
}

document.querySelectorAll('.plani-grid[data-plani]').forEach(grid => {
  const blockId = grid.dataset.plani;
  const config = PLANI_CONFIGS[blockId];
  if (config) buildStandsGrid(grid, blockId, config);
});


/* ── FORM SUBMISSIONS → WHATSAPP ───────
   No hay backend ni base de datos: cada formulario arma un mensaje de
   WhatsApp con los datos ingresados y redirige al usuario a
   api.whatsapp.com con el texto ya escrito.
   Para cambiar el número que recibe los mensajes, editar WHATSAPP_NUMBER. */
const WHATSAPP_NUMBER = '59163162160';

const FORM_CONFIGS = {
  standsForm: {
    title: 'Solicitud de Stand — TIB Bolivia 2026',
    fields: [
      { name: 'nombre', label: 'Nombre' },
      { name: 'apellido', label: 'Apellido' },
      { name: 'email', label: 'Email' },
      { name: 'phone', label: 'Teléfono' },
      { name: 'empresa', label: 'Empresa' },
      { name: 'tipoStand', label: 'Tipo de stand' },
      { name: 'stand', label: 'Stand seleccionado' },
      { name: 'comentarios', label: 'Comentarios' }
    ]
  },
  contactForm: {
    title: 'Consulta General — TIB Bolivia 2026',
    fields: [
      { name: 'nombre', label: 'Nombre' },
      { name: 'apellido', label: 'Apellido' },
      { name: 'email', label: 'Email' },
      { name: 'asunto', label: 'Asunto' },
      { name: 'phone', label: 'Teléfono' },
      { name: 'empresa', label: 'Empresa' },
      { name: 'sector', label: 'Sector' },
      { name: 'sponsor', label: 'Interesado en ser Sponsor', type: 'checkbox' },
      { name: 'adquiereStand', label: 'Interesado en adquirir un Stand', type: 'checkbox' },
      { name: 'anadirConsulta', label: 'Desea añadir una consulta adicional', type: 'checkbox' },
      { name: 'mensaje', label: 'Mensaje' }
    ]
  },
  participateForm: {
    title: 'Solicitud de Inscripción (Empresa) — TIB Bolivia 2026',
    fields: [
      { name: 'nombre', label: 'Nombre' },
      { name: 'apellido', label: 'Apellido' },
      { name: 'email', label: 'Email' },
      { name: 'phone', label: 'Teléfono' },
      { name: 'empresa', label: 'Empresa' },
      { name: 'sector', label: 'Sector' },
      { name: 'mensaje', label: 'Mensaje' }
    ]
  },
  prensaForm: {
    title: 'Acreditación de Prensa — TIB Bolivia 2026',
    fields: [
      { name: 'nombre', label: 'Nombre' },
      { name: 'apellido', label: 'Apellido' },
      { name: 'email', label: 'Email' },
      { name: 'phone', label: 'Teléfono' },
      { name: 'medio', label: 'Medio de comunicación' }
    ]
  }
};

// Une código de país + número móvil de un .phone-wrap dentro del formulario
function getPhoneValue(form) {
  const wrap = form.querySelector('.phone-wrap');
  if (!wrap) return '';
  const select = wrap.querySelector('.phone-code');
  const manual = wrap.querySelector('.phone-code-manual');
  const tel = wrap.querySelector('input[type="tel"]');
  const code = select && select.value === 'other'
    ? (manual ? manual.value.trim() : '')
    : (select ? select.value : '');
  const number = tel ? tel.value.trim() : '';
  return [code, number].filter(Boolean).join(' ');
}

function buildWhatsAppMessage(title, form, fields) {
  const lines = [`*${title}*`, ''];
  fields.forEach(({ name, label, type }) => {
    if (name === 'phone') {
      const val = getPhoneValue(form);
      if (val) lines.push(`*${label}:* ${val}`);
      return;
    }
    const el = form.querySelector(`[name="${name}"]`);
    if (!el) return;
    if (type === 'checkbox') {
      if (el.checked) lines.push(`• ${label}`);
      return;
    }
    const val = (el.value || '').trim();
    if (val) lines.push(`*${label}:* ${val}`);
  });
  return lines.join('\n');
}

function handleForm(formId) {
  const form = document.getElementById(formId);
  const config = FORM_CONFIGS[formId];
  if (!form || !config) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const message = buildWhatsAppMessage(config.title, form, config.fields);
    const waLink = `https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(message)}`;

    const btn = form.querySelector('.btn-submit');
    const original = btn ? btn.textContent : '';
    if (btn) {
      btn.textContent = 'Abriendo WhatsApp...';
      btn.disabled = true;
    }

    // Se abre en una pestaña nueva para no sacar al usuario de la página
    window.open(waLink, '_blank', 'noopener');

    if (btn) {
      setTimeout(() => {
        btn.textContent = original;
        btn.disabled = false;
      }, 1500);
    }
  });
}

handleForm('participateForm');
handleForm('prensaForm');
handleForm('contactForm');
handleForm('standsForm');


/* ── SMOOTH ANCHOR SCROLL ─────────────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const href = anchor.getAttribute('href');
    if (href === '#' || href.length < 2) return;
    if (href === '#inicio') return; // Manejado específicamente arriba para desvanecer el logo sutilmente
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();

    // Si el destino está dentro de una subpestaña de Actividades (#etab-feria o #etab-eventos),
    // asegurarse de que esa subpestaña esté activa antes de calcular la posición de scroll
    const parentPanel = target.closest('.etab-panel');
    if (parentPanel && window.activateEventsTab) {
      const panelId = parentPanel.id.replace('etab-', '');
      window.activateEventsTab(panelId);
    }

    // Pequeño timeout para permitir que el display:block calcule la altura real si el panel estaba oculto
    setTimeout(() => {
      const offset = parseInt(getComputedStyle(document.documentElement)
        .getPropertyValue('--nav-h')) || 76;
      window.scrollTo({
        top: target.getBoundingClientRect().top + window.scrollY - offset - 10,
        behavior: 'smooth'
      });
    }, 50);
  });
});


/* ── ACTIVE NAV LINK ──────────────────── */
const sections  = document.querySelectorAll('section[id], div[id]');
const navLinks  = document.querySelectorAll('.nav-links a');

const activeObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          link.classList.toggle('is-active', link.getAttribute('href') === '#' + id);
        });
      }
    });
  },
  { threshold: 0.4 }
);
sections.forEach(s => activeObserver.observe(s));


/* ── HERO INITIAL REVEAL ──────────────── */
document.querySelectorAll('.hero .reveal').forEach((el, i) => {
  el.style.transitionDelay = (i * 0.12) + 's';
  requestAnimationFrame(() => el.classList.add('visible'));
});


/* ==========================================================================
   ANIMACIÓN DE PARTÍCULAS 3D WEBGL — LOGO TIB BOLIVIA
   ==========================================================================
   · Utiliza Three.js y las coordenadas precomputadas en logo-particles-data.js.
   · Condición Famtrip: La animación NO se ejecuta mientras el modal Famtrip
     esté visible; solo inicia una vez que Famtrip se haya cerrado.
   · Replay al hacer scroll: Si el usuario scrollea hacia abajo saliendo del hero
     y luego vuelve a subir, la animación se repite automáticamente.
   · Velocidad perceptible: Movimiento fluido, desacelerado y elegante (~3.8s)
     para apreciar con claridad la convergencia 3D de los colores patrios.
   · Al completarse, se desvanece suavemente a la imagen estática nítida y se
     detiene el bucle de renderizado para dejar el consumo de GPU/CPU en 0%.
   ========================================================================== */
(function initHeroParticleLogo() {
  const container = document.getElementById('heroLogoWebGL');
  const finalLogo = document.getElementById('heroLogoFinal');
  const wrap = document.getElementById('heroLogoWrap');

  if (!container || !finalLogo) return;

  // 1. Fallback de seguridad: si Three.js o los datos no están disponibles
  if (typeof THREE === 'undefined' || !window.TIB_LOGO_PARTICLES || !Array.isArray(window.TIB_LOGO_PARTICLES)) {
    finalLogo.classList.add('visible');
    return;
  }

  // 2. Verificar soporte WebGL
  function isWebGLAvailable() {
    try {
      const canvas = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
    } catch (e) {
      return false;
    }
  }

  if (!isWebGLAvailable()) {
    finalLogo.classList.add('visible');
    return;
  }

  const rawParticles = window.TIB_LOGO_PARTICLES;
  const count = rawParticles.length;

  // 3. Crear textura circular suave para las partículas (evita puntos cuadrados)
  function createParticleDotTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.45, 'rgba(255, 255, 255, 0.95)');
    grad.addColorStop(0.8, 'rgba(255, 255, 255, 0.4)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(32, 32, 32, 0, Math.PI * 2);
    ctx.fill();
    return new THREE.CanvasTexture(canvas);
  }

  // Dimensiones iniciales del contenedor
  let width = container.clientWidth || 560;
  let height = container.clientHeight || 360;

  // 4. Configurar Escena, Cámara y Renderer
  const scene = new THREE.Scene();
  const fov = 45;
  const camera = new THREE.PerspectiveCamera(fov, width / height, 1, 2000);

  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  container.appendChild(renderer.domElement);

  // Escala y posicionamiento de la cámara
  const scale = 340; // Factor de escala para las coordenadas normalizadas
  function updateCameraDistance() {
    const aspect = width / height;
    const halfFovRad = (fov / 2) * (Math.PI / 180);
    const requiredH = 330;
    const requiredW = 360;
    const distH = requiredH / (2 * Math.tan(halfFovRad));
    const distW = (requiredW / aspect) / (2 * Math.tan(halfFovRad));
    camera.position.set(0, 0, Math.max(distH, distW, 420));
    camera.lookAt(0, 0, 0);
  }
  updateCameraDistance();

  // 5. Preparar Buffers de Geometría
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const targets = new Float32Array(count * 3);
  const starts = new Float32Array(count * 3);
  const delays = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const p = rawParticles[i];
    const i3 = i * 3;

    // Coordenadas destino exactas
    const tx = p[0] * scale;
    const ty = p[1] * scale;
    const tz = 0;
    targets[i3] = tx;
    targets[i3 + 1] = ty;
    targets[i3 + 2] = tz;

    // Colores originales del logo (rojo, amarillo, verde, etc.)
    colors[i3] = p[2];
    colors[i3 + 1] = p[3];
    colors[i3 + 2] = p[4];
  }

  // Función para dispersar las partículas en 3D
  function scatterParticles(renderNow = true) {
    finalLogo.classList.remove('visible');
    container.style.opacity = '1';

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const tx = targets[i3];
      const ty = targets[i3 + 1];

      // Dispersión espacial 3D amplia y orgánica
      const angle = Math.random() * Math.PI * 2;
      const radius = 180 + Math.random() * 320;
      const sx = tx + Math.cos(angle) * radius + (Math.random() - 0.5) * 160;
      const sy = ty + Math.sin(angle) * radius + (Math.random() - 0.5) * 130;
      const sz = (Math.random() - 0.5) * 650 + (Math.random() > 0.5 ? 140 : -90);

      starts[i3] = sx;
      starts[i3 + 1] = sy;
      starts[i3 + 2] = sz;

      positions[i3] = sx;
      positions[i3 + 1] = sy;
      positions[i3 + 2] = sz;

      // Retardos escalonados para una animación perceptible y rica
      delays[i] = Math.random() * 0.85;
    }

    posAttr.needsUpdate = true;
    if (renderNow) {
      renderer.render(scene, camera);
    }
  }

  const geometry = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(positions, 3);
  geometry.setAttribute('position', posAttr);
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const particleTexture = createParticleDotTexture();
  const isMobile = window.innerWidth < 768;
  const material = new THREE.PointsMaterial({
    size: isMobile ? 4.1 : 5.0,
    map: particleTexture,
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
    blending: THREE.NormalBlending
  });

  const particleSystem = new THREE.Points(geometry, material);
  scene.add(particleSystem);

  // Inicializar posiciones dispersas
  scatterParticles(true);

  // 6. Ciclo de Animación (Velocidad ajustada para ser perceptible y fluida)
  let animId = null;
  let startTime = null;
  const animDuration = 2.2; // 2.2 segundos por partícula (total con retardo ~4.05s)
  let isComplete = false;
  let isVisibleOnScreen = true;
  let hasScrolledAway = (typeof window !== 'undefined' && window.scrollY > 250);

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function tick(timestamp) {
    if (!startTime) startTime = timestamp;
    const elapsed = (timestamp - startTime) / 1000;

    let allDone = true;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const delay = delays[i];
      let p = 0;

      if (elapsed > delay) {
        p = Math.min((elapsed - delay) / animDuration, 1);
      }

      if (p < 1) {
        allDone = false;
      }

      const ease = easeOutCubic(p);
      positions[i3] = starts[i3] + (targets[i3] - starts[i3]) * ease;
      positions[i3 + 1] = starts[i3 + 1] + (targets[i3 + 1] - starts[i3 + 1]) * ease;
      positions[i3 + 2] = starts[i3 + 2] + (targets[i3 + 2] - starts[i3 + 2]) * ease;
    }

    posAttr.needsUpdate = true;
    renderer.render(scene, camera);

    if (allDone || elapsed > (animDuration + 0.9)) {
      // Fijar coordenadas exactas para calce perfecto
      for (let i = 0; i < count * 3; i++) {
        positions[i] = targets[i];
      }
      posAttr.needsUpdate = true;
      renderer.render(scene, camera);

      // Transición fluida a la imagen nítida final
      finalLogo.classList.add('visible');

      // Desvanecer el canvas y congelar el bucle para liberar recursos (0% GPU)
      setTimeout(() => {
        container.style.opacity = '0';
        setTimeout(() => {
          isComplete = true;
          if (animId) {
            cancelAnimationFrame(animId);
            animId = null;
          }
        }, 550);
      }, 400);

      return;
    }

    if (isVisibleOnScreen && !isComplete && !isFamtripVisible()) {
      animId = requestAnimationFrame(tick);
    }
  }

  // 7. Control de Estado Famtrip
  function isFamtripVisible() {
    const modal = document.getElementById('famtripModal');
    if (!modal) return false;
    return window.isFamtripOpen === true || modal.classList.contains('open');
  }

  function shouldWaitForFamtrip() {
    const modal = document.getElementById('famtripModal');
    if (!modal) return false;
    // Si ya se cerró el modal en esta sesión, no esperar
    if (window.hasFamtripClosed) return false;
    // Si el modal está abierto o está configurado para auto-abrirse
    if (isFamtripVisible() || window.FAMTRIP_AUTO_OPEN !== false) {
      return true;
    }
    return false;
  }

  function startAnimation() {
    if (isFamtripVisible()) return;
    if (animId) {
      cancelAnimationFrame(animId);
      animId = null;
    }
    isComplete = false;
    startTime = null;
    animId = requestAnimationFrame(tick);
  }

  function replayAnimation() {
    if (isFamtripVisible()) return;
    scatterParticles(true);
    startAnimation();
  }

  // Iniciar animación respetando condición de Famtrip
  if (!shouldWaitForFamtrip()) {
    startAnimation();
  }

  // Escuchar cuando Famtrip se cierra para iniciar la animación
  document.addEventListener('famtripClosed', () => {
    setTimeout(() => {
      if (isVisibleOnScreen) {
        startAnimation();
      }
    }, 250);
  });

  // Si Famtrip se vuelve a abrir mientras corre la animación, pausar
  document.addEventListener('famtripOpened', () => {
    if (animId) {
      cancelAnimationFrame(animId);
      animId = null;
    }
  });

  // 8. IntersectionObserver: Repetir animación al hacer scroll hacia abajo y volver a subir
  if ('IntersectionObserver' in window && wrap) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        isVisibleOnScreen = entry.isIntersecting;

        if (!isVisibleOnScreen) {
          // El usuario hizo scroll hacia abajo y el hero section salió de vista
          hasScrolledAway = true;
          if (animId) {
            cancelAnimationFrame(animId);
            animId = null;
          }
          // Preparar las partículas dispersas limpiamente fuera de pantalla
          scatterParticles(false);
        } else {
          // El usuario volvió a subir hasta el hero section
          if (hasScrolledAway) {
            hasScrolledAway = false;
            // Repetir la animación del logo
            if (!shouldWaitForFamtrip()) {
              replayAnimation();
            }
          } else if (!isComplete && !animId && !shouldWaitForFamtrip()) {
            animId = requestAnimationFrame(tick);
          }
        }
      });
    }, { threshold: 0.15 });
    observer.observe(wrap);
  }

  // 9. Manejador de redimensionamiento
  let resizeTimeout = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      width = container.clientWidth || 560;
      height = container.clientHeight || 360;
      camera.aspect = width / height;
      updateCameraDistance();
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      if (!isComplete) {
        renderer.render(scene, camera);
      }
    }, 150);
  });

  // 10. Interacción opcional: Al hacer clic en el logo final, se puede reproducir la animación
  finalLogo.addEventListener('click', () => {
    if (shouldWaitForFamtrip()) return;
    replayAnimation();
  });
})();


/* ── LOAD MEDIA PREVIEW IMAGES ────────── */
/* Carga automáticamente la imagen de portada (og:image) de cada link de cobertura mediática.
   Si falla la carga, mantiene el SVG original como respaldo. */
document.querySelectorAll('.mc-icon[data-url]').forEach(iconDiv => {
  const url = iconDiv.getAttribute('data-url');
  if (!url) return;

  fetch(`https://api.microlink.io/?url=${encodeURIComponent(url)}`)
    .then(response => response.json())
    .then(data => {
      // Buscar la imagen en diferentes posibles ubicaciones del JSON de respuesta
      const imageUrl = data.data?.image?.url || 
                       data.data?.image || 
                       data.image?.url ||
                       null;
      
      if (imageUrl) {
        const img = document.createElement('img');
        img.src = imageUrl;
        img.alt = 'Portada del artículo';
        img.style.width = '100%';
        img.style.height = '100%';
        img.style.objectFit = 'cover';
        img.style.display = 'block';
        
        // Si la imagen falla al cargar, mantiene el SVG original
        img.onerror = () => {
          img.remove();
        };
        
        // Limpia el contenido anterior y agrega la imagen
        iconDiv.innerHTML = '';
        iconDiv.appendChild(img);
      }
    })
    .catch(error => {
      // Si la API falla, mantiene el SVG original
      console.log('No se pudo cargar la imagen para:', url);
    });
});


/* ═══════════════════════════════════════════════════════════════
   FASE 1 — SUBPESTAÑAS: EVENTOS TIB / FERIA TIB
   ───────────────────────────────────────────────────────────────
   Controla el sistema de dos subpestañas dentro de #actividades.

   Comportamiento:
   · Al hacer clic en un botón .etab, se activa el panel .etab-panel
     correspondiente y se desactiva el otro.
   · El botón activo recibe la clase .active y aria-selected="true".
   · Los paneles inactivos tienen display:none (definido en CSS).
   · La pestaña activa por defecto al cargar es "EVENTOS TIB".
   · Si se llega a la sección con un hash como #actividades?tab=feria
     se podría extender en el futuro (preparado con data-etab).

   Para agregar más pestañas en el futuro: añadir un botón .etab con
   data-etab="[nombre]" y un panel .etab-panel con id="etab-[nombre]".
═══════════════════════════════════════════════════════════════ */
(function initEventsTabs() {
  /* Seleccionar todos los botones de pestaña dentro de #actividades */
  const tabs   = document.querySelectorAll('#actividades .etab');
  const panels = document.querySelectorAll('#actividades .etab-panel');

  if (!tabs.length || !panels.length) return; // Salir si la sección no existe

  /**
   * Activa la pestaña que coincide con targetId y oculta el resto.
   * @param {string} targetId — valor de data-etab del botón clickeado
   */
  function activateTab(targetId) {
    /* Actualizar botones */
    tabs.forEach(btn => {
      const isActive = btn.dataset.etab === targetId;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });

    /* Actualizar paneles */
    panels.forEach(panel => {
      /* El id del panel sigue el patrón "etab-[nombre]" */
      const isActive = panel.id === 'etab-' + targetId;
      panel.classList.toggle('active', isActive);

      /* Re-disparar las animaciones .reveal dentro del panel
         para que el IntersectionObserver las detecte al hacerse visible */
      if (isActive) {
        panel.querySelectorAll('.reveal:not(.visible)').forEach(el => {
          revealObserver.observe(el);
        });
      }
    });
  }

  /* Listener de clic para cada botón de pestaña */
  tabs.forEach(btn => {
    btn.addEventListener('click', () => activateTab(btn.dataset.etab));
  });

  /* Estado inicial: activar la primera pestaña (EVENTOS TIB) */
  const firstTab = tabs[0];
  if (firstTab) activateTab(firstTab.dataset.etab);

  /* Exponer globalmente para navegación desde anclas internas */
  window.activateEventsTab = activateTab;

  /* CTA de transición al final de cada panel */
  document.querySelectorAll('[data-etab-link]').forEach(button => {
    button.addEventListener('click', () => {
      const targetId = button.dataset.etabLink;
      if (!targetId) return;

      activateTab(targetId);

      const tabsContainer = document.querySelector('#actividades .events-tabs');
      if (tabsContainer) {
        const offset = parseInt(getComputedStyle(document.documentElement)
          .getPropertyValue('--nav-h')) || 76;
        window.scrollTo({
          top: tabsContainer.getBoundingClientRect().top + window.scrollY - offset - 16,
          behavior: 'smooth'
        });
      }
    });
  });
})();
/* ═══ FIN FASE 1 ═════════════════════════════════════════════════ */


/* Ventanas de las actividades previas a la elección de la Embajadora */
(function initEmbajadoraActivityModal() {
  const modal = document.getElementById('activityModal');
  if (!modal) return;

  const titleEl = document.getElementById('activityModalTitle');
  const tagEl = document.getElementById('activityModalTag');
  const dateEl = document.getElementById('activityModalDate');
  const placeEl = document.getElementById('activityModalPlace');
  const textEl = document.getElementById('activityModalText');
  const mediaEl = document.getElementById('activityModalMedia');
  const imageEl = document.getElementById('activityModalImage');

  const activities = {
    'lanzamiento-embajadora': {
      tag: 'Conferencia de prensa',
      title: 'Lanzamiento de la Embajadora del Turismo',
      date: '9 de julio de 2026',
      place: 'Casa de la Cultura, tercer piso',
      text: 'TIB Bolivia presentó oficialmente la iniciativa de la Embajadora del Turismo 2026 y dio a conocer los principales detalles de la elección y las actividades programadas.',
      image: ''
    },
    'navtur-titicaca': {
      tag: 'Experiencia previa',
      title: 'Experiencia de navegación por el lago Titicaca – NAVTUR',
      date: '23 de agosto de 2026',
      place: 'Lago Titicaca',
      text: 'Como parte de las actividades previas a la gala, se realizó una experiencia de navegación por el lago Titicaca a bordo del buque multipropósito de NAVTUR, destacando el valor paisajístico, cultural y turístico de este destino.',
      image: 'contenido/TIB-img-paisajes/Copacabana.webp'
    }
  };

  function openActivity(key) {
    const activity = activities[key];
    if (!activity) return;

    titleEl.textContent = activity.title;
    tagEl.textContent = activity.tag;
    dateEl.textContent = activity.date;
    placeEl.textContent = activity.place;
    textEl.textContent = activity.text;

    if (activity.image) {
      imageEl.src = activity.image;
      imageEl.alt = `Paisaje representativo del Lago Titicaca — ${activity.title}`;
      mediaEl.hidden = false;
    } else {
      imageEl.src = '';
      imageEl.alt = '';
      mediaEl.hidden = true;
    }

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeActivity() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-activity-modal]').forEach(button => {
    button.addEventListener('click', () => openActivity(button.dataset.activityModal));
  });

  modal.querySelectorAll('[data-activity-close]').forEach(element => {
    element.addEventListener('click', closeActivity);
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && modal.classList.contains('open')) closeActivity();
  });
})();


/* Biblioteca de webinars TIB Bolivia */
(function initWebinarLibrary() {
  const modal = document.getElementById('webinarModal');
  if (!modal) return;

  const tagEl = document.getElementById('webinarModalTag');
  const titleEl = document.getElementById('webinarModalTitle');
  const dateEl = document.getElementById('webinarModalDate');
  const presentationsEl = document.getElementById('webinarPresentations');
  const youtubeEl = document.getElementById('webinarYoutubeLink');

  const webinars = {
    1: {
      title: 'Calidad turística y destinos sostenibles',
      date: '23 de abril de 2026',
      url: 'https://youtu.be/08MAPQPHZ2U',
      presentations: [
        { topic: 'Manejo del sistema integral de calidad en empresas de turismo', speaker: 'Ana María Velasco', country: 'Argentina', time: '18:00 (Bolivia) / 19:00 (Argentina)' },
        { topic: 'De la conservación al turismo sostenible: el modelo de destino inteligente en Rurrenabaque, Madidi y Pampas', speaker: 'Verónica Zambrana', country: 'Bolivia', time: '19:00 (Bolivia)' }
      ]
    },
    2: {
      title: 'Marketing turístico y neurociencias',
      date: '14 de mayo de 2026',
      url: 'https://youtu.be/qntfT6vkkzw',
      presentations: [
        { topic: 'Aplicación de buyer personas psicográficos en el diseño de estrategias de marketing turístico', speaker: 'Orlando Poma', country: 'Bolivia', time: '19:00 (Bolivia)' },
        { topic: 'Neurociencias aplicadas al turismo', speaker: 'Verónica Moreno', country: 'México', time: '20:00 (Bolivia) / 18:00 (México)' }
      ],
      moderator: 'Moderadora: Ana María Velasco'
    },
    3: {
      title: 'Evolución hacia destinos turísticos inteligentes',
      date: '28 de mayo de 2026',
      url: 'https://youtu.be/G8Y4AW-AMwc',
      presentations: [
        { topic: 'De destinos tradicionales a destinos inteligentes: la evolución del turismo', speaker: 'Lucy Florian', country: 'Bolivia', time: 'No especificado' },
        { topic: 'Cómo convertirse en un destino turístico inteligente: la experiencia en Hispanoamérica', speaker: 'Alejandro Villarroel', country: 'Bolivia', time: 'No especificado' }
      ]
    },
    4: {
      title: 'Rutas sostenibles e inteligencia artificial aplicada al turismo',
      date: '25 de junio de 2026',
      url: 'https://youtu.be/EyrUfgIVddQ',
      presentations: [
        { topic: 'Rutas sostenibles y estrategia digital en los destinos turísticos (IA)', speaker: 'Marco Mollinedo', country: 'Bolivia', time: '19:30 (Bolivia)' },
        { topic: 'La inteligencia artificial aplicada al turismo: cómo vender más, automatizar procesos y crear destinos inteligentes', speaker: 'Roberto Cabrera', country: 'Ecuador', time: '18:00 (Bolivia)' }
      ],
      moderator: 'Moderadora: Ana María Velasco'
    },
    5: {
      title: 'Turismo como estrategia de desarrollo y rutas invisibles',
      date: '23 de julio de 2026',
      url: 'https://youtu.be/1meGtR1imuM',
      presentations: [
        { topic: 'Turismo como estrategia de desarrollo', speaker: 'Virginio Ávila', country: 'Bolivia', time: '19:00 (Bolivia)' },
        { topic: 'Rutas invisibles: gastronomía, senderismo y ciclismo, modelo peruano', speaker: 'Marleny Zapana', country: 'Perú', time: 'No especificado' },
        { topic: 'Construyendo un destino turístico inteligente desde la identidad territorial: aprendizajes y desafíos del Tamarugal', speaker: 'Álvaro Casas', country: 'Chile', time: 'No especificado' }
      ]
    },
    6: {
      title: 'Turismo con identidad y rutas invisibles',
      date: '20 de agosto de 2026',
      url: 'https://youtu.be/aJZJUdZHSVE',
      presentations: [
        { topic: 'Turismo con identidad: estrategias para transformar un territorio en un destino exitoso', speaker: 'María Eugenia Gonzales', country: 'Bolivia', time: '19:00 (Bolivia)' },
        { topic: 'Rutas Invisibles', speaker: 'Patricio Vega', country: 'Chile', time: '18:00 (Bolivia)' }
      ]
    }
  };

  function openWebinar(number) {
    const webinar = webinars[number];
    if (!webinar) return;

    tagEl.textContent = `WEBINAR ${number}`;
    titleEl.textContent = webinar.title;
    dateEl.textContent = `${webinar.date}${webinar.moderator ? ` · ${webinar.moderator}` : ''}`;
    youtubeEl.href = webinar.url;
    presentationsEl.replaceChildren();

    webinar.presentations.forEach(presentation => {
      const block = document.createElement('article');
      block.className = 'webinar-presentation';

      const topic = document.createElement('h4');
      topic.textContent = presentation.topic;

      const speaker = document.createElement('p');
      speaker.className = 'webinar-speaker';
      speaker.textContent = `${presentation.speaker} · ${presentation.country} · ${presentation.time}`;

      block.append(topic, speaker);
      presentationsEl.appendChild(block);
    });

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeWebinar() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-webinar]').forEach(card => {
    card.addEventListener('click', () => openWebinar(card.dataset.webinar));
  });

  modal.querySelectorAll('[data-webinar-close]').forEach(element => {
    element.addEventListener('click', closeWebinar);
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && modal.classList.contains('open')) closeWebinar();
  });
})();


/* ═══════════════════════════════════════════════════════════════
   FASE 4 — LIGHTBOX / VISOR DE FOTOGRAFÍAS SUPERPUESTO
   ───────────────────────────────────────────────────────────────
   Controla la apertura y navegación del visor de fotos superpuesto.
   Permite al usuario examinar el material fotográfico de cada evento
   directamente en la misma página, sin abrir nuevas pestañas.
═══════════════════════════════════════════════════════════════ */
(function initTibLightbox() {
  const modal       = document.getElementById('tibLightbox');
  if (!modal) return;

  const imgEl       = document.getElementById('lightboxImg');
  const phEl        = document.getElementById('lightboxPlaceholder');
  const titleEl     = document.getElementById('lightboxTitle');
  const captionEl   = document.getElementById('lightboxCaption');
  const eventTitleEl= document.getElementById('lightboxEventTitle');
  const counterEl   = document.getElementById('lightboxCounter');
  const prevBtn     = document.getElementById('lightboxPrev');
  const nextBtn     = document.getElementById('lightboxNext');

  let currentGallery = [];
  let currentIndex   = 0;
  let currentEventName = 'Actividad TIB Bolivia';

  // Configuración de galerías según los eventos del documento
  const GALLERY_CONFIGS = {
    cabina: {
      title: 'Inauguración de la primera cabina de Revista Turística',
      caption: 'Espacio informativo y de difusión del potencial turístico nacional en Torres Mall.',
      count: 4,
      images: [] // Colocar aquí las URLs de fotos cuando estén disponibles
    },
    embajadora: {
      title: 'Elección de la Embajadora del Turismo TIB Bolivia 2026',
      caption: 'Gala final y coronación de Evelyn Aguirre como Embajadora del Turismo 2026.',
      count: 4,
      images: []
    },
    foro: {
      title: 'Primer Foro Internacional de Turismo',
      caption: 'Exposición y análisis: “Bolivia Inteligente y Sostenible” con Felipe Vera Omar Soto.',
      count: 4,
      images: []
    },
    taller: {
      title: 'Taller “Mejores ciudades, mejor Bolivia”',
      caption: 'Espacio de formación y desarrollo urbano sostenible orientado al turismo.',
      count: 3,
      images: []
    },
    lanzamiento: {
      title: 'Lanzamiento Oficial de TIB Bolivia 2026',
      caption: 'Acto solemne y firma del pergamino simbólico de la segunda versión en Torres Mall.',
      count: 3,
      images: []
    },
    'dia-23': {
      title: 'Feria Internacional de Negocios · 23 de Octubre',
      caption: 'Recorrido por los stands, empresas participantes y networking comercial.',
      count: 4,
      images: []
    },
    illari: {
      title: 'Primer Festival Gastronómico Internacional ILLARI',
      caption: 'Degustación culinaria, productores y empresas gastronómicas en Casa Goitia.',
      count: 4,
      images: []
    }
  };

  function updateView() {
    const config = GALLERY_CONFIGS[currentGallery] || {
      title: currentEventName,
      caption: 'Registro fotográfico institucional de TIB Bolivia.',
      count: 4,
      images: []
    };

    const total = config.images && config.images.length > 0 ? config.images.length : config.count;
    counterEl.textContent = `${currentIndex + 1} / ${total}`;
    eventTitleEl.textContent = config.title;

    if (config.images && config.images[currentIndex]) {
      imgEl.src = config.images[currentIndex];
      imgEl.alt = `${config.title} - Imagen ${currentIndex + 1}`;
      imgEl.classList.add('has-img');
      phEl.style.display = 'none';
    } else {
      imgEl.classList.remove('has-img');
      imgEl.src = '';
      phEl.style.display = 'flex';
      titleEl.textContent = `${config.title} · Foto ${currentIndex + 1}`;
      captionEl.textContent = config.caption;
    }
  }

  function openLightbox(galleryKey, initialIndex = 0, eventName = '') {
    currentGallery = galleryKey || 'general';
    currentIndex   = initialIndex;
    currentEventName = eventName || 'TIB Bolivia 2026';
    updateView();

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function prevPhoto() {
    const config = GALLERY_CONFIGS[currentGallery] || { count: 4, images: [] };
    const total = config.images && config.images.length > 0 ? config.images.length : config.count;
    currentIndex = (currentIndex - 1 + total) % total;
    updateView();
  }

  function nextPhoto() {
    const config = GALLERY_CONFIGS[currentGallery] || { count: 4, images: [] };
    const total = config.images && config.images.length > 0 ? config.images.length : config.count;
    currentIndex = (currentIndex + 1) % total;
    updateView();
  }

  // Cierre con click en backdrop o botón cerrar
  modal.querySelectorAll('[data-lightbox-close]').forEach(btn => {
    btn.addEventListener('click', closeLightbox);
  });

  // Flechas de navegación
  if (prevBtn) prevBtn.addEventListener('click', prevPhoto);
  if (nextBtn) nextBtn.addEventListener('click', nextPhoto);

  // Navegación con teclado
  document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') prevPhoto();
    if (e.key === 'ArrowRight') nextPhoto();
  });

  // Delegación de eventos para botones "Ver galería"
  document.querySelectorAll('.btn-event-gallery[data-gallery]').forEach(btn => {
    btn.addEventListener('click', () => {
      const galleryKey = btn.dataset.gallery;
      const card = btn.closest('.event-card, .prior-launch-card, .day-two-wrap, .illari-block, .clausura-block');
      const title = card ? (card.querySelector('.event-title, .prior-launch-title, .day-two-subtitle, .day-three-h')?.textContent || '') : '';
      openLightbox(galleryKey, 0, title);
    });
  });

  // Delegación de eventos para miniaturas individuales
  document.querySelectorAll('.event-thumbs-grid .thumb-placeholder').forEach((thumb) => {
    thumb.addEventListener('click', () => {
      const parentWrap = thumb.closest('.event-card, .prior-launch-card, .day-two-wrap, .illari-block, .clausura-block');
      const galleryBtn = parentWrap ? parentWrap.querySelector('.btn-event-gallery[data-gallery]') : null;
      const galleryKey = galleryBtn ? galleryBtn.dataset.gallery : 'general';
      const siblings = Array.from(thumb.parentElement.children);
      const index = siblings.indexOf(thumb);
      const title = parentWrap ? (parentWrap.querySelector('.event-title, .prior-launch-title, .day-two-subtitle, .day-three-h')?.textContent || '') : '';
      openLightbox(galleryKey, Math.max(0, index), title);
    });
  });

  // Exponer API global por si se requiere invocar programáticamente
  window.openTibLightbox = openLightbox;
  window.closeTibLightbox = closeLightbox;
})();
/* ═══ FIN FASE 4 ═════════════════════════════════════════════════ */
