// Busca sempre a versão nova na internet; sem sinal (ou com sinal muito fraco),
// usa a última versão guardada no aparelho.
const PREFIXO = 'apps-jeanfran-';
const CACHE = PREFIXO + 'v2';
const ARQUIVOS = [
  './', 'estilo.css', 'inicio.js', 'apps.js', 'icone-casal.png',
  'comparador/', 'comparador/comparador.css', 'comparador/comparador.js', 'comparador/calculo.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((nomes) => Promise.all(nomes
      .filter((n) => n.startsWith(PREFIXO) && n !== CACHE)
      .map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;

  const rede = fetch(request.url, { cache: 'no-cache' }).then(async (resposta) => {
    if (resposta.ok) {
      const copia = resposta.clone();
      const cache = await caches.open(CACHE);
      await cache.put(request.url, copia);
    }
    return resposta;
  });
  e.waitUntil(rede.catch(() => {}));

  e.respondWith((async () => {
    const guardada = await caches.match(request.url);
    if (!guardada) return rede;
    const espera = new Promise((ok) => setTimeout(() => ok(guardada), 3000));
    return Promise.race([rede.catch(() => guardada), espera]);
  })());
});
