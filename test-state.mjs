// test-state.mjs — drives the shipped escape-state.js rules headlessly.
// Run: node test-state.mjs   (exit 1 on any failure)
// The shipped rules are a classic script (file:// safe); load it the way
// the browser does and take its globals.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
vm.runInThisContext(readFileSync(new URL('./game/src/escape-state.js', import.meta.url), 'utf8'));
const {
  createObservatory, signalHer, readCircles, keypadDigit, keypadCommit,
  turnDial, setDial, signalMatch, signalRimDigit, crankDynamo,
  turnBothKeys, askHint, tickObservatory, decisionCards, inventoryOf,
} = globalThis;

let pass = 0, fail = 0;
function check(name, cond) {
  if (cond) { pass++; console.log('PASS', name); }
  else { fail++; console.log('FAIL', name); }
}
function typeCode(s, code) { for (const d of code) keypadDigit(s, Number(d)); return keypadCommit(s); }

// priced choice 1a: signal her costs lamp, reveals star 4
let s = createObservatory();
check('start comet 10:00 lamp 3', s.comet === 600 && s.lamp === 3);
check('signal her reveals, lamp 2', signalHer(s).ok && s.revealed && s.lamp === 2 && s.hasCorner);
check('signal her twice refused', !signalHer(s).ok && s.lamp === 2);

// priced choice 1b: read circles costs 1:00, keeps lamp
s = createObservatory();
check('read circles -60s lamp kept', readCircles(s).ok && s.comet === 540 && s.lamp === 3 && s.revealed);

// lock 1: wrong keypad alarms -0:30, right code opens with key + crank
s = createObservatory(); signalHer(s);
check('wrong code 123 alarms', !typeCode(s, '123').ok && s.alarms === 1 && s.comet === 570 && !s.cabinetOpen);
check('short code refused free', (keypadDigit(s, 4), !keypadCommit(s).ok && s.comet === 570));
s.entry = '';
check('431 opens cabinet', typeCode(s, '431').ok && s.cabinetOpen && s.hasInsideKey && s.hasCrank && s.stage === 'dial');

// lock 2: wrong dial jams, AZ 7 matches and turns the dome
s.lamp = 3; setDial(s, 5);
check('match at 5 jams -0:30 lamp-1', !signalMatch(s).ok && s.lamp === 2 && s.stage === 'dial');
setDial(s, 7);
check('match at 7 turns dome, rim stage', signalMatch(s).ok && s.domeTurned && s.herDial === 7 && s.stage === 'rim' && s.lamp === 1);

// rim digits in order, wrong digit refused with price, crank refills lamp
setDial(s, 2);
check('rim wrong digit 2 first alarms', !signalRimDigit(s).ok && s.rimSent === 0 && s.lamp === 0);
check('crank +1 lamp -0:30', crankDynamo(s).ok && s.lamp === 1);
setDial(s, 5);
check('rim 5 sent', signalRimDigit(s).ok && s.rimSent === 1 && s.lamp === 0);
crankDynamo(s); setDial(s, 2);
check('rim 2 sent', signalRimDigit(s).ok && s.rimSent === 2);
crankDynamo(s); setDial(s, 8);
check('rim 8 opens wall box, outside key', signalRimDigit(s).ok && s.hasOutsideKey && s.stage === 'door');

// lock 3: dark lamp cannot turn, crank then counted turn wins with grade
check('turn with dark lamp refused', !turnBothKeys(s).ok && s.stage === 'door');
crankDynamo(s);
check('both keys turn together, won', turnBothKeys(s).ok && s.stage === 'won' && s.keysTurned);
check('grade A/B/C assigned', ['A', 'B', 'C'].includes(s.grade));

// no-crank / full-lamp guards, no dead end
s = createObservatory();
check('crank without handle refused', !crankDynamo(s).ok);
s.hasCrank = true;
check('crank at full lamp refused free', !crankDynamo(s).ok && s.comet === 600);

// hint only once stalled, deepening steps
s = createObservatory();
check('hint before stall refused', !askHint(s).ok);
tickObservatory(s, 61);
check('hint after 60s stall', askHint(s).ok && /Chalk/.test(s.message));
check('hint deepens', askHint(s).ok && s.hintLevel === 2);

// comet clock loses at zero; win freezes the clock
s = createObservatory(); tickObservatory(s, 601);
check('comet zero seals dome', s.stage === 'lost' && s.comet === 0);

// cards always priced; inventory fills as you find things
s = createObservatory();
check('chart cards priced', decisionCards(s).every((c) => c.price.length > 0));
check('start inventory 3 held', inventoryOf(s).length === 3);
signalHer(s); typeCode(s, '431');
check('inventory grows to 6', inventoryOf(s).length === 6);
check('dial wraps 9->0', (setDial(s, 9), turnDial(s, 1), s.dial === 0));

console.log(`\n${pass}/${pass + fail} PASS`);
process.exit(fail ? 1 : 0);
