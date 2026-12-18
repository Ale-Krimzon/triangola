// Lezione 19.4 · Missione «Ti mando le coordinate» (in coppia)
// La carta del navigatore ha il reticolato con le coordinate UTM, ma la bandiera NON c'è: le sue coordinate le
// ha l'esploratore. Le detta al navigatore, che la trova sul reticolato, la segna e guida l'esploratore fin lì.
import {missioneCampo} from "./campo-missione.js";
import {mil} from "./19-comune.js";

export const avvia = (el, api) => missioneCampo(el, api, {prefisso: "19.4.m1", ruotata: false, densita: .14, lontana: 6, utm: true, titolo: "Ti mando le coordinate",
  cartaNav: {bandiera: false, segnaBandiera: true},
  istruzioniNav: "Sulla tua carta la bandiera <b>non c'è</b>: le sue coordinate UTM le ha l'esploratore. Fattele dettare, trova il punto sul reticolato (una riga ogni 100 m; i numeri blu ai bordi sono scritti una riga sì e una no) e segnalo con «🚩 Segna la bandiera». Poi con il goniometro dal pallino blu (dove parte l'esploratore) alla tua bandiera: azimut e metri.",
  istruzioniEsp: (campo, utm) => `Il capo ti ha mandato le coordinate della bandiera. <b>Dettale al navigatore</b>, cifra per cifra:
    <span class="gps-coord" style="display:block"><span class="gps-grande">E ${mil(utm.e0 + campo.bandiera.x)}<br>N ${mil(utm.n0 + campo.bandiera.y)}</span><span class="hint">UTM fuso ${utm.fuso} · WGS84</span></span>
    Prima la E (Est), poi la N (Nord). Poi il navigatore ti dice azimut e metri.`});
