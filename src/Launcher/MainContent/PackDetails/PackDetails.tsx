import type { CreateModpackInstancePayload, ModpackSelection } from '../../../types/launcher';
import { Modal } from '../../Shared/Modal';
import { CurseForgePackDetails } from './CurseForgePackDetails';
import { ModrinthPackDetails } from './ModrinthPackDetails';

interface PackDetailsProps {
  selection: ModpackSelection;
  onClose: () => void;
  onDownloaded: (pack: string, file: string) => void;
  onCreateInstance: (payload: CreateModpackInstancePayload) => void;
}

export function PackDetails({
  selection,
  onClose,
  onDownloaded,
  onCreateInstance,
}: PackDetailsProps) {
  const title = selection.source === 'modrinth' ? selection.pack.title : selection.pack.name;

  return (
    <Modal title={title} close={onClose}>
      {selection.source === 'curseforge' ? (
        <CurseForgePackDetails
          pack={selection.pack}
          filters={selection.filters}
          onDownloaded={onDownloaded}
          onCreateInstance={onCreateInstance}
        />
      ) : (
        <ModrinthPackDetails
          pack={selection.pack}
          filters={selection.filters}
          onDownloaded={onDownloaded}
          onCreateInstance={onCreateInstance}
        />
      )}
    </Modal>
  );
}
