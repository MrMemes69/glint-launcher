import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  backdropGallery,
  defaultBackdropForKind,
  isValidBackdropId,
  resolveInstanceBackdrop,
} from './backdrops';
import { instanceIcons } from '../Launcher/Shared/InstanceEmblem';

test('every stored backdrop points to a real local image asset in public/', () => {
  assert.ok(backdropGallery.length >= 10);
  for (const item of backdropGallery) {
    assert.ok(item.src.startsWith('/images/'), `expected /images/ path for ${item.id}`);
    const diskPath = path.resolve(process.cwd(), 'public', item.src.replace(/^\/+/, ''));
    assert.ok(fs.existsSync(diskPath), `missing image on disk: ${diskPath}`);
    assert.ok(fs.statSync(diskPath).size > 20_000, `image unexpectedly small: ${diskPath}`);
    assert.ok(item.label.length > 5);
  }
});

test('all 8 instance icon kinds resolve to distinct default backdrops', () => {
  const seen = new Set<string>();
  for (const icon of instanceIcons) {
    const backdrop = defaultBackdropForKind(icon.id);
    assert.ok(!seen.has(backdrop.id), `duplicate default backdrop ${backdrop.id} for ${icon.id}`);
    seen.add(backdrop.id);
  }
  assert.equal(seen.size, instanceIcons.length);
});

test('resolveInstanceBackdrop honors valid custom backdrop and falls back on invalid id', () => {
  const custom = resolveInstanceBackdrop('grass', 'aurora-grove');
  assert.equal(custom.id, 'aurora-grove');

  const fallback = resolveInstanceBackdrop('diamond', 'non-existent-backdrop');
  assert.equal(fallback.id, 'deepslate-cavern');

  assert.equal(isValidBackdropId('pale-garden'), true);
  assert.equal(isValidBackdropId('invalid'), false);
  assert.equal(isValidBackdropId(undefined), false);
});
