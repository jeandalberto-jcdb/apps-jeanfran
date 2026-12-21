import { apps } from './apps.js';

const NS = 'http://www.w3.org/2000/svg';
const lista = document.getElementById('apps');

for (const app of apps) {
  const link = document.createElement('a');
  link.className = 'app';
  link.href = app.pasta;

  const quadro = document.createElement('span');
  quadro.className = 'app-icone';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const traco = document.createElementNS(NS, 'path');
  traco.setAttribute('d', app.icone);
  svg.append(traco);
  quadro.append(svg);

  const nome = document.createElement('span');
  nome.className = 'app-nome';
  nome.textContent = app.nome;
  const descricao = document.createElement('span');
  descricao.className = 'app-descricao';
  descricao.textContent = app.descricao;

  link.append(quadro, nome, descricao);
  const item = document.createElement('li');
  item.append(link);
  lista.append(item);
}

navigator.serviceWorker?.register('./sw.js').catch(() => {});
