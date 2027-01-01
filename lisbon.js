// Estimate the sun's altitude in Lisbon from UTC, independent of the visitor's
// clock settings. NOAA solar equations: https://gml.noaa.gov/grad/solcalc/solareqns.PDF
function lisbonSky(now) {
  const rad = Math.PI / 180;
  const latitude = 38.72 * rad;
  const longitude = -9.14;
  const year = now.getUTCFullYear();
  const start = Date.UTC(year, 0, 1);
  const fraction = (now - start) / (Date.UTC(year + 1, 0, 1) - start);
  const angle = 2 * Math.PI * fraction;
  const { cos, sin } = Math;
  const correction = 229.18 * (0.000075 + 0.001868 * cos(angle) - 0.032077 * sin(angle)
    - 0.014615 * cos(2 * angle) - 0.040849 * sin(2 * angle));
  const declination = 0.006918 - 0.399912 * cos(angle) + 0.070257 * sin(angle)
    - 0.006758 * cos(2 * angle) + 0.000907 * sin(2 * angle)
    - 0.002697 * cos(3 * angle) + 0.00148 * sin(3 * angle);
  const minutes = now.getUTCHours() * 60 + now.getUTCMinutes() + correction + 4 * longitude;
  const hourAngle = (minutes / 4 - 180) * rad;
  const altitude = Math.asin(sin(latitude) * sin(declination)
    + cos(latitude) * cos(declination) * cos(hourAngle)) / rad;

  if (altitude < -6) return 'night';
  if (altitude > 10) return 'day';
  return hourAngle < 0 ? 'dawn' : 'sunset';
}

function updateSky() {
  document.body.dataset.sky = lisbonSky(new Date());
}

updateSky();
setInterval(updateSky, 60000);
document.addEventListener('visibilitychange', updateSky);

const coffee = document.querySelector('.coffee');
const tram = document.querySelector('.tram');
if (coffee) {
  coffee.hidden = false;
  coffee.addEventListener('click', () => {
    coffee.classList.add('steaming');
  });
  coffee.addEventListener('animationend', () => coffee.classList.remove('steaming'));
}

// A single, short metal bell strike. Only create audio after a user gesture.
let audio;
function ringBell() {
  audio ??= new AudioContext();
  if (audio.state === 'suspended') audio.resume();
  const start = audio.currentTime;
  for (const [frequency, level] of [[880, 0.07], [1765, 0.035], [2380, 0.018]]) {
    const tone = audio.createOscillator();
    const envelope = audio.createGain();
    tone.frequency.value = frequency;
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(level, start + 0.006);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + 1.15);
    tone.connect(envelope).connect(audio.destination);
    tone.start(start);
    tone.stop(start + 1.2);
  }
}

if (tram && window.AudioContext) {
  tram.disabled = false;
  tram.addEventListener('click', ringBell);
}
