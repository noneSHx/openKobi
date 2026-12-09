// @vitest-environment jsdom
/** 4.9.28: UI do atalho de teclado por voz em "Voz → Avançado" — parse da textarea "frase | teclas". */
import { expect, test } from 'vitest';
import { parseShortcutLines } from '../../src/renderer/pages/panel/tabs/voice';

test('uma linha por atalho, "frase | teclas"', () => {
  expect(parseShortcutLines('liga a câmera | ctrl+alt+c\nmuda de aba | win+tab')).toEqual([
    { frase: 'liga a câmera', teclas: 'ctrl+alt+c' },
    { frase: 'muda de aba', teclas: 'win+tab' },
  ]);
});

test('ignora linhas vazias, sem "|" ou com um dos lados em branco', () => {
  expect(parseShortcutLines('\nsó frase sem teclas\nfrase |   \n | teclas sem frase\nok | f1')).toEqual([
    { frase: 'ok', teclas: 'f1' },
  ]);
});

test('tira espaços nas pontas de cada lado', () => {
  expect(parseShortcutLines('  espaçado   |   ctrl+1  ')).toEqual([{ frase: 'espaçado', teclas: 'ctrl+1' }]);
});

test('texto vazio ou undefined não quebra', () => {
  expect(parseShortcutLines('')).toEqual([]);
  expect(parseShortcutLines(undefined as unknown as string)).toEqual([]);
});
