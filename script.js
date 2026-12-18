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

// ================= SINTETIZATOR ELECTRONIC CRĂCIUN & EFECTE =================
let audioCtx = null;
let timerMelodie = null;
let notaIndex = 0;
let sirenaSus = true;
let oscilatorActiv = null; // Reținem oscilatorul curent ca să îl putem tăia instant

const melodieCraciun = [
  { f: 659, d: 220 }, { f: 659, d: 220 }, { f: 659, d: 440 },
  { f: 659, d: 220 }, { f: 659, d: 220 }, { f: 659, d: 440 },
  { f: 659, d: 220 }, { f: 784, d: 220 }, { f: 523, d: 330 }, { f: 587, d: 110 }, { f: 659, d: 650 },
  { f: 0,   d: 200 },
  { f: 698, d: 220 }, { f: 698, d: 220 }, { f: 698, d: 330 }, { f: 698, d: 110 },
  { f: 698, d: 220 }, { f: 659, d: 220 }, { f: 659, d: 220 }, { f: 659, d: 110 }, { f: 659, d: 110 },
  { f: 659, d: 220 }, { f: 587, d: 220 }, { f: 587, d: 220 }, { f: 659, d: 220 }, { f: 587, d: 440 }, { f: 784, d: 440 },
  { f: 0,   d: 500 }
];

const cantaNota = (frecventa, durata) => {
  if (!estePornit || !muzicaActiva) return;

  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  // Pe mobil, AudioContext poate porni în starea "suspended" și trebuie trezit
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }

  if (frecventa === 0) return;

  // Oprim orice notă anterioară rămasă activă
  if (oscilatorActiv) {
    try { oscilatorActiv.stop(); } catch (e) {}
  }

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  
  osc.type = "triangle";
  osc.frequency.setValueAtTime(frecventa, audioCtx.currentTime);
  
  gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + durata / 1000);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + durata / 1000);
  oscilatorActiv = osc;
};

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
    cantaNota(110, 90);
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
  timerMelodie = null;

  // 1. Oprim imediat nota curentă
  if (oscilatorActiv) {
    try {
      oscilatorActiv.stop();
      oscilatorActiv.disconnect();
    } catch (e) {}
    oscilatorActiv = null;
  }

  // 2. Suspendăm complet motorul audio al telefonului
  if (audioCtx && audioCtx.state === "running") {
    audioCtx.suspend();
  }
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
    pornesteMuzica();
    intervalId = setInterval(() => {
      indexCurent = (indexCurent + 1) % lumini.length;
      afiseazaLumina(indexCurent);
      pornesteMuzica();
    }, timpInterval);
  } else {
    afiseazaLumina(parseInt(modSelectat));
    pornesteMuzica();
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

const opresteCompletAplicatia = () => {
  estePornit = false;
  btnPower.classList.remove("activ-power");
  statusText.textContent = "Instalație Oprită";
  clearInterval(intervalId);
  clearInterval(intervalZapada);
  containerZapada.innerHTML = "";
  stingeTot();
  opresteMuzica();
};

btnPower.addEventListener("click", () => {
  estePornit = !estePornit;

  if (estePornit) {
    btnPower.classList.add("activ-power");
    statusText.textContent = "Instalație Pornită";
    intervalZapada = setInterval(creeazaFulg, 150);
    notaIndex = 0;
    pornesteCiclu();
  } else {
    opresteCompletAplicatia();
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

// ================= OPRIRE AUTOMATĂ LA IEȘIRE / BLOCARE ECRAN =================
document.addEventListener("visibilitychange", () => {
  if (document.hidden && estePornit) {
    opresteCompletAplicatia();
  }
});

window.addEventListener("pagehide", () => {
  opresteMuzica();
  if (audioCtx) {
    audioCtx.close();
    audioCtx = null;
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

// ================= GLOBUL SPART: 3 DINAMICI APOI FIX ÎN DREAPTA =================
const globSpart = document.getElementById("globSpart");

if (globSpart) {
  globSpart.addEventListener("animationiteration", () => {
    const pozitieAleatorie = Math.floor(Math.random() * 50) + 10;
    globSpart.style.left = pozitieAleatorie + "%";
  });

  globSpart.addEventListener("animationend", () => {
    globSpart.classList.add("glob-fix");
  });
}

// ================= SERVICE WORKER (INVITAȚIE NATIVĂ BROWSER) =================
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}
// ================= BUTON SHARE NATIV PE MOBIL =================
const btnShare = document.getElementById("btnShare");

if (btnShare) {
  btnShare.addEventListener("click", async () => {
    const dateShare = {
      title: "🎄 Instalație & Urare de Crăciun!",
      text: "✨ Aprinde instalația de Crăciun și ascultă colindul! Sărbători fericite! 🎅🎶",
      url: window.location.href
    };

    // Pe telefon (Android / iPhone) deschide meniul nativ (WhatsApp, Messenger etc.)
    if (navigator.share) {
      try {
        await navigator.share(dateShare);
      } catch (err) {
        // Utilizatorul a închis meniul de share fără să trimită
      }
    } else {
      // Pe laptop / desktop copiază link-ul în clipboard
      try {
        await navigator.clipboard.writeText(window.location.href);
        const textInitial = btnShare.textContent;
        btnShare.textContent = "✅ Copiat!";
        setTimeout(() => {
          btnShare.textContent = textInitial;
        }, 2000);
      } catch (err) {
        alert("Copiază acest link: " + window.location.href);
      }
    }
  });
}
