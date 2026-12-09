/**
 * Atalho de teclado por voz (4.9.28, Windows; "Voz → Avançado", desligado por padrão): a pessoa fala uma
 * frase que ela mesma configurou e o Kobi aperta a combinação de teclas no app que estiver na frente —
 * serve para câmera, OBS, jogos e qualquer programa com atalho.
 */
import { norm } from '../../../shared/util/text';

export interface VoiceShortcutCfg {
  frase: string;
  teclas: string; // "Ctrl+Alt+F1"
}

const VK_NAMES: Record<string, number> = {
  ctrl: 0x11,
  control: 0x11,
  alt: 0x12,
  shift: 0x10,
  win: 0x5b,
  windows: 0x5b,
  enter: 0x0d,
  tab: 0x09,
  esc: 0x1b,
  escape: 0x1b,
  space: 0x20,
  espaco: 0x20,
  up: 0x26,
  down: 0x28,
  left: 0x25,
  right: 0x27,
  home: 0x24,
  end: 0x23,
  pageup: 0x21,
  pagedown: 0x22,
  insert: 0x2d,
  delete: 0x2e,
};
for (let i = 0; i < 26; i++) VK_NAMES[String.fromCharCode(97 + i)] = 0x41 + i; // a-z
for (let i = 0; i <= 9; i++) VK_NAMES[String(i)] = 0x30 + i; // 0-9
for (let i = 1; i <= 12; i++) VK_NAMES['f' + i] = 0x6f + i; // f1=0x70 .. f12=0x7b

/** "Ctrl+Alt+F1" → [0x11, 0x12, 0x70]; null se alguma tecla não é reconhecida. */
export function parseKeys(teclas: string): number[] | null {
  const parts = String(teclas || '')
    .toLowerCase()
    .split('+')
    .map((s) => s.trim())
    .filter(Boolean);
  if (!parts.length) return null;
  const vks: number[] = [];
  for (const p of parts) {
    const vk = VK_NAMES[p];
    if (!vk) return null;
    vks.push(vk);
  }
  return vks;
}

export interface VoiceShortcutDeps {
  comboKeys: (vks: number[]) => void;
  getSettings: () => { shortcutsOn?: boolean; shortcuts?: VoiceShortcutCfg[] };
}

/**
 * Acha e dispara o atalho configurado para a frase dita. Devolve uma frase de confirmação quando
 * dispara, ou `null` se estiver desligado, sem atalhos cadastrados, ou nenhum bater com o texto.
 */
export function createVoiceShortcuts(d: VoiceShortcutDeps) {
  return function tryShortcut(text: string): string | null {
    const S = d.getSettings();
    if (!S.shortcutsOn || !S.shortcuts?.length) return null;
    const n = norm(text);
    for (const s of S.shortcuts) {
      if (!s.frase || !n.includes(norm(s.frase))) continue;
      const vks = parseKeys(s.teclas);
      if (!vks) continue;
      d.comboKeys(vks);
      return 'Prontinho ⌨️';
    }
    return null;
  };
}
