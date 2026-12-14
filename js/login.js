// ============================================================
// Étape 1 : Sélection des éléments, constantes et validation
// ============================================================
const formulaire = document.querySelector("#formulaire");
const inputUsername = document.querySelector("#username");
const inputPassword = document.querySelector("#password");
const erreurPassword = document.querySelector("#erreur-password");
const bouton = document.querySelector("#bouton");
const message = document.querySelector("#message");

const MOT_DE_PASSE = "javascript2026";

// Fonction fléchée : vérifie si le mot de passe contient au moins 8 caractères
const longueurValide = password => password.length >= 8;

// Bonus : fonction utilitaire qui renvoie une Promise résolue après ms millisecondes
const attendre = ms => new Promise(resolve => setTimeout(resolve, ms));

// ============================================================
// Étape 2 : Valider le mot de passe en direct (événement input)
// ============================================================
inputPassword.addEventListener("input", () => {
  if (!longueurValide(inputPassword.value)) {
    erreurPassword.textContent =
      "Le mot de passe doit contenir au moins 8 caractères.";
  } else {
    erreurPassword.textContent = "";
  }
});

// ============================================================
// Étape 3 : Vérifier la saisie avec throw
// ============================================================
function verifierSaisie(username, password) {
  if (username.trim() === "" || password.trim() === "") {
    throw new Error("Veuillez remplir tous les champs.");
  }
  if (!longueurValide(password)) {
    throw new Error("Le mot de passe doit contenir au moins 8 caractères.");
  }
}

// ============================================================
// Étape 4 : Simuler le serveur avec une Promise (et attendre)
// ============================================================
async function verifierConnexion(username, password) {
  await attendre(1500);

  if (password === MOT_DE_PASSE) {
    return username;
  }
  throw new Error("Nom d'utilisateur ou mot de passe incorrect.");
}

// ============================================================
// Étape 5 : Se connecter avec async / await
// ============================================================
formulaire.addEventListener("submit", async e => {
  e.preventDefault();

  // Réinitialise le message d'erreur précédent
  message.textContent = "";
  message.classList.remove("erreur");

  const username = inputUsername.value.trim();
  const password = inputPassword.value;

  try {
    // 1. Validation locale immédiate
    verifierSaisie(username, password);

    // 2. Désactivation du bouton pendant l'appel simulé
    bouton.disabled = true;
    bouton.textContent = "Connexion…";

    // 3. Attente de la réponse du "serveur"
    await verifierConnexion(username, password);

    // 4. Redirection vers la page des tâches avec le nom dans l'URL
    window.location.href = `todo.html?username=${encodeURIComponent(username)}`;
  } catch (erreur) {
    message.textContent = erreur.message;
    message.classList.add("erreur");
  } finally {
    // Dans tous les cas, on réactive le bouton
    bouton.disabled = false;
    bouton.textContent = "Se connecter";
  }
});
