import { lerNumero, calcular, comparar, reais, porcento, medida } from './calculo.js';

const CHAVE = 'apps-jeanfran:comparador';
const $ = (id) => document.getElementById(id);
const lista = $('produtos');
const cartoes = () => [...lista.children];
const campo = (cartao, nome) => cartao.querySelector(`.${nome}`);

function criar(dados = {}) {
  const cartao = $('modelo').content.firstElementChild.cloneNode(true);
  for (const c of ['nome', 'preco', 'quantidade', 'itens']) campo(cartao, c).value = dados[c] ?? '';
  campo(cartao, 'unidade').value = dados.unidade ?? 'kg';
  if (campo(cartao, 'unidade').selectedIndex < 0) campo(cartao, 'unidade').value = 'kg';
  mostrarPacote(cartao, Boolean(dados.pacote));

  campo(cartao, 'alternar-pacote').addEventListener('click', () => {
    const abrir = campo(cartao, 'pacote').hidden;
    mostrarPacote(cartao, abrir);
    atualizar();
    if (abrir) campo(cartao, 'itens').focus();
  });
  campo(cartao, 'remover').addEventListener('click', () => {
    cartao.remove();
    atualizar();
    $('adicionar').focus();
  });
  lista.append(cartao);
  return cartao;
}

function mostrarPacote(cartao, aberto) {
  campo(cartao, 'pacote').hidden = !aberto;
  const botao = campo(cartao, 'alternar-pacote');
  botao.textContent = aberto ? 'Tirar pacote' : 'Pacote com vários?';
  botao.setAttribute('aria-expanded', aberto);
}

function ler(cartao) {
  const numero = (nome) => {
    const entrada = campo(cartao, nome);
    const n = lerNumero(entrada.value);
    entrada.setAttribute('aria-invalid', Number.isNaN(n));
    return n;
  };
  const pacote = !campo(cartao, 'pacote').hidden;
  return calcular({
    preco: numero('preco'),
    quantidade: numero('quantidade'),
    unidade: campo(cartao, 'unidade').value,
    itens: pacote ? numero('itens') : 1,
  });
}

function atualizar() {
  const todos = cartoes();
  const nomes = todos.map((c, i) => campo(c, 'nome').value.trim() || `Produto ${i + 1}`);
  const resultados = todos.map(ler);
  const r = comparar(resultados);
  const comVencedor = r.situacao === 'ok';

  todos.forEach((cartao, i) => {
    const nome = campo(cartao, 'nome');
    nome.placeholder = `Produto ${i + 1} (nome opcional)`;
    nome.setAttribute('aria-label', `Nome do produto ${i + 1}, opcional`);
    const remover = campo(cartao, 'remover');
    remover.hidden = todos.length <= 2;
    remover.setAttribute('aria-label', `Remover ${nomes[i]}`);
    cartao.setAttribute('aria-label', nomes[i]);
    cartao.classList.toggle('vence', comVencedor && r.vencedores.includes(i));

    const saida = campo(cartao, 'por-base');
    const x = resultados[i];
    saida.textContent = x ? `${reais(x.porBase)} por ${x.base}` : '';
    const extras = [];
    if (x && !campo(cartao, 'pacote').hidden) extras.push(`Total: ${medida(x.total, x.base)}`);
    if (x && comVencedor && todos.length > 2 && !r.vencedores.includes(i)) {
      extras.push(`+ ${reais(x.porBase - r.melhor.porBase)} por ${x.base}`);
    }
    for (const texto of extras) {
      const linha = document.createElement('small');
      linha.textContent = texto;
      saida.append(linha);
    }
  });

  mostrarResultado(r, nomes);
  salvar();
}

function mostrarResultado(r, nomes) {
  const pronto = r.situacao === 'ok' || r.situacao === 'empate';
  $('economia').textContent = '';
  if (!pronto) {
    $('rotulo').textContent = 'Qual sai mais barato?';
    $('nome-vencedor').textContent = '';
    $('valor').textContent = 'R$ –';
    $('valor-base').textContent = '';
    $('detalhe').textContent = r.situacao === 'misturado'
      ? 'Não dá para comparar peso, volume e unidade entre si. Use o mesmo tipo em todos os produtos.'
      : r.preenchidos === 1
        ? 'Agora preencha outro produto para comparar.'
        : 'Preencha o preço e a quantidade de dois produtos.';
    return;
  }

  const { melhor } = r;
  $('rotulo').textContent = r.vencedores.length > 1 ? 'Mesmo preço' : 'Mais barato';
  $('nome-vencedor').textContent = r.vencedores.map((i) => nomes[i]).join(' e ');
  $('valor').textContent = reais(melhor.porBase);
  $('valor-base').textContent = `/${melhor.base}`;
  if (r.situacao === 'empate') {
    $('detalhe').textContent = `Os dois saem pelo mesmo valor por ${melhor.base}.`;
    if (r.vencedores.length > 2) $('detalhe').textContent = `Todos saem pelo mesmo valor por ${melhor.base}.`;
    return;
  }

  const forte = document.createElement('strong');
  forte.textContent = `${reais(r.diferenca)} a menos por ${melhor.base}`;
  $('detalhe').replaceChildren(forte, ` (${porcento(r.percentual)})`);
  if (nomes.length > 2) $('detalhe').append(` que ${nomes[r.segundo.indice]}`);
  if (r.vencedores.length === 1 && r.economia >= 0.005) {
    $('economia').textContent = `Em ${medida(melhor.total, melhor.base)}, você economiza ${reais(r.economia)}`;
  }
}

// Guarda só neste aparelho, para não perder o que foi digitado se a página recarregar.
function salvar() {
  const dados = cartoes().map((c) => ({
    ...Object.fromEntries(['nome', 'preco', 'quantidade', 'unidade', 'itens'].map((n) => [n, campo(c, n).value])),
    pacote: !campo(c, 'pacote').hidden,
  }));
  try { localStorage.setItem(CHAVE, JSON.stringify(dados)); } catch { /* sem armazenamento */ }
}

function carregar() {
  try {
    const dados = JSON.parse(localStorage.getItem(CHAVE));
    if (Array.isArray(dados) && dados.length >= 2) return dados;
  } catch { /* começa vazio */ }
  return [{}, {}];
}

lista.addEventListener('input', atualizar);
$('adicionar').addEventListener('click', () => {
  const ultimo = cartoes().at(-1);
  const novo = criar({ unidade: campo(ultimo, 'unidade').value });
  atualizar();
  campo(novo, 'preco').focus();
});
$('limpar').addEventListener('click', () => {
  lista.replaceChildren();
  criar();
  criar();
  atualizar();
  scrollTo(0, 0);
});

carregar().forEach(criar);
atualizar();
navigator.serviceWorker?.register('../sw.js').catch(() => {});
