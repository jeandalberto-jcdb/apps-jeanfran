// Regras de cálculo, sem nada de tela (testadas em testes/calculo.test.js).

export const UNIDADES = {
  kg: { base: 'kg', fator: 1 },
  g: { base: 'kg', fator: 0.001 },
  L: { base: 'L', fator: 1 },
  ml: { base: 'L', fator: 0.001 },
  un: { base: 'un', fator: 1 },
};

// Aceita "5", "5,99", "5.99", "1.234,56" e "R$ 5". Sem vírgula, "1.500" é mil e quinhentos.
// Devolve null para vazio e NaN para o que não for um número maior que zero.
export function lerNumero(texto) {
  let t = String(texto ?? '').replace(/R\$|\s/g, '');
  if (!t) return null;
  if (/^\d{1,3}(\.\d{3})+,\d*$/.test(t) || /^[1-9]\d{0,2}(\.\d{3})+$/.test(t)) t = t.replaceAll('.', '');
  t = t.replace(',', '.');
  if (!/^(\d+\.?\d*|\.\d+)$/.test(t)) return NaN;
  const n = Number(t);
  return n > 0 && Number.isFinite(n) ? n : NaN;
}

// Quantidade total na unidade base e preço por essa unidade; null se faltar ou houver erro.
export function calcular({ preco, quantidade, unidade, itens = 1 }) {
  if (!(preco > 0) || !(quantidade > 0) || !(itens > 0)) return null;
  const { base, fator } = UNIDADES[unidade];
  const total = quantidade * fator * itens;
  return { base, total, porBase: preco / total };
}

// Recebe a lista de resultados de calcular() (com null nos incompletos).
export function comparar(resultados) {
  const validos = resultados
    .map((r, indice) => r && { ...r, indice })
    .filter(Boolean);
  if (validos.length < 2) return { situacao: 'incompleto', preenchidos: validos.length };
  if (new Set(validos.map((v) => v.base)).size > 1) return { situacao: 'misturado' };

  validos.sort((a, b) => a.porBase - b.porBase);
  const melhor = validos[0];
  const igual = (v) => (v.porBase - melhor.porBase) / melhor.porBase < 1e-9;
  const vencedores = validos.filter(igual).map((v) => v.indice);
  const segundo = validos.find((v) => !igual(v));
  if (!segundo) return { situacao: 'empate', melhor, vencedores };

  const diferenca = segundo.porBase - melhor.porBase;
  return {
    situacao: 'ok',
    melhor,
    segundo,
    vencedores,
    diferenca,
    percentual: (diferenca / segundo.porBase) * 100,
    economia: diferenca * melhor.total,
  };
}

// Valores abaixo de 10 centavos ganham mais casas, para não virarem "R$ 0,00".
export function reais(valor) {
  return valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: valor < 0.1 ? 4 : 2,
  });
}

export function porcento(valor) {
  if (valor < 0.1) return 'menos de 0,1%';
  return `${valor.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`;
}

export function medida(total, base) {
  const n = (v) => v.toLocaleString('pt-BR', { maximumFractionDigits: 3 });
  if (base === 'un') return `${n(total)} un`;
  if (total < 1) return `${n(total * 1000)} ${base === 'kg' ? 'g' : 'ml'}`;
  return `${n(total)} ${base}`;
}
