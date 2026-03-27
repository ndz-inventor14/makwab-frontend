const API_BASE_URL = window.API_BASE_URL;

document.addEventListener("DOMContentLoaded", async () => {
  const params = new URLSearchParams(window.location.search);
  const qrCode = params.get("qr"); // 🔹 utiliser qr pour correspondre à la fiche consultative
  const canal = params.get("canal") || "whatsapp";

  if (!qrCode) {
    alert("QR code introuvable. Veuillez rescanner le QR makwab.");
    return;
  }

  let objet = null;
  try {
    const res = await fetch(`${API_BASE_URL}/api/objets/public/${encodeURIComponent(qrCode)}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" }
    });

    if (!res.ok) throw new Error("Objet introuvable côté serveur");
    objet = await res.json();
  } catch (err) {
    console.warn("Fetch backend échoué :", err);
    alert("Objet introuvable. Veuillez rescanner le QR makwab.");
    return;
  }

  const owner = objet.proprietaire || {}; // 🔹 correspondance avec backend makwab
  const ownerPhone = owner.telephone || owner.phone1;
  const ownerEmail = owner.email;
  const ownerFacebook = owner.facebook;

  // ⚡ Submit Finder
  const submitBtn = document.getElementById("submitFinder");
  const form = document.getElementById("finderForm");

  if (submitBtn && form) {
    submitBtn.addEventListener("click", async () => {
      const name = document.getElementById("finderName").value.trim();
      const phone = document.getElementById("finderPhone").value.trim();
      const email = document.getElementById("finderEmail").value.trim();

      if (!form.checkValidity() || !name || !phone) {
        alert("Merci de remplir correctement tous les champs.");
        return;
      }

      const popups = {
        whatsapp: "⚠️ Vous allez être mis en relation via WhatsApp avec le propriétaire.",
        call: "📞 Vous allez lancer un appel direct avec le propriétaire.",
        email: "✉️ Vous allez ouvrir votre application email pour contacter le propriétaire.",
        facebook: "🌐 Vous allez être redirigé vers le profil Facebook du propriétaire."
      };
      if (!confirm(popups[canal] || "Confirmation de mise en relation")) return;

      try {
        await fetch(`${API_BASE_URL}/api/scan/contact`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            finder: { name, phone, email },
            qrCode, // 🔹 envoyer le qr, pas objectId
            canal
          })
        });
      } catch (e) {
        console.warn("Envoi échoué", e);
      }

      // 🔹 Redirections
      switch (canal) {
        case "whatsapp":
          if (!ownerPhone) { alert("Numéro WhatsApp non fourni."); return; }
          window.location.href = `https://wa.me/${ownerPhone}?text=${encodeURIComponent(`Bonjour, je pense avoir retrouvé votre objet. (Trouveur makwab: ${name})`)}`;
          break;
        case "call":
          if (!ownerPhone) { alert("Numéro du propriétaire non fourni."); return; }
          window.location.href = `tel:${ownerPhone}`;
          break;
        case "email":
          if (!ownerEmail) { alert("Email non fourni."); return; }
          const mailLink = document.createElement("a");
          mailLink.href = `mailto:${ownerEmail}?subject=${encodeURIComponent("Objet retrouvé via makwab")}&body=${encodeURIComponent(`Bonjour,\n\nTrouveur makwab :\n- Nom: ${name}\n- Téléphone: ${phone}\n${email ? "- Email: " + email : ""}\n\nQR: ${qrCode}`)}`;
          mailLink.click();
          break;
        case "facebook":
          if (!ownerFacebook) { alert("Facebook non fourni."); return; }
          if (ownerFacebook.startsWith("http")) window.open(ownerFacebook, "_blank");
          else if (isNaN(ownerFacebook)) window.open("https://facebook.com/" + ownerFacebook, "_blank");
          else window.open("https://facebook.com/profile.php?id=" + ownerFacebook, "_blank");
          break;
        default:
          alert("Canal inconnu.");
      }
    });
  }
});
