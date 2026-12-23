import { CARGOS, STATIONS, MAPS, MAP_ID, NAME, VIEW } from './core/map.js';
import { AT_STATION, WAIT_SIGNAL, HELD } from './core/sim.js';

const $ = s => document.querySelector(s);
// Escreve só se mudou: atribuir o mesmo valor também faz o navegador trabalhar.
const press = (el, on) => { const v = String(on); if (el.getAttribute('aria-pressed') !== v) el.setAttribute('aria-pressed', v); };
export const write = (el, text) => { if (el.textContent !== text) el.textContent = text; };

export function createUI(sim, view) {
  let sel = 0, lastStatus = '';
  const tabs = $('#trens'), cargo = $('#cargas'), go = $('#partir'), speed = $('#vel'), follow = $('#seguir'), auto = $('#auto'), status = $('#estado');

  sim.trains.forEach((t, i) => {
    const b = document.createElement('button');
    b.innerHTML = `<i style="background:#${t.spec.color.toString(16).padStart(6, '0')}">${t.spec.number}</i>${t.spec.name}`;
    b.onclick = () => { select(i); setFollow(true); };
    tabs.append(b);
  });
  CARGOS.forEach((c, i) => {
    const b = document.createElement('button');
    b.textContent = c.name;
    b.onclick = () => { sim.trains[sel].wanted = i; refresh(); };
    cargo.append(b);
  });

  function refresh() {
    const t = sim.trains[sel];
    [...tabs.children].forEach((b, i) => press(b, i === sel));
    [...cargo.children].forEach((b, i) => press(b, i === t.wanted));
    write(go, t.go ? 'Parar' : 'Partir');
    go.classList.toggle('on', !t.go);
    speed.value = t.throttle * 100;
    press(follow, view.follow >= 0);
    auto.checked = sim.auto;
  }
  function select(i) { sel = i; if (view.follow >= 0) view.follow = i; refresh(); }
  function setFollow(on) {
    view.follow = on ? sel : -1;
    if (on && view.tSize > 60) view.tSize = 38;
    refresh();
  }
  const toggleGo = () => { sim.trains[sel].go = !sim.trains[sel].go; refresh(); };
  go.onclick = toggleGo;
  speed.oninput = () => { sim.trains[sel].throttle = speed.value / 100; };
  follow.onclick = () => setFollow(view.follow < 0);
  auto.onchange = () => { sim.auto = auto.checked; };
  $('#ilha').onclick = () => { view.follow = -1; view.x = VIEW.x; view.y = 2; view.z = VIEW.z; view.tSize = VIEW.size; refresh(); };
  for (const [id, m] of Object.entries(MAPS)) $('#mapa').add(new Option(m.NAME, id, false, id === MAP_ID));
  $('#mapa').onchange = e => { location.search = '?mapa=' + e.target.value; };
  document.title = NAME;
  $('#mais').onclick = () => view.zoom(0.7);
  $('#menos').onclick = () => view.zoom(1.4);
  addEventListener('keydown', e => {
    if (e.repeat || e.ctrlKey || e.metaKey) return;
    const n = Number(e.key);
    if (n >= 1 && n <= sim.trains.length) { select(n - 1); setFollow(true); }
    else if (e.code === 'Space' && !e.target.closest('button,input')) { e.preventDefault(); toggleGo(); }
    else if (e.code === 'KeyF') setFollow(view.follow < 0);
  });

  let toastTimer = 0;
  refresh();
  return {
    pick(i) { select(i); setFollow(true); },
    toast(text) {
      const t = $('#aviso');
      t.textContent = text; t.classList.add('on');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => t.classList.remove('on'), 2200);
    },
    // Chamado poucas vezes por segundo; só toca no DOM quando o texto muda.
    tick() {
      const t = sim.trains[sel], e = sim.edges[t.path[0]];
      let s;
      if (t.state === AT_STATION) s = `Em ${STATIONS[e.station].name}` + (t.cargo !== t.wanted || (t.cargo && t.load < 1) ? ', carregando' : ', embarque');
      else if (t.state === HELD) s = 'Parado por você';
      else if (t.state === WAIT_SIGNAL) s = 'Aguardando o sinal abrir';
      else s = `Em viagem, ${Math.round(t.v * 6)} km/h`;
      if (t.state !== AT_STATION && t.cargo !== t.wanted) s += '. Troca a carga na próxima estação';
      if (s !== lastStatus) status.textContent = lastStatus = s;
      if ((follow.getAttribute('aria-pressed') === 'true') !== (view.follow >= 0)) press(follow, view.follow >= 0);
    },
  };
}
