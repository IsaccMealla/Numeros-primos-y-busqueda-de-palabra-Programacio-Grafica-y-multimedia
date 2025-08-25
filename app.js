const inputLimite = document.getElementById("limite");
const inputParrafo = document.getElementById("parrafo");
const inputPalabra = document.getElementById("palabra");
const botonGenerar = document.getElementById("generar");
const salida = document.getElementById("salida");

function crearWorker(fn) {
  const blob = new Blob(["onmessage = " + fn.toString()], { type: "application/javascript" });
  const url = URL.createObjectURL(blob);
  return new Worker(url);
}


function workerPrimos(e) {
  const limite = e.data;
  
  if (limite < 2) {
    postMessage("No hay números primos menores a 2");
    return;
  }
  
  // Cribita
  let esPrimo = new Array(limite + 1).fill(true);
  esPrimo[0] = esPrimo[1] = false;
  
  for (let i = 2; i * i <= limite; i++) {
    if (esPrimo[i]) {
      for (let j = i * i; j <= limite; j += i) {
        esPrimo[j] = false;
      }
    }
  }
  
  let primos = [];
  for (let i = 2; i <= limite; i++) {
    if (esPrimo[i]) {
      primos.push(i);
    }
  }
  
  postMessage(primos.join(", "));
}

 
function workerBusquedaBinaria(e) {
  const { parrafo, palabra } = e.data;
  
  
  const palabras = parrafo.toLowerCase()
    .replace(/[.,;!?()]/g, ' ')
    .split(/\s+/)
    .filter(p => p.length > 0)
    .sort();
  
  const palabraBuscada = palabra.toLowerCase();
  
  // Búsqueda binaria
  let izquierda = 0;
  let derecha = palabras.length - 1;
  let encontrada = false;
  let posicion = -1;
  
  while (izquierda <= derecha) {
    let medio = Math.floor((izquierda + derecha) / 2);
    
    if (palabras[medio] === palabraBuscada) {
      encontrada = true;
      posicion = medio;
      break;
    } else if (palabras[medio] < palabraBuscada) {
      izquierda = medio + 1;
    } else {
      derecha = medio - 1;
    }
  }
  
  if (encontrada) {
    postMessage(`Palabra "${palabra}" encontrada en la posición ${posicion + 1}`);
  } else {
    postMessage(`Palabra "${palabra}" NO encontrada`);
  }
}

botonGenerar.addEventListener("click", () => {
  salida.innerHTML = "<strong>Calculando números primos...</strong><br>";

  
  const limite = parseInt(inputLimite.value);
  const parrafo = inputParrafo.value.trim();
  const palabra = inputPalabra.value.trim();

  
  if (isNaN(limite) || limite < 1) {
    salida.innerHTML = "<span style='color: red;'>Por favor, ingresa un límite válido (número mayor a 0)</span>";
    return;
  }

  if (!parrafo) {
    salida.innerHTML = "<span style='color: red;'>Por favor, ingresa un párrafo</span>";
    return;
  }

  if (!palabra) {
    salida.innerHTML = "<span style='color: red;'>Por favor, ingresa una palabra a buscar</span>";
    return;
  }

  
  const wPrimos = crearWorker(workerPrimos);
  const wBusqueda = crearWorker(workerBusquedaBinaria);

  
  wPrimos.onmessage = (e) => {
    salida.innerHTML += `<strong>Números primos hasta ${limite}:</strong><br>${e.data}<br><br>`;
    wPrimos.terminate();
  };

  
  wBusqueda.onmessage = (e) => {
    salida.innerHTML += `<strong>Búsqueda de palabra:</strong><br>${e.data}<br>`;
    wBusqueda.terminate();
  };

  
  wPrimos.postMessage(limite);
  wBusqueda.postMessage({ parrafo, palabra });
});
