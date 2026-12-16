// Tastierino numerico, per scrivere un azimut (3 cifre) o una distanza in metri.
//
//   tastierino(el, {cifre, unita, onInvio})
//     cifre    quante cifre al massimo (3 per l'azimut: 045)
//     unita    testo dopo il numero sul display ("°", " m", " cm")
//     tre      true: il display mostra sempre 3 cifre con gli zeri davanti (azimut)
//     onInvio(numero, testo)   quando si preme OK
//   restituisce {svuota(), blocca(si)}

export function tastierino(el, {cifre = 3, unita = "", tre = false, virgola = false, onInvio}){
  let testo = "";
  el.innerHTML = `<div class="tastierino">
      <div class="display" aria-live="polite"></div>
      <div class="tasti-numeri">
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button class="btn tasto" data-n="${n}">${n}</button>`).join("")}
        ${virgola ? `<button class="btn tasto" data-n=",">,</button>` : `<button class="btn tasto" data-x="canc" aria-label="Cancella">⌫</button>`}
        <button class="btn tasto" data-n="0">0</button>
        <button class="btn tasto primario" data-x="ok">OK</button>
        ${virgola ? `<button class="btn tasto largo" data-x="canc" aria-label="Cancella">⌫ cancella</button>` : ""}
      </div>
    </div>`;
  const display = el.querySelector(".display");
  const mostra = () => {
    const t = tre ? testo.padStart(3, "0") : (testo || "0");
    display.innerHTML = `<span class="${testo ? "" : "vuoto"}">${t}</span>${unita}`;
  };
  el.querySelectorAll("[data-n]").forEach(b => b.onclick = () => {
    const n = b.dataset.n;
    if (n === "," && (testo.includes(",") || !testo)) return;
    if (testo.replace(",", "").length >= cifre) return;
    testo = testo === "0" && n !== "," ? n : testo + n;
    mostra();
  });
  el.querySelector('[data-x="canc"]').onclick = () => { testo = testo.slice(0, -1); mostra(); };
  el.querySelector('[data-x="ok"]').onclick = () => {
    if (!testo) return;
    const t = tre ? testo.padStart(3, "0") : testo;
    onInvio(Number(testo.replace(",", ".")), t);
  };
  mostra();
  return {
    svuota(){ testo = ""; mostra(); },
    blocca(si){ el.querySelectorAll("button").forEach(b => b.disabled = si); },
  };
}
