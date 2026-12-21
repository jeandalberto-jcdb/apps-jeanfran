import test from 'node:test';
import assert from 'node:assert/strict';
import { lerNumero, calcular, comparar, reais, porcento, medida } from '../comparador/calculo.js';

const perto = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);
const limpo = (s) => s.replace(/\u00a0/g, ' ');
const p = (preco, quantidade, unidade, itens) => calcular({ preco, quantidade, unidade, itens });

test('exemplo do arroz', () => {
  const r = comparar([p(5, 1, 'kg'), p(20, 5, 'kg')]);
  assert.equal(r.situacao, 'ok');
  assert.equal(r.melhor.indice, 1);
  perto(r.melhor.porBase, 4);
  perto(r.diferenca, 1);
  perto(r.percentual, 20);
  perto(r.economia, 5);
});

test('converte g, ml e pacotes', () => {
  perto(p(4, 500, 'g').porBase, 8);
  perto(p(42, 350, 'ml', 12).porBase, 10);
  perto(p(42, 350, 'ml', 12).total, 4.2);
});

test('empate entre unidades diferentes do mesmo tipo', () => {
  const r = comparar([p(5, 1, 'kg'), p(2.5, 500, 'g')]);
  assert.equal(r.situacao, 'empate');
  assert.deepEqual(r.vencedores, [0, 1]);
});

test('três produtos: compara com o segundo mais barato', () => {
  const r = comparar([p(9, 1, 'L'), null, p(6, 1, 'L'), p(8, 1, 'L')]);
  assert.equal(r.melhor.indice, 2);
  assert.equal(r.segundo.indice, 3);
  perto(r.diferenca, 2);
});

test('dois empatados na frente de um mais caro', () => {
  const r = comparar([p(4, 1, 'kg'), p(4, 1, 'kg'), p(5, 1, 'kg')]);
  assert.equal(r.situacao, 'ok');
  assert.deepEqual(r.vencedores, [0, 1]);
  perto(r.diferenca, 1);
});

test('não compara peso com volume nem com menos de dois', () => {
  assert.equal(comparar([p(5, 1, 'kg'), p(5, 1, 'L')]).situacao, 'misturado');
  assert.equal(comparar([p(5, 1, 'kg'), null]).situacao, 'incompleto');
});

test('lê números no formato brasileiro', () => {
  for (const [t, n] of [['5', 5], ['5,99', 5.99], ['5.99', 5.99], ['1.234,56', 1234.56],
    ['1.500', 1500], ['0.500', 0.5], [',5', 0.5], ['5,', 5], ['R$ 20,00', 20]]) assert.equal(lerNumero(t), n, t);
  assert.equal(lerNumero(''), null);
  for (const t of ['abc', '0', '-3', '1,2,3', '.']) assert.ok(Number.isNaN(lerNumero(t)), t);
});

test('formata valores', () => {
  assert.equal(limpo(reais(4)), 'R$ 4,00');
  assert.equal(limpo(reais(0.0125)), 'R$ 0,0125');
  assert.equal(porcento(20), '20%');
  assert.equal(porcento(0.01), 'menos de 0,1%');
  assert.equal(medida(0.5, 'kg'), '500 g');
  assert.equal(medida(4.2, 'L'), '4,2 L');
});
