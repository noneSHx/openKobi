// @vitest-environment jsdom
/** Modo J.A.R.V.I.S. (4.9.28): orbe 3D exclusivo da voz premium, com nuvem 2D de volta sem WebGL. */
import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { DEFAULT_SETTINGS } from '../../src/shared/defaults';
import { initOrb3d } from '../../src/renderer/pages/immersive/orb3d';

describe('orb3d.ts', () => {
  test('sem WebGL (jsdom) devolve null em vez de estourar', () => {
    const cv = document.createElement('canvas');
    expect(initOrb3d(cv)).toBeNull();
  });
});

describe('immersive/main.ts — jarvisEligible e orbReading', () => {
  const flush = () => new Promise((r) => setTimeout(r, 0));

  beforeEach(() => {
    vi.resetModules();
    document.body.innerHTML =
      fs
        .readFileSync(path.resolve('src/renderer/pages/immersive/index.html'), 'utf8')
        .match(/<body[^>]*>([\s\S]*)<script/)?.[1] || '';
  });

  afterEach(() => {
    vi.clearAllMocks();
    vi.restoreAllMocks();
  });

  test('jarvisEligible só com premium + jarvisOwned; orbReading mapeia o estado certo', async () => {
    vi.doMock('../../src/renderer/shared/api-client', () => ({
      api: {
        getState: vi.fn().mockResolvedValue({ settings: structuredClone(DEFAULT_SETTINGS), tasks: [], reminders: [] }),
        getMusic: vi.fn().mockResolvedValue(null),
        sysinfo: vi.fn().mockResolvedValue({ cpu: 1, mem: 1, memUsed: 1, memTotal: 1, diskFree: 1, uptime: '1m' }),
        musicCmd: vi.fn(),
        kobiTalk: vi.fn(),
        immClose: vi.fn(),
        onImm: () => {},
        onState: () => {},
        onMusic: () => {},
      },
    }));
    const mod = await import('../../src/renderer/pages/immersive/main');
    expect(mod.jarvisEligible(null)).toBe(false);
    expect(mod.jarvisEligible({ settings: DEFAULT_SETTINGS } as never)).toBe(false);
    expect(
      mod.jarvisEligible({
        settings: { ...DEFAULT_SETTINGS, voice: { ...DEFAULT_SETTINGS.voice, premium: true, jarvisOwned: true } },
      } as never),
    ).toBe(true);
    expect(
      mod.jarvisEligible({
        settings: { ...DEFAULT_SETTINGS, voice: { ...DEFAULT_SETTINGS.voice, premium: true, jarvisOwned: false } },
      } as never),
    ).toBe(false);

    expect(mod.orbReading(0).estado).toBe('idle');
  });

  test('elegível ao J.A.R.V.I.S. tenta o orbe 3D e cai pra nuvem 2D sem WebGL (jsdom)', async () => {
    const mockApi = {
      getState: vi.fn().mockResolvedValue({
        settings: {
          ...structuredClone(DEFAULT_SETTINGS),
          voice: { ...DEFAULT_SETTINGS.voice, premium: true, jarvisOwned: true },
        },
        tasks: [],
        reminders: [],
      }),
      getMusic: vi.fn().mockResolvedValue(null),
      sysinfo: vi.fn().mockResolvedValue({ cpu: 1, mem: 1, memUsed: 1, memTotal: 1, diskFree: 1, uptime: '1m' }),
      musicCmd: vi.fn(),
      kobiTalk: vi.fn(),
      immClose: vi.fn(),
      onImm: () => {},
      onState: () => {},
      onMusic: () => {},
    };
    vi.doMock('../../src/renderer/shared/api-client', () => ({ api: mockApi }));

    await import('../../src/renderer/pages/immersive/main');
    await flush();

    // jsdom não tem WebGL: initOrb3d devolve null, a tela continua com a nuvem 2D (sem a classe "on")
    expect(document.getElementById('orb3d')?.classList.contains('on')).toBe(false);
  });
});
