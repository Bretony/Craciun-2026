const btnPower = document.getElementById("buton");
const btnMuzica = document.getElementById("btnMuzica");
const statusText = document.getElementById("statusText");
const containerZapada = document.getElementById("zapada");
const modBtns = document.querySelectorAll(".mod-btn[data-mod]");
const sliderLum = document.getElementById("sliderLum");
const valLum = document.getElementById("valLum");
const sliderVit = document.getElementById("sliderVit");
const valVit = document.getElementById("valVit");

const lumini = [
  { element: document.querySelector(".heart-beat"), clasa: "porneste" },
  { element: document.querySelector(".shake"), clasa: "porneste_1" },
  { element: document.querySelector(".flip"), clasa: "porneste_2" },
   { element: document.querySelector(".politie"), clasa: "porneste_3" },
   { element: document.querySelector(".stroboscop"), clasa: "porneste_4" }
];

let intervalId = null;
let intervalZapada = null;
let estePornit = false;
let muzicaActiva = true;
let modSelectat = "auto";
let indexCurent = 0;
let timpInterval = 10500;

// ================= SINTETIZATOR ELECTRONIC JINGLE BELLS =================
let audioCtx = null;
let timerMelodie = null;
let notaIndex = 0;

// Notele (Frecvența în Hz și durata în ms) pentru refrenul Jingle Bells
const melodieCraciun = [
  { f: 659, d: 220 }, { f: 659, d: 220 }, { f: 659, d: 440 }, // Jin-gle bells
  { f: 659, d: 220 }, { f: 659, d: 220 }, { f: 659, d: 440 }, // Jin-gle bells
  { f: 659, d: 220 }, { f: 784, d: 220 }, { f: 523, d: 330 }, { f: 587, d: 110 }, { f: 659, d: 650 }, // Jin-gle all the way
  { f: 0,   d: 200 },
  { f: 698, d: 220 }, { f: 698, d: 220 }, { f: 698, d: 330 }, { f: 698, d: 110 }, // Oh what fun
  { f: 698, d: 220 }, { f: 659, d: 220 }, { f: 659, d: 220 }, { f: 659, d: 110 }, { f: 659, d: 110 }, // it is to ride
  { f: 659, d: 220 }, { f: 587, d: 220 }, { f: 587, d: 220 }, { f: 659, d: 220 }, { f: 587, d: 440 }, { f: 784, d: 440 }, // in a one-horse o-pen sleigh
  { f: 0,   d: 500 }
];

const cantaNota = (frecventa, durata) => {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (frecventa === 0) return;

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  
  osc.type = "triangle"; // Sunet plăcut, cald, tip clopoțel electronic
  osc.frequency.setValueAtTime(frecventa, audioCtx.currentTime);
  
  gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + durata / 1000);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + durata / 1000);
};

let sirenaSus = true;


const pornesteMuzica = () => {
  clearTimeout(timerMelodie);
  if (!estePornit || !muzicaActiva) return;

  const modActivAcum = modSelectat === "auto" ? String(indexCurent) : modSelectat;

  // Mod 3: Sirenă Poliție
  if (modActivAcum === "3") {
    cantaNota(sirenaSus ? 880 : 620, 320);
    sirenaSus = !sirenaSus;
    timerMelodie = setTimeout(pornesteMuzica, 340);
    return;
  }

  // Mod 4: Beat electronic rapid pentru Stroboscop
  if (modActivAcum === "4") {
    cantaNota(110, 90); // Puls bass grav (A2) sincronizat cu fulgerele
    timerMelodie = setTimeout(pornesteMuzica, 280);
    return;
  }

  // Modurile 0, 1, 2: Jingle Bells
  const nota = melodieCraciun[notaIndex];
  cantaNota(nota.f, nota.d);
  notaIndex = (notaIndex + 1) % melodieCraciun.length;
  timerMelodie = setTimeout(pornesteMuzica, nota.d + 40);
};

const opresteMuzica = () => {
  clearTimeout(timerMelodie);
};

// ================= LOGICA LUMINI & CONSOLĂ =================
const stingeTot = () => lumini.forEach(item => item.element.classList.remove(item.clasa));

const afiseazaLumina = (idx) => {
  stingeTot();
  lumini[idx].element.classList.add(lumini[idx].clasa);
};

const pornesteCiclu = () => {
  clearInterval(intervalId);
  if (!estePornit) return;

  if (modSelectat === "auto") {
    indexCurent = 0;
    afiseazaLumina(indexCurent);
    intervalId = setInterval(() => {
      indexCurent = (indexCurent + 1) % lumini.length;
      afiseazaLumina(indexCurent);
    }, timpInterval);
  } else {
    afiseazaLumina(parseInt(modSelectat));
  }
};

const creeazaFulg = () => {
  const fulg = document.createElement("div");
  const simboluri = ["❄", "❅", "❆", "•"];
  fulg.classList.add("fulg");
  fulg.textContent = simboluri[Math.floor(Math.random() * simboluri.length)];
  fulg.style.left = Math.random() * 100 + "vw";
  fulg.style.fontSize = (Math.random() * 16 + 10) + "px";
  const durata = Math.random() * 4 + 3;
  fulg.style.animationDuration = durata + "s";
  containerZapada.appendChild(fulg);
  setTimeout(() => fulg.remove(), durata * 1000);
};

btnPower.addEventListener("click", () => {
  estePornit = !estePornit;

  if (estePornit) {
    btnPower.classList.add("activ-power");
    statusText.textContent = "Instalație Pornită";
    intervalZapada = setInterval(creeazaFulg, 150);
    pornesteCiclu();
    notaIndex = 0;
    pornesteMuzica();
  } else {
    btnPower.classList.remove("activ-power");
    statusText.textContent = "Instalație Oprită";
    clearInterval(intervalId);
    clearInterval(intervalZapada);
    containerZapada.innerHTML = "";
    stingeTot();
    opresteMuzica();
  }
});

btnMuzica.addEventListener("click", () => {
  muzicaActiva = !muzicaActiva;
  btnMuzica.textContent = muzicaActiva ? "🔊 On" : "🔇 Off";
  if (muzicaActiva && estePornit) {
    pornesteMuzica();
  } else {
    opresteMuzica();
  }
});

modBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    modBtns.forEach(b => b.classList.remove("activ"));
    btn.classList.add("activ");
    modSelectat = btn.dataset.mod;
    if (estePornit) pornesteCiclu();
  });
});

sliderLum.addEventListener("input", () => {
  const procent = Math.round((sliderLum.value / 255) * 100);
  valLum.textContent = procent + "%";
  document.querySelector(".container-general").style.opacity = sliderLum.value / 255;
});

sliderVit.addEventListener("input", () => {
  valVit.textContent = sliderVit.value + "s";
});
sliderVit.addEventListener("change", () => {
  timpInterval = parseFloat(sliderVit.value) * 1000;
  if (estePornit && modSelectat === "auto") pornesteCiclu();
});


// ================= LOGICA INSTALARE APLICAȚIE (PWA) =================
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}

let evenimentInstalare = null;
const btnInstall = document.getElementById("btnInstall");

// Browserul (Chrome/Android/Edge) anunță că aplicația poate fi instalată
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  evenimentInstalare = e;
  btnInstall.style.display = "block"; // Afișăm butonul auriu în consolă
});

btnInstall.addEventListener("click", async () => {
  if (!evenimentInstalare) return;
  evenimentInstalare.prompt(); // Deschide fereastra oficială "Instalează aplicația?"
  const { outcome } = await evenimentInstalare.userChoice;
  if (outcome === "accepted") {
    btnInstall.style.display = "none";
  }
  evenimentInstalare = null;
});
