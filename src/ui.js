import { CARGOS, STATIONS, MAPS, MAP_ID, NAME, VIEW } from './core/map.js';
import { AT_STATION, WAIT_SIGNAL, HELD } from './core/sim.js';

const $ = s => document.querySelector(s);
// Escreve só se mudou: atribuir o mesmo valor também faz o navegador trabalhar.
const press = (el, on) => { const v = String(on); if (el.getAttribute('aria-pressed') !== v) el.setAttribute('aria-pressed', v); };
export const write = (el, text) => { if (el.textContent !== text) el.textContent = text; };

/** A aba e as seções lembram se estavam abertas. No celular a aba começa fechada, para o mapa aparecer. */
function createPanel() {
  const box = $('#controles'), tab = $('#aba'), sections = [...box.querySelectorAll('details')];
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem('controles')); } catch {} // armazenamento bloqueado ou valor estranho
  const show = on => { tab.setAttribute('aria-expanded', on); box.classList.toggle('fechada', !on); };
  const save = () => { try { localStorage.setItem('controles', JSON.stringify({ aba: tab.getAttribute('aria-expanded') === 'true', abertas: sections.filter(d => d.open).map(d => d.id) })); } catch {} };
  show(saved?.aba ?? innerWidth > 760);
  if (Array.isArray(saved?.abertas)) for (const d of sections) d.open = saved.abertas.includes(d.id);
  tab.onclick = () => { show(tab.getAttribute('aria-expanded') !== 'true'); save(); };
  for (const d of sections) d.addEventListener('toggle', save);
}
/** Ondas e velocidade da água; o meio de cada barra é o normal do estilo. */
function createSea(params) {
  const waves = $('#ondas'), pace = $('#passo'), calm = { ondas: params.ondas, espuma: params.espuma };
  const apply = () => {
    const k = waves.value / 50; params.ondas = calm.ondas * k; params.espuma = calm.espuma * (0.4 + 0.6 * k); params.passo = pace.value / 100;
    write($('#mar'), +pace.value === 0 ? 'parada' : k < 0.5 ? 'calma' : k > 1.4 ? 'agitada' : 'normal');
  };
  waves.value = 50; pace.value = 100; waves.oninput = pace.oninput = apply; apply();
}

/** Barra de horário. hour começa em start; o dia inteiro passa em DAY segundos, se nada estiver segurando a barra. */
const DAY = 360;
export function createTime(start, playing = true) {
  const bar = $('#hora'), play = $('#passar'), label = $('#relogio');
  let held = false, shown = -1;
  const time = { hour: start, playing, update(dt) {
    if (time.playing && !held) time.hour = (time.hour + dt * 24 / DAY) % 24;
    const minute = Math.floor(time.hour * 60);
    if (minute === shown) return;
    shown = minute;
    if (!held) bar.value = time.hour;
    const text = `${Math.floor(minute / 60)}h${String(minute % 60).padStart(2, '0')}`;
    write(label, text);
    bar.setAttribute('aria-valuetext', text);
  } };
  bar.value = start;
  press(play, playing);
  play.onclick = () => { time.playing = !time.playing; press(play, time.playing); };
  bar.oninput = () => { time.hour = +bar.value; };
  bar.onpointerdown = () => { held = true; };
  for (const end of ['pointerup', 'pointercancel']) addEventListener(end, () => { held = false; });
  return time;
}

export function createUI(sim, view, ride, water) {
  createPanel(); createSea(water);
  let sel = 0, lastStatus = '';
  const tabs = $('#trens'), cargo = $('#cargas'), go = $('#partir'), speed = $('#vel'), follow = $('#seguir'), auto = $('#auto'), status = $('#estado'), cabin = $('#cabine');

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
    write($('#qual'), t.spec.name);
    $('#carga').hidden = !t.spec.wagons; // trem de passageiros não leva carga
    [...cargo.children].forEach((b, i) => press(b, i === t.wanted));
    write(go, t.go ? 'Parar' : 'Partir');
    go.classList.toggle('on', !t.go);
    speed.value = t.throttle * 100;
    press(follow, view.follow >= 0);
    auto.checked = sim.auto;
  }
  function select(i) { sel = i; if (ride.on) ride.enter(i); if (view.follow >= 0) view.follow = i; refresh(); }
  /** Entra na cabine do trem escolhido, ou sai e continua seguindo o trem de fora. */
  function setCabin(on) {
    if (on) ride.enter(sel); else ride.leave();
    write(cabin, on ? 'Sair da cabine' : 'Entrar na cabine');
    setFollow(true);
  }
  cabin.onclick = () => setCabin(!ride.on);
  $('#lado').onclick = () => ride.swap();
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
  // Trocar um não desfaz o outro.
  const reopen = (key, value) => { const q = new URLSearchParams(location.search); q.set(key, value); location.search = q; };
  $('#mapa').onchange = e => reopen('mapa', e.target.value);
  document.title = NAME;
  write($('#onde'), NAME);
  $('#mais').onclick = () => view.zoom(0.7);
  $('#menos').onclick = () => view.zoom(1.4);
  addEventListener('keydown', e => {
    if (e.repeat || e.ctrlKey || e.metaKey) return;
    const n = Number(e.key);
    if (n >= 1 && n <= sim.trains.length) { select(n - 1); setFollow(true); }
    else if (e.code === 'Space' && !e.target.closest('button,input,select,summary')) { e.preventDefault(); toggleGo(); }
    else if (e.code === 'KeyC') setCabin(!ride.on);
    else if (e.code === 'Escape' && ride.on) setCabin(false);
    else if (e.code === 'KeyF' && !ride.on) setFollow(view.follow < 0);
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
