import type { Instance } from '../../../../types/launcher';
import { memoryLabel } from '../../../../utils/format';
import { Icon } from '../../../Shared/Icon';
import { InstanceArtwork } from '../../../Shared/InstanceArtwork';
import { InstanceEmblem } from '../../../Shared/InstanceEmblem';

interface ActiveStageProps {
  instance: Instance;
  launchMemory: number;
  onOpenEditor: (id: string, tab?: string) => void;
}

export function ActiveStage({ instance, launchMemory, onOpenEditor }: ActiveStageProps) {
  return (
    <section className="active-stage" aria-labelledby="active-stage-heading">
      <InstanceArtwork kind={instance.kind} backdrop={instance.backdrop} className="active-stage-art" />
      <div className="active-stage-scrim" aria-hidden="true" />

      <div className="active-stage-inner">
        <div className="active-stage-main">
          <span className="active-stage-emblem">
            <InstanceEmblem kind={instance.kind} className="h-10 w-10" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="active-stage-kicker">Armed in launch bar · {instance.group}</p>
            <h2 id="active-stage-heading" className="active-stage-title">
              {instance.name}
            </h2>
            <p className="active-stage-specs">
              <span>
                {instance.loader} {instance.version}
              </span>
              <span aria-hidden="true">·</span>
              <span>{memoryLabel(launchMemory)} RAM</span>
              {instance.mods > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{instance.mods} mods</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>Played {instance.last}</span>
            </p>
          </div>
        </div>

        <div className="active-stage-tools">
          <button type="button" onClick={() => onOpenEditor(instance.id, 'Mods & packs')} className="flint-action">
            <Icon name="box" className="h-3.5 w-3.5" />
            <span>Mods</span>
          </button>
          <button type="button" onClick={() => onOpenEditor(instance.id, 'Worlds & files')} className="flint-action">
            <Icon name="folder" className="h-3.5 w-3.5" />
            <span>Worlds</span>
          </button>
          <button type="button" onClick={() => onOpenEditor(instance.id)} className="flint-action">
            <Icon name="sliders" className="h-3.5 w-3.5" />
            <span>Configure</span>
          </button>
        </div>
      </div>
    </section>
  );
}
