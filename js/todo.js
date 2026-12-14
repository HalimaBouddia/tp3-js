// ============================================================
// Sélection des éléments de la page
// ============================================================
const bienvenue = document.querySelector("#bienvenue");
const formTache = document.querySelector("#form-tache");
const inputNouvelleTache = document.querySelector("#nouvelle-tache");
const message = document.querySelector("#message");
const chargement = document.querySelector("#chargement");
const liste = document.querySelector("#liste");
const compteur = document.querySelector("#compteur");
const boutonsFiltre = document.querySelectorAll(".filtre");
const btnSupprimerTerminees = document.querySelector("#btn-supprimer");
const btnDeconnexion = document.querySelector("#deconnexion");

// ============================================================
// Étape 6 : Accueillir l'utilisateur (ou rediriger si absent)
// ============================================================
const urlParams = new URLSearchParams(window.location.search);
const username = urlParams.get("username");

if (!username || username.trim() === "") {
  window.location.href = "login.html";
} else {
  bienvenue.textContent = `Bienvenue, ${username} !`;
}

// ============================================================
// État de l'application
// ============================================================
let taches = [];
let filtreActif = "toutes";
let timerMessage = null;

// Affiche un message temporaire (succès) ou persistant (erreur)
function afficherMessage(texte, estErreur = false) {
  clearTimeout(timerMessage);
  message.textContent = texte;

  if (estErreur) {
    message.classList.add("erreur");
  } else {
    message.classList.remove("erreur");
    timerMessage = setTimeout(() => {
      message.textContent = "";
    }, 2000);
  }
}

// ============================================================
// Étape 11 : Compter les tâches terminées avec reduce
// ============================================================
function mettreAJourCompteur() {
  const nbTerminees = taches.reduce(
    (total, t) => (t.terminee ? total + 1 : total),
    0
  );
  compteur.textContent = `${nbTerminees} tâche(s) terminée(s) sur ${taches.length}`;
}

// ============================================================
// Étape 8 & 12 : Afficher les tâches (avec filter et forEach)
// ============================================================
function afficherTaches() {
  liste.innerHTML = "";

  // Filtrage selon le bouton actif (toutes, afaire, terminees)
  const tachesFiltrees = taches.filter(tache => {
    if (filtreActif === "afaire") return !tache.terminee;
    if (filtreActif === "terminees") return tache.terminee;
    return true;
  });

  // Création des <li> pour chaque tâche filtrée
  tachesFiltrees.forEach(tache => {
    const li = document.createElement("li");
    if (tache.terminee) {
      li.classList.add("terminee");
    }

    const caseACocher = document.createElement("input");
    caseACocher.type = "checkbox";
    caseACocher.checked = tache.terminee;
    // Index réel dans le tableau principal taches
    caseACocher.dataset.index = taches.indexOf(tache);

    const span = document.createElement("span");
    span.textContent = tache.texte;

    li.appendChild(caseACocher);
    li.appendChild(span);
    liste.appendChild(li);
  });

  mettreAJourCompteur();
}

// ============================================================
// Étape 7 : Charger les tâches depuis JSON avec fetch
// ============================================================
async function chargerTaches() {
  try {
    const reponse = await fetch("data/taches.json");
    if (!reponse.ok) {
      throw new Error(`Erreur HTTP : ${reponse.status}`);
    }
    taches = await reponse.json();
    afficherTaches();
  } catch (erreur) {
    afficherMessage("Impossible de charger les tâches.", true);
  } finally {
    chargement.hidden = true;
  }
}

// ============================================================
// Étape 9 : Ajouter une tâche (avec détection des doublons)
// ============================================================
formTache.addEventListener("submit", e => {
  e.preventDefault();

  const texte = inputNouvelleTache.value.trim();
  if (texte === "") {
    return;
  }

  // Recherche d'un doublon sans tenir compte de la casse
  const existeDeja = taches.find(
    t => t.texte.toUpperCase() === texte.toUpperCase()
  );

  if (existeDeja) {
    afficherMessage("Cette tâche existe déjà.", true);
    return;
  }

  taches.push({ texte, terminee: false });
  inputNouvelleTache.value = "";
  afficherTaches();
  afficherMessage("Tâche ajoutée ✔");
});

// ============================================================
// Étape 10 : Cocher / décocher une tâche (délégation d'événement)
// ============================================================
liste.addEventListener("change", e => {
  if (e.target.type === "checkbox") {
    const index = Number(e.target.dataset.index);
    taches[index].terminee = e.target.checked;
    afficherTaches();
  }
});

// ============================================================
// Étape 12 : Filtrer les tâches au clic sur les boutons .filtre
// ============================================================
boutonsFiltre.forEach(bouton => {
  bouton.addEventListener("click", () => {
    filtreActif = bouton.dataset.filtre;

    boutonsFiltre.forEach(b => b.classList.remove("actif"));
    bouton.classList.add("actif");

    afficherTaches();
  });
});

// ============================================================
// Bonus : Supprimer les tâches terminées & Déconnexion
// ============================================================
if (btnSupprimerTerminees) {
  btnSupprimerTerminees.addEventListener("click", () => {
    taches = taches.filter(t => !t.terminee);
    afficherTaches();
  });
}

if (btnDeconnexion) {
  btnDeconnexion.addEventListener("click", () => {
    bienvenue.textContent = `À bientôt, ${username} !`;
    setTimeout(() => {
      window.location.href = "login.html";
    }, 1000);
  });
}

// Lancement initial au chargement de la page
chargerTaches();
