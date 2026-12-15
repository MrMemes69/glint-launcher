import { useState } from 'react';
import type { Instance } from '../../../types/launcher';
import { Icon, IconLabel } from '../../Shared/Icon';
import { InstanceGrid } from './InstanceGrid';
import { InstanceRow } from './InstanceRow';

interface InstancesProps {
  instances: Instance[];
  selectedId: string;
  globalMemory: number;
  libraryView: 'grid' | 'list';
  onChangeLibraryView: (view: 'grid' | 'list') => void;
  onSelectInstance: (id: string) => void;
  onCreateInstance: () => void;
  onLaunchInstance: (id: string) => void;
  onEditInstance: (id: string) => void;
  onDuplicateInstance: (instance: Instance) => void;
  onDeleteInstance: (instance: Instance) => void;
}

export function Instances({
  instances,
  selectedId,
  globalMemory,
  libraryView,
  onChangeLibraryView,
  onSelectInstance,
  onCreateInstance,
  onLaunchInstance,
  onEditInstance,
  onDuplicateInstance,
  onDeleteInstance,
}: InstancesProps) {
  const [search, setSearch] = useState('');
  const [libraryGroup, setLibraryGroup] = useState('All');
  const [libraryLoader, setLibraryLoader] = useState('All');
  const [librarySort, setLibrarySort] = useState('name');

  const visible = instances
    .filter(
      i =>
        `${i.name} ${i.group} ${i.tags || ''} ${i.loader} ${i.version}`
          .toLowerCase()
          .includes(search.trim().toLowerCase()) &&
        (libraryGroup === 'All' || i.group === libraryGroup) &&
        (libraryLoader === 'All' || i.loader === libraryLoader),
    )
    .sort((a, b) =>
      librarySort === 'version'
        ? b.version.localeCompare(a.version, undefined, { numeric: true }) || a.name.localeCompare(b.name)
        : librarySort === 'memory'
          ? (b.memory ?? globalMemory) - (a.memory ?? globalMemory) || a.name.localeCompare(b.name)
          : a.name.localeCompare(b.name),
    );

  const hasFilters = Boolean(search || libraryGroup !== 'All' || libraryLoader !== 'All');

  function clearFilters() {
    setSearch('');
    setLibraryGroup('All');
    setLibraryLoader('All');
  }

  return (
    <div className="workspace-content">
      <div className="library-controls catalog-controls">
        <label className="catalog-search">
          <Icon name="search" className="h-4 w-4" />
          <input
            type="search"
            aria-label="Search instances"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search name, version, or tag…"
          />
        </label>

        <div className="catalog-filters">
          <label>
            <IconLabel icon="folder">Group</IconLabel>
            <select value={libraryGroup} onChange={e => setLibraryGroup(e.target.value)}>
              <option value="All">All groups</option>
              {[...new Set(instances.map(i => i.group))]
                .sort()
                .filter(group => group !== 'All')
                .map(group => (
                  <option key={group}>{group}</option>
                ))}
            </select>
          </label>
          <label>
            <IconLabel icon="cpu">Loader</IconLabel>
            <select value={libraryLoader} onChange={e => setLibraryLoader(e.target.value)}>
              <option value="All">All loaders</option>
              {[...new Set(instances.map(i => i.loader))].sort().map(loader => (
                <option key={loader}>{loader}</option>
              ))}
            </select>
          </label>
          <label>
            <IconLabel icon="sort">Sort by</IconLabel>
            <select value={librarySort} onChange={e => setLibrarySort(e.target.value)}>
              <option value="name">Name A–Z</option>
              <option value="version">Game version</option>
              <option value="memory">Memory allocation</option>
            </select>
          </label>
        </div>
      </div>

      <div className="catalog-heading">
        <h2>Instances</h2>
        <span role="status">
          {visible.length} of {instances.length}
        </span>
        {hasFilters && (
          <button className="flint-action catalog-reset" onClick={clearFilters}>
            Clear filters
          </button>
        )}

        <div className="ml-auto flex items-center gap-2">
          <div className="view-toggle" role="group" aria-label="Library layout">
            <button type="button" aria-pressed={libraryView === 'grid'} onClick={() => onChangeLibraryView('grid')}>
              <Icon name="grid" className="h-3.5 w-3.5" />
              Grid
            </button>
            <button type="button" aria-pressed={libraryView === 'list'} onClick={() => onChangeLibraryView('list')}>
              <Icon name="layers" className="h-3.5 w-3.5" />
              List
            </button>
          </div>
          <button type="button" onClick={onCreateInstance} className="flint-action text-[var(--gold-bright)]">
            <Icon name="plus" className="h-4 w-4" />
            <span>New instance</span>
          </button>
        </div>
      </div>

      {!visible.length ? (
        <div className="pack-empty">
          <Icon name="search" />
          <h3>No matching instances</h3>
          <p>Try a different search term or clear your active filters.</p>
          <button type="button" className="flint-action" onClick={clearFilters}>
            Clear filters
          </button>
        </div>
      ) : libraryView === 'grid' ? (
        <InstanceGrid
          instances={visible}
          selectedId={selectedId}
          globalMemory={globalMemory}
          canDelete={instances.length > 1}
          onSelect={onSelectInstance}
          onLaunch={onLaunchInstance}
          onEdit={onEditInstance}
          onDuplicate={onDuplicateInstance}
          onDelete={onDeleteInstance}
        />
      ) : (
        <div className="library-table">
          <div className="library-table-head" aria-hidden="true">
            <span>Instance</span>
            <span className="library-group">Group</span>
            <span className="library-memory">Memory</span>
            <span>Actions</span>
          </div>
          {visible.map(item => (
            <InstanceRow
              key={item.id}
              item={item}
              current={selectedId === item.id}
              memory={globalMemory}
              canDelete={instances.length > 1}
              select={() => onSelectInstance(item.id)}
              play={() => onLaunchInstance(item.id)}
              edit={() => onEditInstance(item.id)}
              duplicate={() => onDuplicateInstance(item)}
              remove={() => onDeleteInstance(item)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
