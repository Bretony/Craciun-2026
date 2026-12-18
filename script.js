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
// ================= CITIRE & GENERARE URARE PERSONALIZATĂ ÎN LINK =================
const btnShare = document.getElementById("btnShare");
const modalShare = document.getElementById("modalShare");
const inputNume = document.getElementById("inputNume");
const inputMesaj = document.getElementById("inputMesaj");
const btnTrimiteShare = document.getElementById("btnTrimiteShare");
const btnAnuleazaShare = document.getElementById("btnAnuleazaShare");
const boxUrare = document.getElementById("urarePersonalizata");
const textUrare = document.getElementById("textUrare");
const btnInchideUrare = document.getElementById("btnInchideUrare");

// 1. La deschiderea aplicației, verificăm dacă link-ul conține o urare
const paramsUrl = new URLSearchParams(window.location.search);
const numeExpeditor = paramsUrl.get("deLa");
const mesajCustom = paramsUrl.get("mesaj");

const ascundeUrarea = () => {
  if (!boxUrare) return;
  boxUrare.style.opacity = "0";
  boxUrare.style.transform = "translate(-50%, -15px)";
  setTimeout(() => {
    boxUrare.style.display = "none";
  }, 400);
};

if ((numeExpeditor || mesajCustom) && boxUrare && textUrare) {
  textUrare.textContent = "";
  const prefix = document.createTextNode(
    "🎁 " + (mesajCustom ? `"${mesajCustom}" ` : "") + (numeExpeditor ? "— de la " : "")
  );
  textUrare.appendChild(prefix);

  if (numeExpeditor) {
    const strongNume = document.createElement("strong");
    strongNume.textContent = numeExpeditor + "!";
    textUrare.appendChild(strongNume);
  }

  boxUrare.style.display = "flex";

  // Dispare singur după 12 secunde ca să lase ecranul complet liber
  setTimeout(ascundeUrarea, 12000);
}

if (btnInchideUrare) {
  btnInchideUrare.addEventListener("click", ascundeUrarea);
}

// 2. Deschidem fereastra de personalizare la click pe Share
if (btnShare && modalShare) {
  btnShare.addEventListener("click", () => {
    modalShare.style.display = "flex";
  });

  btnAnuleazaShare.addEventListener("click", () => {
    modalShare.style.display = "none";
  });

  // 3. Construim link-ul cu nume + mesaj și îl trimitem
  btnTrimiteShare.addEventListener("click", async () => {
    const nume = inputNume.value.trim();
    const mesaj = inputMesaj.value.trim();

    // Ia automat adresa exactă (ex: https://Bretony.github.io/Craciun-2026)
    const urlNou = new URL(window.location.origin + window.location.pathname);
    if (nume) urlNou.searchParams.set("deLa", nume);
    if (mesaj) urlNou.searchParams.set("mesaj", mesaj);

    const linkFinal = urlNou.toString();
    modalShare.style.display = "none";

    const textMesajShare = nume
      ? `🎄 ${nume} ți-a trimis o instalație și o urare de Crăciun! Aprinde luminițele aici:`
      : `✨ Aprinde instalația de Crăciun și ascultă colindul! Sărbători fericite! 🎅🎶`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: "🎄 Urare de Crăciun!",
          text: textMesajShare,
          url: linkFinal
        });
      } catch (err) {}
    } else {
      try {
        await navigator.clipboard.writeText(linkFinal);
        const textInitial = btnShare.textContent;
        btnShare.textContent = "✅ Copiat!";
        setTimeout(() => { btnShare.textContent = textInitial; }, 2000);
      } catch (err) {
        alert("Copiază acest link: " + linkFinal);
      }
    }
  });
}
// ================= INVITAȚIE & BUTON INSTALARE PWA =================
let evenimentInstalare = null;
const btnInstall = document.getElementById("btnInstall");

window.addEventListener("beforeinstallprompt", (e) => {
  // Oprim banner-ul implicit ca să controlăm noi momentul
  e.preventDefault();
  evenimentInstalare = e;

  // Afișăm butonul de instalare în consolă
  if (btnInstall) {
    btnInstall.style.display = "inline-block";
  }
});

if (btnInstall) {
  btnInstall.addEventListener("click", async () => {
    if (!evenimentInstalare) return;

    // Deschide fereastra nativă a telefonului: "Instalează aplicația?"
    evenimentInstalare.prompt();
    const { outcome } = await evenimentInstalare.userChoice;

    if (outcome === "accepted") {
      btnInstall.style.display = "none";
    }
    evenimentInstalare = null;
  });
}

// Ascunde butonul automat după ce aplicația a fost instalată
window.addEventListener("appinstalled", () => {
  if (btnInstall) {
    btnInstall.style.display = "none";
  }
  evenimentInstalare = null;
});

