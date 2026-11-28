import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fetchModelBytes } from '../src/lib/modelCache';

function install(options: { failMatch?: boolean; failPut?: boolean; noCaches?: boolean } = {}) {
  const store = new Map<string, ArrayBuffer>();
  const originalCaches = globalThis.caches;
  const originalFetch = globalThis.fetch;
  let fetches = 0;
  if (options.noCaches) (globalThis as { caches?: CacheStorage }).caches = undefined;
  else globalThis.caches = { open: async () => ({
    match: async (url: string) => {
      if (options.failMatch) throw new Error('blocked');
      const bytes = store.get(url);
      return bytes ? new Response(bytes) : undefined;
    },
    put: async (url: string, response: Response) => {
      if (options.failPut) throw new Error('quota');
      store.set(url, await response.arrayBuffer());
    },
  }) } as unknown as CacheStorage;
  globalThis.fetch = async () => { fetches += 1; return new Response(new Uint8Array([1, 2, 3])); };
  return {
    get fetches() { return fetches; },
    restore() { globalThis.caches = originalCaches; globalThis.fetch = originalFetch; },
  };
}

test('A cached model is not downloaded again', async () => {
  const env = install();
  try {
    await fetchModelBytes('/model.onnx');
    const second = await fetchModelBytes('/model.onnx');
    assert.deepEqual(Array.from(new Uint8Array(second)), [1, 2, 3]);
    assert.equal(env.fetches, 1);
  } finally { env.restore(); }
});

test('A failed cache write falls back to the network without breaking analysis', async () => {
  const env = install({ failPut: true });
  try {
    await fetchModelBytes('/model.onnx');
    await fetchModelBytes('/model.onnx');
    assert.equal(env.fetches, 2);
  } finally { env.restore(); }
});

test('A blocked cache read still returns model bytes', async () => {
  const env = install({ failMatch: true });
  try {
    const bytes = await fetchModelBytes('/model.onnx');
    assert.deepEqual(Array.from(new Uint8Array(bytes)), [1, 2, 3]);
    assert.equal(env.fetches, 1);
  } finally { env.restore(); }
});

test('Without Cache Storage the loader simply downloads', async () => {
  const env = install({ noCaches: true });
  try {
    await fetchModelBytes('/model.onnx');
    await fetchModelBytes('/model.onnx');
    assert.equal(env.fetches, 2);
  } finally { env.restore(); }
});
