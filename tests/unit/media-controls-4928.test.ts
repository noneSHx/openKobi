/** 4.9.28: play/pausa/próxima no YouTube do navegador + "a capa do Spotify sempre certa". */
import { EventEmitter } from 'node:events';
import { expect, test, vi } from 'vitest';
import { createReader, newMusicState } from '../../src/main/services/music/reader';

function fakeProc() {
  const stdout = new EventEmitter() as EventEmitter & { setEncoding: (e: string) => void };
  stdout.setEncoding = vi.fn();
  return Object.assign(new EventEmitter(), {
    stdout,
    stdin: { on: vi.fn(), write: vi.fn() },
  });
}

test('capa: só busca no Spotify quando é o Spotify que está tocando', () => {
  const proc = fakeProc();
  const fetchArt = vi.fn();
  const state = newMusicState();
  const reader = createReader({
    state,
    isConnected: () => true,
    fetchArt,
    native: null,
    scriptPath: 'fake.ps1',
    pid: 1,
    spawn: (() => proc) as never,
    fs: { readFileSync: () => 'dummy' } as never,
  });
  reader.start();

  // sessão do navegador (YouTube), não é o Spotify: não deve pedir capa ao Spotify
  proc.stdout.emit(
    'data',
    JSON.stringify({ ok: true, app: 'chrome.exe', title: 'Video X', artist: '', key: 'a|b' }) + '\n',
  );
  expect(fetchArt).not.toHaveBeenCalled();

  // agora é o Spotify: busca a capa normalmente
  proc.stdout.emit(
    'data',
    JSON.stringify({
      ok: true,
      app: 'Spotify.exe',
      title: 'Música Y',
      artist: 'Artista',
      key: 'c|d',
    }) + '\n',
  );
  expect(fetchArt).toHaveBeenCalledTimes(1);
});
