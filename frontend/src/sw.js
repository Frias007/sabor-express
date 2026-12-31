// El ayudante de la app instalada (service worker): un programa que el navegador guarda
// aparte y que atiende aunque no haya internet. Aquí hace una sola cosa: tener a mano los
// archivos de la app, para que abra siempre (RNF-03).
//
// Nunca guarda lo que responde la API: ahí hay datos de cada persona, y un precio viejo
// engaña. Vite escribe la lista de archivos al publicar (vite.config.js).

const { version, archivos } = self.__APP__
const DEPOSITO = `sabor-express-${version}`

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches
      .open(DEPOSITO)
      // «reload» los pide a Netlify, no a la memoria del navegador.
      .then((deposito) => deposito.addAll(archivos.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((nombres) => {
        // Se conserva la versión anterior: puede haber una pestaña abierta que la use.
        const viejos = nombres.filter((nombre) => nombre.startsWith('sabor-express-')).slice(0, -2)
        return Promise.all(viejos.map((nombre) => caches.delete(nombre)))
      })
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (evento) => {
  const { request } = evento
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    // La página se pide primero a internet: quien abre la app recibe la última versión.
    // Sin internet sirve la suya: en el depósito de al lado puede quedar una anterior.
    evento.respondWith(
      fetch(request).catch(() => caches.open(DEPOSITO).then((deposito) => deposito.match('/'))),
    )
  } else if (url.pathname.startsWith('/assets/')) {
    // El nombre de estos archivos cambia con su contenido: el guardado siempre sirve.
    evento.respondWith(caches.match(request).then((guardado) => guardado ?? fetch(request)))
  } else if (archivos.includes(url.pathname)) {
    evento.respondWith(fetch(request).catch(() => caches.match(request)))
  }
})
