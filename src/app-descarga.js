// ============================================================
//  app-descarga.js → botón "App Android" de la escena final (al lado de Jugar) y su ventana emergente
//
//  Qué hace el botón según el equipo:
//   - Computador (o cualquier equipo que no sea Android ni iPhone/iPad): abre la ventana con el código QR.
//   - Celular o tablet Android: descarga la APK directo (sin ventana ni QR).
//   - iPhone / iPad: abre la ventana con el aviso "la app es solo para Android" (sin QR).
//  Todo es HTML/CSS encima del 3D: no hace trabajo en cada cuadro de la animación.
// ============================================================
import { CONFIG } from './scenes.js';

const boton = document.getElementById('app-abrir');
const modal = document.getElementById('app-modal');
const ventana = modal && modal.querySelector('.app-ventana');
const play = document.getElementById('play');

// ¿Qué equipo es? (se mira una sola vez al cargar)
const ua = navigator.userAgent;
// el iPad nuevo dice que es "Macintosh", pero tiene pantalla táctil: así lo reconocemos
const esIOS = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
const esAndroid = !esIOS && /Android/i.test(ua);
const modo = esIOS ? 'ios' : esAndroid ? 'android' : 'qr';

let abierto = false;
let qrHecho = false;

if (boton && modal && CONFIG.apkUrl) {
  modal.dataset.modo = modo; // el CSS usa esto para mostrar el QR o el aviso de iPhone
  // el enlace del botón siempre es la APK: en Android el toque la descarga directo
  boton.href = CONFIG.apkUrl;

  // en computador y en iPhone el botón NO descarga: abre la ventana
  boton.addEventListener('click', (e) => {
    if (modo === 'android') return; // Android: se deja que el enlace descargue la APK
    e.preventDefault();
    abrir();
  });

  // cerrar: con la X, con el botón "Cerrar" o con un toque/clic fuera de la ventana (en el fondo oscuro)
  modal.addEventListener('click', (e) => {
    if (e.target === modal || e.target.closest('[data-cerrar]')) cerrar();
  });
  // cerrar con la tecla Esc
  document.addEventListener('keydown', (e) => {
    if (abierto && e.key === 'Escape') { e.preventDefault(); cerrar(); }
  });

  // mientras la ventana está abierta, la página de atrás NO se mueve:
  // se frena la rueda del ratón, el deslizar con el dedo y las teclas de desplazamiento.
  // (No usamos overflow: hidden porque al quitar la barra de scroll la página "salta" de ancho.)
  const frenar = (e) => {
    if (!abierto) return;
    // dentro de la ventana sí se deja desplazar, pero solo si su contenido no cabe (pantallas bajitas)
    if (ventana.contains(e.target) && ventana.scrollHeight > ventana.clientHeight) return;
    e.preventDefault();
  };
  window.addEventListener('wheel', frenar, { passive: false });
  window.addEventListener('touchmove', frenar, { passive: false });
  const TECLAS_SCROLL = [' ', 'PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown'];
  window.addEventListener('keydown', (e) => {
    // en los botones de la ventana la barra espaciadora sí funciona (para "Cerrar")
    if (abierto && TECLAS_SCROLL.includes(e.key) && !(e.key === ' ' && e.target.closest && e.target.closest('button'))) e.preventDefault();
  }, true);

  // el botón se acomoda al lado de Jugar: medimos el tamaño de Jugar (sin tocarlo) y lo pasamos al CSS
  window.addEventListener('resize', medirPlay);
} else {
  if (boton) boton.remove(); // sin enlace no se muestra nada
  if (modal) modal.remove();
}

// guarda el ancho y alto del botón Jugar en variables CSS (--play-w y --play-h)
function medirPlay() {
  if (!play || !boton || !boton.isConnected) return;
  boton.style.setProperty('--play-w', play.offsetWidth + 'px');
  boton.style.setProperty('--play-h', play.offsetHeight + 'px');
}

// dibuja el QR la primera vez que se abre la ventana (la librería se carga aparte, solo si hace falta)
function hacerQR() {
  if (qrHecho || modo !== 'qr') return;
  qrHecho = true;
  import('qrcode').then(({ default: QRCode }) => QRCode.toString(CONFIG.apkUrl, {
    type: 'svg',
    margin: 4,                 // borde blanco de 4 "cuadritos" (módulos): lo pide el estándar para escanear bien
    errorCorrectionLevel: 'M', // corrección media: aguanta algo de brillo o reflejo en la pantalla
    color: { dark: '#0b0b0f', light: '#ffffff' }, // oscuro sobre fondo claro (al revés no lo leen todas las cámaras)
  })).then((svg) => {
    document.getElementById('app-qr').innerHTML = svg;
  }).catch(() => {
    // si falla, en lugar del QR se muestra un enlace para descargar
    document.getElementById('app-qr').innerHTML = `<a class="app-qr-falla" href="${CONFIG.apkUrl}" rel="noopener">Descargar la APK</a>`;
    qrHecho = false;
  });
}

function abrir() {
  hacerQR();
  modal.hidden = false;
  abierto = true;
  ventana.scrollTop = 0;
  modal.querySelector('.app-x').focus(); // para teclado: el foco queda dentro de la ventana
}

function cerrar() {
  if (!abierto) return;
  modal.hidden = true;
  abierto = false;
  boton.focus(); // el foco vuelve al botón "App Android"
}

// la escena final llama esto: true = aparece el botón, false = se esconde (y se cierra la ventana)
export function mostrarApp(on) {
  if (!boton || !boton.isConnected) return;
  if (on) medirPlay();
  boton.classList.toggle('on', on);
  if (!on) cerrar();
}
