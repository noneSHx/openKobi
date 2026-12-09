/** 4.9.28: "abaixa o som do Chrome" / "volume do Spotify em 40" — volume de um app só pela voz. */
import { expect, test, vi } from 'vitest';
import { musicTools } from '../../src/main/services/ai/tools/music';
import type { AiCtx } from '../../src/main/services/ai/context';
import type { ToolEnv } from '../../src/main/services/ai/tools/env';

function fakeEnv(volAppAdjust: AiCtx['volAppAdjust']): ToolEnv {
  const C = { volAppAdjust, volAdjust: vi.fn() } as unknown as AiCtx;
  return { C: () => C, isMac: false, mac: {} } as unknown as ToolEnv;
}

test('volume do app com porcentagem explícita', async () => {
  const volAppAdjust = vi.fn().mockResolvedValue(40);
  const r = await musicTools.volume!({ app: 'Spotify', porcentagem: 40 }, fakeEnv(volAppAdjust));
  expect(volAppAdjust).toHaveBeenCalledWith({ app: 'Spotify', abs: 40 });
  expect(r).toBe('Volume do Spotify em 40%.');
});

test('abaixar/aumentar o som de um app (relativo)', async () => {
  const volAppAdjust = vi.fn().mockResolvedValue(10);
  const r = await musicTools.volume!({ app: 'Chrome', mudar: 'menos' }, fakeEnv(volAppAdjust));
  expect(volAppAdjust).toHaveBeenCalledWith({ app: 'Chrome', rel: -1, step: 0 });
  expect(r).toBe('Volume do Chrome em 10%.');
});

test('app sem som tocando agora não quebra, avisa o usuário', async () => {
  const volAppAdjust = vi.fn().mockResolvedValue(-1);
  const r = await musicTools.volume!({ app: 'OBS', porcentagem: 50 }, fakeEnv(volAppAdjust));
  expect(r).toBe('Não achei o OBS tocando som agora.');
});

test('sem app: continua caindo no volume do PC (comportamento anterior)', async () => {
  const volAdjust = vi.fn().mockResolvedValue(70);
  const C = { volAdjust } as unknown as AiCtx;
  const x = { C: () => C, isMac: false, mac: {} } as unknown as ToolEnv;
  const r = await musicTools.volume!({ porcentagem: 70 }, x);
  expect(volAdjust).toHaveBeenCalledWith({ abs: 70 });
  expect(r).toBe('Volume em 70%.');
});
