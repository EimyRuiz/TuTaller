// ============================================================
//  app-descarga.js → bloque "Llévala en tu celular" de la escena final
//
//  Muestra una cosa distinta según el equipo:
//   - Computador (o cualquier equipo que no sea Android ni iPhone/iPad): un código QR hacia la APK.
//   - Celular o tablet Android: un botón grande "Descargar la app (APK)".
//   - iPhone / iPad: un aviso de que la app es solo para Android (sin QR ni botón).
//  Es HTML/CSS encima del 3D: no hace trabajo en cada cuadro de la animación.
// ============================================================
import { CONFIG } from './scenes.js';

const bloque = document.getElementById('app-dl');

// ¿Qué equipo es? (se mira una sola vez al cargar)
const ua = navigator.userAgent;
// el iPad nuevo dice que es "Macintosh", pero tiene pantalla táctil: así lo reconocemos
const esIOS = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
const esAndroid = !esIOS && /Android/i.test(ua);
const modo = esIOS ? 'ios' : esAndroid ? 'android' : 'qr';

if (bloque && CONFIG.apkUrl) {
  bloque.dataset.modo = modo; // el CSS usa esto para mostrar el QR, el botón o el aviso

  // botón de descarga (solo se ve en Android)
  const boton = document.getElementById('app-btn');
  boton.href = CONFIG.apkUrl;

  // paso 1: el texto cambia según si hay QR o botón
  document.getElementById('app-paso1').textContent = modo === 'qr'
    ? 'Escanea el QR con la cámara de tu celular Android.'
    : 'Toca el botón "Descargar la app (APK)".';

  // en computador (pantalla ancha) las instrucciones salen abiertas; en celular quedan plegadas para no tapar el carro
  if (modo === 'qr' && window.innerWidth > 700) document.getElementById('app-pasos').open = true;

  // el QR solo se dibuja en modo computador. La librería se carga aparte (import dinámico),
  // así no hace más pesada la carga inicial de la página.
  if (modo === 'qr') {
    import('qrcode').then(({ default: QRCode }) => QRCode.toString(CONFIG.apkUrl, {
      type: 'svg',
      margin: 4,                 // borde blanco de 4 "cuadritos" (módulos): lo pide el estándar para escanear bien
      errorCorrectionLevel: 'M', // corrección media: aguanta algo de brillo o reflejo en la pantalla
      color: { dark: '#0b0b0f', light: '#ffffff' }, // oscuro sobre fondo claro (al revés no lo leen todas las cámaras)
    })).then((svg) => {
      document.getElementById('app-qr').innerHTML = svg;
    }).catch(() => {
      // si algo falla, en vez del QR se muestra el botón de descarga
      bloque.dataset.modo = 'android';
    });
  }
} else if (bloque) {
  bloque.remove(); // sin enlace no se muestra nada
}

// la escena final llama esto: true = aparece el bloque, false = se esconde
export function mostrarApp(on) {
  if (bloque && bloque.isConnected) bloque.classList.toggle('on', on);
}
