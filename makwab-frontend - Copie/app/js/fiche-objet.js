 const API_BASE_URL = window.API_BASE_URL;

document.addEventListener("DOMContentLoaded", async () => {

  const params = new URLSearchParams(window.location.search);
  const qrCode = params.get("id"); // 🔑 QR = clé d'accès

  if (!qrCode) {
    return showError("QR code manquant", "Impossible d'afficher cet objet.");
  }

  let objet;

  // =============================
  // 1️⃣ FETCH PUBLIC
  // =============================
  try {
    const res = await fetch(
      `${API_BASE_URL}/api/objets/public/${encodeURIComponent(qrCode)}`
    );

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || "Objet introuvable");
    }

    objet = data;

  } catch (err) {
    console.error("❌ Erreur fetch :", err);

    // 👉 Cas QR vierge (logique makwab)
    document.body.innerHTML = `
      <div style="padding:20px; text-align:center">
        <h2>📦 Objet non enregistré</h2>
        <p>Ce QR makwab n'est pas encore associé à un objet.</p>
        <a href="../objects/fiche-enregistrement.html?id=${qrCode}&mode=full"
           style="display:inline-block;margin-top:15px">
           ➕ Enregistrer cet objet
        </a>
      </div>`;
    return;
  }

  console.log("📦 Objet public :", objet);

  // =============================
  // 2️⃣ HELPERS
  // =============================
  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value || "—";
  };

  // =============================
  // 3️⃣ DONNÉES OBJET
  // =============================
  setText("objectNameVal", objet.typeObjet);
  setText("categoryVal", objet.typeObjet);
  setText("descVal", objet.description || "Aucune description");
  setText("rewardVal", objet.recompenseActive ? "Oui" : "Non");

  // =============================
  // 4️⃣ PROPRIÉTAIRE (PUBLIC)
  // =============================
  const fullName = `${objet.proprietaireNom || ""} ${objet.proprietairePrenom || ""}`.trim();

  setText(
    "ownerName",
    fullName ? `Propriétaire : ${fullName}` : "Propriétaire non renseigné"
  );

  // =============================
  // 5️⃣ PHOTOS
  // =============================
  const container = document.getElementById("objImages");

  if (container) {
    container.innerHTML = objet.photos?.length
      ? objet.photos
          .slice(0, 3)
          .map(p => `<img src="${p}" class="obj-photo" />`)
          .join("")
      : "<small>Aucune photo enregistrée.</small>";
  }

  // =============================
  // 6️⃣ CONTACT (FORMULAIRE UNIQUEMENT)
  // =============================
   // =============================
// 6️⃣ CONTACT (LOGIQUE MAKWAB)
// =============================
const channelsRow = document.getElementById("channelsRow");

if (channelsRow) {
  channelsRow.innerHTML = "";

  const channels = [
    { key: "proprietaireTelephone", label: "WhatsApp", canal: "whatsapp" },
    { key: "proprietaireEmail", label: "Email", canal: "email" },
    { key: "proprietaireTelephone", label: "Appel", canal: "call" }
  ];

  let available = false;

  channels.forEach(c => {
    const value = objet[c.key];

    if (value && value !== "—") {
      available = true;

      const card = document.createElement("div");
      card.className = "card-channel";
      card.textContent = c.label;

      // 🔥 UX amélioration
      card.title = "Contacter le propriétaire via makwab";

      card.addEventListener("click", () => {

        // 👉 TOUJOURS passer par le formulaire (logique makwab)
        window.location.href = `fiche-formulaire.html?qr=${qrCode}&canal=${c.canal}`;

      });

      channelsRow.appendChild(card);
    }
  });

  if (!available) {
    channelsRow.innerHTML = `
      <small>
        Aucun moyen de contact direct disponible.<br>
        Vous pouvez passer par un point relais makwab.
      </small>
    `;
  }

//   channelsRow.insertAdjacentHTML("beforebegin", `
//   <p style="font-size:0.9rem; margin-bottom:10px;">
//     🔒 Pour votre sécurité, tous les contacts passent par makwab.
//   </p>
// `);
}

  // =============================
  // 7️⃣ POINT RELAIS
  // =============================
  const btnDirections = document.getElementById("btnDirections");

  if (btnDirections) {
    btnDirections.addEventListener("click", () => {
      window.location.href = `point-relais.html?id=${qrCode}`;
    });
  }

});

// =============================
// 🔴 ERROR UI
// =============================
function showError(title, message) {
  document.body.innerHTML = `
    <div style="padding:20px; text-align:center">
      <h2>${title}</h2>
      <p>${message}</p>
    </div>
  `;
}