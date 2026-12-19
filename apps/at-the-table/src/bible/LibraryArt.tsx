import {WindowArt} from '../WindowArt';
import type {ShelfId} from './content';

const windows = {
  law:'moses', history:'ruth', wisdom:'psalm', major:'first', minor:'jonah',
  gospels:'acclamation', acts:'pentecost', letters:'second', revelation:'lamb',
} satisfies Record<ShelfId, string>;

export function LibraryArt({shelf,lazy=false}:{shelf?:ShelfId;lazy?:boolean}) {
  return (
    <span className="family-window" aria-hidden="true">
      <WindowArt id={shelf ? windows[shelf] : 'scripture'} decorative sizes="106px" lazy={lazy}/>
    </span>
  );
}
