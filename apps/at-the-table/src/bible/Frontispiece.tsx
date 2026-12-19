import {WindowArt} from '../WindowArt';

export default function Frontispiece() {
  return (
    <div className="scripture-triptych" aria-hidden="true">
      <WindowArt id="first" decorative/>
      <WindowArt id="scripture" decorative/>
      <WindowArt id="second" decorative/>
    </div>
  );
}
