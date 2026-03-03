document.addEventListener("DOMContentLoaded", () => {

  // ===== VARIABLES =====
  let histogramaChart, poligonoChart, ojivaChart, paretoChart;

  const datosInput = document.getElementById("datosInput");
  const datosMostrados = document.getElementById("datosMostrados");

  const mediaSpan = document.getElementById("media");
  const medianaSpan = document.getElementById("mediana");
  const modaSpan = document.getElementById("moda");
  const minSpan = document.getElementById("min");
  const maxSpan = document.getElementById("max");
  const rangoSpan = document.getElementById("rango");

  const btnCalcular = document.getElementById("btnCalcular");
  const btnAleatorios = document.getElementById("btnAleatorios");

  let datos = [];

  // ===== EVENTOS =====
  btnCalcular.addEventListener("click", leerDatos);
  btnAleatorios.addEventListener("click", generarAleatorios);

  function leerDatos() {
    datos = datosInput.value
      .split(",")
      .map(n => Number(n.trim()))
      .filter(n => !isNaN(n));

    if (datos.length < 20) {
      alert("Debes ingresar mínimo 20 datos");
      return;
    }

    procesarDatos();
  }

  function generarAleatorios() {
    datos = [];
    for (let i = 0; i < 20; i++) {
      datos.push(Math.floor(Math.random() * 100) + 1);
    }
    datosInput.value = datos.join(", ");
    procesarDatos();
  }

  // ===== PROCESO GENERAL =====
  function procesarDatos() {
    datosMostrados.textContent = "Datos: " + datos.join(", ");

    calcularEstadistica(datos);
    generarTablaFrecuencias(datos);

    const base = generarHistograma(datos);

    let acumulada = 0;
    const Fi = base.frecuencias.map(f => acumulada += f);

    generarPoligono(base.marcas, base.frecuencias);
    generarOjiva(base.clases, Fi);
    generarPareto(base.clases, base.frecuencias);
  }

  // ===== ESTADÍSTICA =====
  function calcularEstadistica(arr) {
    const ordenados = [...arr].sort((a, b) => a - b);
    const n = arr.length;

    const media = arr.reduce((a, b) => a + b, 0) / n;
    const mediana = n % 2 === 0
      ? (ordenados[n / 2 - 1] + ordenados[n / 2]) / 2
      : ordenados[Math.floor(n / 2)];

    const frec = {};
    arr.forEach(n => frec[n] = (frec[n] || 0) + 1);

    let moda = ordenados[0], maxF = 0;
    for (let n in frec) {
      if (frec[n] > maxF) {
        maxF = frec[n];
        moda = n;
      }
    }

    mediaSpan.textContent = media.toFixed(2);
    medianaSpan.textContent = mediana;
    modaSpan.textContent = moda;
    minSpan.textContent = ordenados[0];
    maxSpan.textContent = ordenados[ordenados.length - 1];
    rangoSpan.textContent = ordenados[ordenados.length - 1] - ordenados[0];
  }

  // ===== TABLA DE FRECUENCIAS (SIN CLASES) =====
  function generarTablaFrecuencias(arr) {
    const tabla = document.getElementById("tablaFrecuencias");
    tabla.innerHTML = "";

    const total = arr.length;
    const conteo = {};
    arr.forEach(n => conteo[n] = (conteo[n] || 0) + 1);

    const valores = Object.keys(conteo).map(Number).sort((a, b) => a - b);

    let Fi = 0, Fr = 0;

    valores.forEach(v => {
      const fi = conteo[v];
      const fr = fi / total;
      Fi += fi;
      Fr += fr;

      tabla.innerHTML += `
        <tr>
          <td>${v}</td>
          <td>${fi}</td>
          <td>${fr.toFixed(2)}</td>
          <td>${Fi}</td>
          <td>${Fr.toFixed(2)}</td>
        </tr>
      `;
    });
  }

  // ===== HISTOGRAMA (CLASES) =====
  function generarHistograma(arr) {
    const min = Math.min(...arr);
    const max = Math.max(...arr);
    const k = Math.round(Math.sqrt(arr.length));
    const amplitud = Math.ceil((max - min) / k);

    const clases = [];
    const marcas = [];
    const frecuencias = Array(k).fill(0);

    for (let i = 0; i < k; i++) {
      const desde = min + i * amplitud;
      const hasta = desde + amplitud;
      clases.push(`${desde} - ${hasta}`);
      marcas.push((desde + hasta) / 2);
    }

    arr.forEach(v => {
      const index = Math.min(Math.floor((v - min) / amplitud), k - 1);
      frecuencias[index]++;
    });

    if (histogramaChart) histogramaChart.destroy();

    histogramaChart = new Chart(histograma, {
      type: "bar",
      data: {
        labels: clases,
        datasets: [{
          label: "Frecuencia",
          data: frecuencias
        }]
      }
    });

    return { clases, marcas, frecuencias };
  }

  // ===== POLÍGONO =====
  function generarPoligono(marcas, fi) {
    if (poligonoChart) poligonoChart.destroy();

    poligonoChart = new Chart(poligono, {
      type: "line",
      data: {
        labels: marcas,
        datasets: [{
          label: "Frecuencia",
          data: fi,
          tension: 0,
          pointRadius: 4
        }]
      }
    });
  }

  // ===== OJIVA =====
  function generarOjiva(clases, Fi) {
    if (ojivaChart) ojivaChart.destroy();

    ojivaChart = new Chart(ojiva, {
      type: "line",
      data: {
        labels: clases,
        datasets: [{
          label: "Frecuencia acumulada",
          data: Fi,
          tension: 0.3
        }]
      }
    });
  }

  // ===== PARETO =====
  function generarPareto(clases, fi) {
    const orden = clases
      .map((c, i) => ({ c, f: fi[i] }))
      .sort((a, b) => b.f - a.f);

    if (paretoChart) paretoChart.destroy();

    paretoChart = new Chart(paretoCanvas, {
      type: "bar",
      data: {
        labels: orden.map(o => o.c),
        datasets: [{
          label: "Frecuencia",
          data: orden.map(o => o.f)
        }]
      }
    });
  }

});
// ================== CONJUNTOS ==================
const btnConjuntos = document.getElementById("btnConjuntos");
const resultadoConjuntos = document.getElementById("resultadoConjuntos");

btnConjuntos.addEventListener("click", () => {
  const A = document.getElementById("conjuntoA").value
    .split(",")
    .map(n => Number(n.trim()))
    .filter(n => !isNaN(n));

  const B = document.getElementById("conjuntoB").value
    .split(",")
    .map(n => Number(n.trim()))
    .filter(n => !isNaN(n));

  const setA = new Set(A);
  const setB = new Set(B);

  const union = [...new Set([...setA, ...setB])];
  const interseccion = [...setA].filter(x => setB.has(x));
  const diferenciaA = [...setA].filter(x => !setB.has(x));
  const diferenciaB = [...setB].filter(x => !setA.has(x));

  resultadoConjuntos.innerHTML = `
    <strong>Unión (A ∪ B):</strong> { ${union.join(", ")} }<br>
    <strong>Intersección (A ∩ B):</strong> { ${interseccion.join(", ")} }<br>
    <strong>Diferencia (A − B):</strong> { ${diferenciaA.join(", ")} }<br>
    <strong>Diferencia (B − A):</strong> { ${diferenciaB.join(", ")} }
  `;
});
// ================== PROBABILIDAD ==================
const btnProbabilidad = document.getElementById("btnProbabilidad");

btnProbabilidad.addEventListener("click", calcularProbabilidad);

function calcularProbabilidad() {
  const favorables = Number(document.getElementById("favorables").value);
  const posibles = Number(document.getElementById("posibles").value);
  const salida = document.getElementById("resultadoProbabilidad");

  // validaciones
  if (isNaN(favorables) || isNaN(posibles)) {
    salida.textContent = "Ingresa valores numéricos válidos.";
    return;
  }

  if (posibles <= 0) {
    salida.textContent = "Los casos posibles deben ser mayores que 0.";
    return;
  }

  if (favorables > posibles) {
    salida.textContent = "Los casos favorables no pueden ser mayores que los posibles.";
    return;
  }

  const prob = favorables / posibles;

  salida.innerHTML = `
    <strong>Resultado:</strong><br>
    P = ${favorables} / ${posibles}<br>
    P = ${prob.toFixed(4)}
  `;
}  
// ================== REGLA MULTIPLICATIVA ==================
const btnRegla = document.getElementById("btnRegla");

btnRegla.addEventListener("click", calcularRegla);

function calcularRegla() {
  const favA = Number(document.getElementById("favA").value);
  const posA = Number(document.getElementById("posA").value);
  const favB = Number(document.getElementById("favB").value);
  const posB = Number(document.getElementById("posB").value);

  const salida = document.getElementById("resultadoRegla");

  if ([favA, posA, favB, posB].some(n => isNaN(n))) {
    salida.textContent = "Ingresa todos los valores correctamente.";
    return;
  }

  if (posA <= 0 || posB <= 0) {
    salida.textContent = "Los casos posibles deben ser mayores que 0.";
    return;
  }

  if (favA > posA || favB > posB) {
    salida.textContent = "Los casos favorables no pueden ser mayores que los posibles.";
    return;
  }

  const pA = favA / posA;
  const pB = favB / posB;
  const pTotal = pA * pB;

  salida.innerHTML = `
    <strong>Resultado:</strong><br>
    P(A) = ${favA}/${posA} = ${pA.toFixed(4)}<br>
    P(B) = ${favB}/${posB} = ${pB.toFixed(4)}<br><br>
    <strong>P(A ∩ B) = P(A) × P(B)</strong><br>
    P = ${pTotal.toFixed(4)}
  `;
}
// ================== DIAGRAMA DE ÁRBOL ==================
const btnArbol = document.getElementById("btnArbol");
btnArbol.addEventListener("click", calcularArbol);

function calcularArbol() {
  const favA = Number(document.getElementById("arbolFavA").value);
  const posA = Number(document.getElementById("arbolPosA").value);
  const favB = Number(document.getElementById("arbolFavB").value);
  const posB = Number(document.getElementById("arbolPosB").value);

  const salida = document.getElementById("resultadoArbol");

  if ([favA, posA, favB, posB].some(n => isNaN(n))) {
    salida.textContent = "Ingresa todos los valores correctamente.";
    return;
  }

  if (posA <= 0 || posB <= 0) {
    salida.textContent = "Los casos posibles deben ser mayores que 0.";
    return;
  }

  if (favA > posA || favB > posB) {
    salida.textContent = "Los casos favorables no pueden ser mayores que los posibles.";
    return;
  }

  const pA = favA / posA;
  const pB = favB / posB;
  const pTotal = pA * pB;

  salida.innerHTML = `
    <strong>Diagrama de árbol:</strong><br><br>

    Inicio<br>
    ├── Evento A (${favA}/${posA} = ${pA.toFixed(3)})<br>
    │&nbsp;&nbsp;&nbsp;&nbsp;└── Evento B (${favB}/${posB} = ${pB.toFixed(3)})<br><br>

    <strong>Probabilidad total:</strong><br>
    P(A ∩ B) = ${pA.toFixed(3)} × ${pB.toFixed(3)} = ${pTotal.toFixed(4)}
  `;
}
// ================== PERMUTACIONES Y COMBINACIONES ==================
const btnPerm = document.getElementById("btnPermutaciones");
const btnComb = document.getElementById("btnCombinaciones");
const salidaPC = document.getElementById("resultadoPC");

btnPerm.addEventListener("click", calcularPermutaciones);
btnComb.addEventListener("click", calcularCombinaciones);

function factorial(num) {
  if (num < 0) return null;
  let res = 1;
  for (let i = 1; i <= num; i++) res *= i;
  return res;
}

function obtenerNR() {
  const n = Number(document.getElementById("n").value);
  const r = Number(document.getElementById("r").value);

  if (isNaN(n) || isNaN(r)) {
    salidaPC.textContent = "Ingresa valores numéricos válidos.";
    return null;
  }
  if (n < 0 || r < 0) {
    salidaPC.textContent = "n y r deben ser positivos.";
    return null;
  }
  if (r > n) {
    salidaPC.textContent = "r no puede ser mayor que n.";
    return null;
  }
  return { n, r };
}

function calcularPermutaciones() {
  const datos = obtenerNR();
  if (!datos) return;

  const { n, r } = datos;
  const resultado = factorial(n) / factorial(n - r);

  salidaPC.innerHTML = `
    <strong>Permutaciones</strong><br>
    P(${n}, ${r}) = ${n}! / (${n}-${r})!<br>
    Resultado = ${resultado}
  `;
}

function calcularCombinaciones() {
  const datos = obtenerNR();
  if (!datos) return;

  const { n, r } = datos;
  const resultado = factorial(n) / (factorial(r) * factorial(n - r));

  salidaPC.innerHTML = `
    <strong>Combinaciones</strong><br>
    C(${n}, ${r}) = ${n}! / (${r}!(${n}-${r})!)<br>
    Resultado = ${resultado}
  `;
}