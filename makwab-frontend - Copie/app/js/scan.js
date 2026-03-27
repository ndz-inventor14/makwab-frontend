const API_BASE_URL = window.API_BASE_URL;

document.addEventListener("DOMContentLoaded", async () => {

  const message = document.getElementById("message");
  function showMessage(txt){
    message.textContent = txt;
    console.log("[scan]", txt);
  }

  // -----------------------------
  // Wrapper fetch avec timeout
  // -----------------------------
  function fetchWithTimeout(url, options = {}, timeout = 5000) {
    return Promise.race([
      fetch(url, options),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Timeout dépassé")), timeout)
      )
    ]);
  }

  // 1️⃣ Récupération du QR ID depuis l'URL
  const params = new URLSearchParams(window.location.search);
  const qrID = params.get("code"); // 🔹 paramètre "code"

  if(!qrID){
    showMessage("QR Code invalide ou lien corrompu.");
    return;
  }

  showMessage("QR détecté : " + qrID);

  localStorage.setItem("lastScannedQR", qrID);

  // 2️⃣ Récupération de la localisation (facultatif)
  let geo = { lat: null, lng: null };
  try {
    await new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => { geo.lat = pos.coords.latitude; geo.lng = pos.coords.longitude; resolve(); },
        () => resolve(),
        { enableHighAccuracy: true, timeout: 3000 }
      );
    });
  } catch(e){}

  // 3️⃣ Appel à la route publique du QR
  let qrData = null;
  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/api/qr/public/${qrID}`,
      { method: "GET", headers: { "Content-Type": "application/json" } },
      5000
    );

    if(!res.ok) throw new Error("Erreur HTTP " + res.status);

    qrData = await res.json();
    console.log("[scan] Données publiques QR :", qrData);

  } catch(err) {
    console.error(err);
    showMessage("Impossible de récupérer les données publiques du QR.");
    return;
  }

  // 🔹 Vérifier le JWT existant
   const jwt = localStorage.getItem("userToken");

  // 4️⃣ Décision de redirection selon la logique métier Makwab
  const redirectType = qrData.redirect;

   if (redirectType === "REGISTER_FULL" && jwt) {
    // 👉 utilisateur déjà connu → mode simple
    window.location.assign(`../objects/fiche-enregistrement.html?id=${qrID}&mode=simple`);
    return;
}

  switch(redirectType) {

    case "REGISTER_FULL":
      // Utilisateur non connecté, doit créer compte + objet
      window.location.assign(`../objects/fiche-enregistrement.html?id=${qrID}&mode=full`);
      break;

    case "REGISTER_SIMPLE":
      // Utilisateur déjà connecté, ajoute objet seulement
      window.location.assign(`../objects/fiche-enregistrement.html?id=${qrID}&mode=simple`);
      break;

    case "CONSULT_OWNER":
      // 🔹 Vérifier JWT pour accès privé
      if(!jwt){
        showMessage("Accès refusé : veuillez vous reconnecter svp.");
        setTimeout(() => {
          window.location.assign(`../objects/makwab-login.html?id=${qrID}`);
        }, 1500);
      } else {
        window.location.assign(`../objects/fiche-consultative.html?qr=${qrID}`);
      }
      break;

    case "CONSULT_PUBLIC":
      // Objet déjà enregistré par quelqu’un d’autre
      window.location.assign(`../objects/fiche-objet.html?id=${qrID}`);
      break;

    default:
      showMessage("Redirection impossible : statut QR inconnu.");
      console.error("QR redirect inconnu :", qrData);
  }

});