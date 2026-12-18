// Declinazione magnetica con il World Magnetic Model 2025 (WMM2025), valido dal 2025 al 2029 compreso.
// Il WMM è il modello ufficiale del campo magnetico terrestre di NOAA/NCEI (USA) e BGS (Regno Unito): i suoi
// coefficienti sono di pubblico dominio. Qui sono i coefficienti fino al grado 12 e la formula standard (armoniche
// sferiche), calcolati sul telefono, senza internet.
//   declinazione(lat, lon, {anno, quota}) → {gradi, variazioneAnnua}   (gradi Est positivi, variazione in gradi/anno)
// Precisione: di solito qualche decimo di grado. Non conosce le anomalie locali (rocce, ferro, linee elettriche).

export const EPOCA = 2025.0, VALIDO_FINO = 2030.0;

// coefficienti di Gauss g, h (nT) e la loro variazione annua (nT/anno), indice [n][m]
const gnmWmm = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [-29351.8, -1410.8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [-2556.6, 2951.1, 1649.3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [1361.0, -2404.1, 1243.8, 453.6, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [895.0, 799.5, 55.7, -281.1, 12.1, 0, 0, 0, 0, 0, 0, 0, 0],
  [-233.2, 368.9, 187.2, -138.7, -142.0, 20.9, 0, 0, 0, 0, 0, 0, 0],
  [64.4, 63.8, 76.9, -115.7, -40.9, 14.9, -60.7, 0, 0, 0, 0, 0, 0],
  [79.5, -77.0, -8.8, 59.3, 15.8, 2.5, -11.1, 14.2, 0, 0, 0, 0, 0],
  [23.2, 10.8, -17.5, 2.0, -21.7, 16.9, 15.0, -16.8, 0.9, 0, 0, 0, 0],
  [4.6, 7.8, 3.0, -0.2, -2.5, -13.1, 2.4, 8.6, -8.7, -12.9, 0, 0, 0],
  [-1.3, -6.4, 0.2, 2.0, -1.0, -0.6, -0.9, 1.5, 0.9, -2.7, -3.9, 0, 0],
  [2.9, -1.5, -2.5, 2.4, -0.6, -0.1, -0.6, -0.1, 1.1, -1.0, -0.2, 2.6, 0],
  [-2.0, -0.2, 0.3, 1.2, -1.3, 0.6, 0.6, 0.5, -0.1, -0.4, -0.2, -1.3, -0.7]
];

const hnmWmm = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 4545.4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, -3133.6, -815.1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, -56.6, 237.5, -549.5, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 278.6, -133.9, 212.0, -375.6, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 45.4, 220.2, -122.9, 43.0, 106.1, 0, 0, 0, 0, 0, 0, 0],
  [0, -18.4, 16.8, 48.8, -59.8, 10.9, 72.7, 0, 0, 0, 0, 0, 0],
  [0, -48.9, -14.4, -1.0, 23.4, -7.4, -25.1, -2.3, 0, 0, 0, 0, 0],
  [0, 7.1, -12.6, 11.4, -9.7, 12.7, 0.7, -5.2, 3.9, 0, 0, 0, 0],
  [0, -24.8, 12.2, 8.3, -3.3, -5.2, 7.2, -0.6, 0.8, 10.0, 0, 0, 0],
  [0, 3.3, 0.0, 2.4, 5.3, -9.1, 0.4, -4.2, -3.8, 0.9, -9.1, 0, 0],
  [0, 0, 2.9, -0.6, 0.2, 0.5, -0.3, -1.2, -1.7, -2.9, -1.8, -2.3, 0],
  [0, -1.3, 0.7, 1.0, -1.4, 0.0, 0.6, -0.1, 0.8, 0.1, -1.0, 0.1, 0.2]
];

const gtnmWmm = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [12.0, 9.7, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [-11.6, -5.2, -8.0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [-1.3, -4.2, 0.4, -15.6, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [-1.6, -2.4, -6.0, 5.6, -7.0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0.6, 1.4, 0.0, 0.6, 2.2, 0.9, 0, 0, 0, 0, 0, 0, 0],
  [-0.2, -0.4, 0.9, 1.2, -0.9, 0.3, 0.9, 0, 0, 0, 0, 0, 0],
  [-0, -0.1, -0.1, 0.5, -0.1, -0.8, -0.8, 0.8, 0, 0, 0, 0, 0],
  [-0.1, 0.2, 0.0, 0.5, -0.1, 0.3, 0.2, -0, 0.2, 0, 0, 0, 0],
  [-0, -0.1, 0.1, 0.3, -0.3, 0, 0.3, -0.1, 0.1, -0.1, 0, 0, 0],
  [0.1, 0.0, 0.1, 0.1, -0, -0.3, 0, -0.1, -0.1, -0, -0, 0, 0],
  [0, -0, 0, 0, 0, -0.1, 0, -0, -0.1, -0.1, -0.1, -0.1, 0],
  [0, 0, -0, -0, -0, -0, 0.1, -0, 0, 0, -0.1, -0, -0.1]
];

const htnmWmm = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, -21.5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, -27.7, -12.1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 4.0, -0.3, -4.1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, -1.1, 4.1, 1.6, -4.4, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, -0.5, 2.2, 0.4, 1.7, 1.9, 0, 0, 0, 0, 0, 0, 0],
  [0, 0.3, -1.6, -0.4, 0.9, 0.7, 0.9, 0, 0, 0, 0, 0, 0],
  [0, 0.6, 0.5, -0.8, 0.0, -1.0, 0.6, -0.2, 0, 0, 0, 0, 0],
  [0, -0.2, 0.5, -0.4, 0.4, -0.5, -0.6, 0.3, 0.2, 0, 0, 0, 0],
  [0, -0.3, 0.3, -0.3, 0.3, 0.2, -0.1, -0.2, 0.4, 0.1, 0, 0, 0],
  [0, 0, -0, -0.2, 0.1, -0.1, 0.1, 0.0, -0.1, 0.2, -0, 0, 0],
  [0, -0, 0.1, -0, 0.1, -0, -0, 0.1, -0, 0, 0, 0, 0],
  [0, -0, 0, -0.1, 0.1, -0, -0, -0, 0, -0, -0, 0, -0.1]
];

const N = 12, A = 6371.2; // grado massimo, raggio di riferimento (km)
const WGS_A = 6378.137, WGS_F = 1 / 298.257223563, WGS_B = WGS_A * (1 - WGS_F);

// componenti del campo (X nord, Y est) in un punto e a una data
function campo(lat, lon, anno, quotaKm) {
  const dt = anno - EPOCA;
  const φ = (lat * Math.PI) / 180, λ = (lon * Math.PI) / 180;
  // da coordinate geodetiche (sull'ellissoide WGS84) a geocentriche
  const e2 = 1 - (WGS_B * WGS_B) / (WGS_A * WGS_A);
  const Rc = WGS_A / Math.sqrt(1 - e2 * Math.sin(φ) ** 2);
  const p = (Rc + quotaKm) * Math.cos(φ), z = (Rc * (1 - e2) + quotaKm) * Math.sin(φ);
  const r = Math.hypot(p, z), φc = Math.asin(z / r);
  // funzioni di Legendre associate, semi-normalizzate di Schmidt, e loro derivate
  const s = Math.sin(φc), c = Math.cos(φc);
  const P = [], dP = [];
  for (let n = 0; n <= N; n++) { P.push(new Array(N + 1).fill(0)); dP.push(new Array(N + 1).fill(0)); }
  P[0][0] = 1;
  for (let n = 1; n <= N; n++)
    for (let m = 0; m <= n; m++) {
      if (n === m) {
        const k = n === 1 ? 1 : Math.sqrt((2 * n - 1) / (2 * n));
        P[n][m] = k * c * P[n - 1][m - 1];
        dP[n][m] = k * (c * dP[n - 1][m - 1] - s * P[n - 1][m - 1]);
      } else {
        const a = (2 * n - 1) / Math.sqrt(n * n - m * m), b = n - 1 >= m ? Math.sqrt(((n - 1) ** 2 - m * m) / (n * n - m * m)) : 0;
        P[n][m] = a * s * P[n - 1][m] - (n >= 2 ? b * P[n - 2][m] : 0);
        dP[n][m] = a * (s * dP[n - 1][m] + c * P[n - 1][m]) - (n >= 2 ? b * dP[n - 2][m] : 0);
      }
    }
  let Bx = 0, By = 0, Bz = 0;
  for (let n = 1; n <= N; n++) {
    const f = (A / r) ** (n + 2);
    for (let m = 0; m <= n; m++) {
      const g = gnmWmm[n][m] + dt * gtnmWmm[n][m], h = hnmWmm[n][m] + dt * htnmWmm[n][m];
      const cm = Math.cos(m * λ), sm = Math.sin(m * λ);
      Bx -= f * (g * cm + h * sm) * dP[n][m];
      By += f * m * (g * sm - h * cm) * P[n][m];
      Bz -= (n + 1) * f * (g * cm + h * sm) * P[n][m];
    }
  }
  By = c > 1e-12 ? By / c : By;
  // dal sistema geocentrico a quello geodetico: si gira di (latitudine geocentrica − geodetica)
  const ψ = φc - φ;
  const X = Bx * Math.cos(ψ) - Bz * Math.sin(ψ), Y = By;
  return { X, Y };
}

export function declinazione(lat, lon, { anno = annoDecimale(new Date()), quota = 0 } = {}) {
  const d = (a) => { const { X, Y } = campo(lat, lon, a, quota / 1000); return (Math.atan2(Y, X) * 180) / Math.PI; };
  const gradi = d(anno), variazioneAnnua = d(anno + 0.5) - d(anno - 0.5);
  return { gradi, variazioneAnnua, fuoriValidita: anno < EPOCA || anno >= VALIDO_FINO };
}

export function annoDecimale(data) {
  const a = data.getUTCFullYear(), inizio = Date.UTC(a, 0, 1), fine = Date.UTC(a + 1, 0, 1);
  return a + (data.getTime() - inizio) / (fine - inizio);
}
