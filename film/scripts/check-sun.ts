/** Confirms the film's sun model is the site's, at the times named in the brief. */
import { sunState as film } from '../src/lib/sun';
import { sunState as site } from '../../src/lib/sun';

for (const [label, minutes] of [['08:00', 480], ['12:00', 720], ['17:00', 1020]] as const) {
  const a = film(minutes);
  const same = JSON.stringify(a) === JSON.stringify(site(minutes));
  console.log(`${label}  ceiling beam ${a.angle.toFixed(1)} deg from vertical, wall beam elevation ${a.wallElevation.toFixed(1)} deg, colour ${a.color}  ${same ? 'matches site' : 'DIFFERS FROM SITE'}`);
  if (!same) process.exitCode = 1;
}
