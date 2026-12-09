/** 4.9.28: atalho de teclado por voz ("Voz → Avançado", desligado por padrão). */
import { expect, test, vi } from 'vitest';
import { createVoiceShortcuts, parseKeys } from '../../src/main/services/voice-shortcuts';

test('parseKeys reconhece modificadores, letras, números e F-keys', () => {
  expect(parseKeys('Ctrl+Alt+F1')).toEqual([0x11, 0x12, 0x70]);
  expect(parseKeys('win+h')).toEqual([0x5b, 0x48]);
  expect(parseKeys('Shift+9')).toEqual([0x10, 0x39]);
});

test('parseKeys devolve null para tecla desconhecida ou vazio', () => {
  expect(parseKeys('Ctrl+Nonexistent')).toBeNull();
  expect(parseKeys('')).toBeNull();
});

test('desligado por padrão: não dispara mesmo com frase cadastrada', () => {
  const comboKeys = vi.fn();
  const run = createVoiceShortcuts({
    comboKeys,
    getSettings: () => ({ shortcutsOn: false, shortcuts: [{ frase: 'liga a câmera', teclas: 'Alt+C' }] }),
  });
  expect(run('liga a câmera')).toBeNull();
  expect(comboKeys).not.toHaveBeenCalled();
});

test('ligado: acha a frase (sem acento) e aperta o atalho configurado', () => {
  const comboKeys = vi.fn();
  const run = createVoiceShortcuts({
    comboKeys,
    getSettings: () => ({
      shortcutsOn: true,
      shortcuts: [{ frase: 'liga a câmera', teclas: 'Alt+C' }],
    }),
  });
  expect(run('Kobi, liga a camera por favor')).toBe('Prontinho ⌨️');
  expect(comboKeys).toHaveBeenCalledWith([0x12, 0x43]);
});

test('nenhuma frase bate: devolve null sem apertar nada', () => {
  const comboKeys = vi.fn();
  const run = createVoiceShortcuts({
    comboKeys,
    getSettings: () => ({ shortcutsOn: true, shortcuts: [{ frase: 'liga a câmera', teclas: 'Alt+C' }] }),
  });
  expect(run('que horas são')).toBeNull();
  expect(comboKeys).not.toHaveBeenCalled();
});
