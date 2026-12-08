import Sewn from '../components/Sewn';
import StitchLink from '../components/StitchLink';
import Defs from '../components/kantha/Defs';
import { Camera } from '../components/kantha/Motifs';

export default function Photography() {
  return (
    <main className="stub">
      <Defs />
      <div className="swatch swatch-cream">
        <Sewn viewBox="-20 -40 260 230" duration={2.8} needle={1.15} eager>
          <Camera />
        </Sewn>
      </div>
      <h1>Under maintenance</h1>
      <StitchLink href="/">Home</StitchLink>
    </main>
  );
}
