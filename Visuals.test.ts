import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ARCHITECTURE_EDGES,
  ARCHITECTURE_GROUPS,
  ARCHITECTURE_NODES,
  PREVIEW_KINDS,
  computeHierarchyLayout,
  filterHierarchyNodes,
  getConnectedSubgraph,
} from './Visuals';

test('Visuals.tsx is self-contained with only react imports', () => {
  const source = fs.readFileSync(path.resolve(process.cwd(), 'Visuals.tsx'), 'utf8');
  const importLines = source.split('\n').filter(line => /^\s*import\s/.test(line));
  assert.equal(importLines.length, 1);
  assert.match(importLines[0], /from ['"]react['"]/);
});

test('all architecture nodes have unique IDs, paths, and valid levels', () => {
  const ids = new Set<string>();
  const paths = new Set<string>();
  for (const node of ARCHITECTURE_NODES) {
    assert.equal(ids.has(node.id), false, `Duplicate node id: ${node.id}`);
    assert.equal(paths.has(node.path), false, `Duplicate node path: ${node.path}`);
    assert.ok(node.level >= 0 && node.level <= 4, `Invalid level for ${node.id}`);
    ids.add(node.id);
    paths.add(node.path);
  }
});

test('all folder groups and edges reference valid node IDs', () => {
  const nodeIds = new Set(ARCHITECTURE_NODES.map(n => n.id));
  const groupedIds = new Set<string>();

  for (const group of ARCHITECTURE_GROUPS) {
    for (const id of group.nodeIds) {
      assert.ok(nodeIds.has(id), `Group ${group.id} references unknown node ${id}`);
      assert.equal(groupedIds.has(id), false, `Node ${id} belongs to multiple groups`);
      groupedIds.add(id);
    }
  }
  assert.equal(groupedIds.size, nodeIds.size, 'Every node must belong to a folder group');

  for (const edge of ARCHITECTURE_EDGES) {
    assert.ok(nodeIds.has(edge.from), `Edge ${edge.id} references unknown source ${edge.from}`);
    assert.ok(nodeIds.has(edge.to), `Edge ${edge.id} references unknown target ${edge.to}`);
  }
});

test('computeHierarchyLayout produces non-overlapping node boxes', () => {
  const visibleNodeIds = new Set(ARCHITECTURE_NODES.map(n => n.id));
  const layout = computeHierarchyLayout({
    visibleNodeIds,
    collapsedGroups: new Set(),
    selectedId: 'launcher',
    edgeFilter: 'all',
    isolateSelected: false,
  });

  assert.equal(layout.nodes.length, ARCHITECTURE_NODES.length);
  for (let i = 0; i < layout.nodes.length; i++) {
    for (let j = i + 1; j < layout.nodes.length; j++) {
      const a = layout.nodes[i];
      const b = layout.nodes[j];
      const overlaps =
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y;
      assert.equal(overlaps, false, `Nodes ${a.id} and ${b.id} overlap`);
    }
  }
});

test('filterHierarchyNodes and getConnectedSubgraph filter accurately', () => {
  const cfNodes = filterHierarchyNodes(ARCHITECTURE_NODES, 'curseforge', 'all');
  assert.ok(cfNodes.some(n => n.id === 'curseforge-catalog'));
  assert.ok(cfNodes.some(n => n.id === 'service-curseforge'));

  const sub = getConnectedSubgraph('launcher', ARCHITECTURE_EDGES, 'hierarchy');
  assert.ok(sub.upstreamIds.includes('src-main'));
  assert.ok(sub.downstreamIds.includes('sidebar'));
  assert.ok(sub.downstreamIds.includes('main-content'));
  assert.ok(sub.downstreamIds.includes('launch-dock'));
});

test('all nodes include concrete UI preview and inspector breakdown metadata', () => {
  const validKinds = new Set<string>(PREVIEW_KINDS);
  for (const node of ARCHITECTURE_NODES) {
    assert.ok(node.whereSeen.trim().length > 0, `Missing whereSeen for ${node.id}`);
    assert.ok(validKinds.has(node.previewKind), `Invalid previewKind "${node.previewKind}" for ${node.id}`);
    assert.ok(node.previewCaption.trim().length > 0, `Missing previewCaption for ${node.id}`);
    assert.ok(node.uiParts.length >= 2, `Expected >= 2 uiParts for ${node.id}`);
    assert.ok(node.propsAndState.length >= 1, `Expected >= 1 propsAndState entry for ${node.id}`);
    for (const part of node.uiParts) {
      assert.ok(part.trim().length > 0, `Empty uiPart in ${node.id}`);
    }
    for (const item of node.propsAndState) {
      assert.ok(item.trim().length > 0, `Empty propsAndState item in ${node.id}`);
    }
  }
});

test('all architecture node paths exist on disk and cover every src module', () => {
  const rootDir = process.cwd();
  const mappedPaths = new Set<string>();

  for (const node of ARCHITECTURE_NODES) {
    const absPath = path.resolve(rootDir, node.path);
    assert.ok(fs.existsSync(absPath), `Mapped node path missing on disk: ${node.path}`);
    mappedPaths.add(node.path);

    if (node.path.includes('/')) {
      const expectedDir = node.path.endsWith('/') ? node.path : `${path.posix.dirname(node.path)}/`;
      assert.equal(node.folder, expectedDir, `Folder mismatch for ${node.path}`);
    } else {
      assert.equal(node.folder, '/', `Root file folder mismatch for ${node.path}`);
    }
  }

  function collectSourceFiles(dir: string): string[] {
    const out: string[] = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        out.push(...collectSourceFiles(full));
      } else if (
        /\.(ts|tsx)$/.test(entry.name) &&
        !/\.test\.ts$/.test(entry.name) &&
        entry.name !== 'vite-env.d.ts'
      ) {
        out.push(path.relative(rootDir, full).replace(/\\/g, '/'));
      }
    }
    return out;
  }

  const srcFiles = collectSourceFiles(path.resolve(rootDir, 'src'));
  for (const file of srcFiles) {
    assert.ok(mappedPaths.has(file), `Unmapped source file missing from Visuals.tsx: ${file}`);
  }
});
