const API_BASE_URL = window.API_BASE_URL;

// -----------------------------
// Fonctions utilitaires
// -----------------------------
function showToast(msg, timeout = 2300) {
    const t = document.createElement("div");
    t.className = "makwab-toast";
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), timeout);
}

function isValidPassword(pwd) {
    return pwd && pwd.length >= 6;
}

// -----------------------------
// Form submit
// -----------------------------
document.addEventListener("DOMContentLoaded", () => {
    const fusionForm = document.getElementById("fusionForm");

    fusionForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        // 1️⃣ CGU obligatoire
        const cguAccepted = document.getElementById("acceptCgu");
        if (!cguAccepted || !cguAccepted.checked) {
            showToast("Vous devez accepter les CGU et la politique de confidentialité.");
            return;
        }

        // 2️⃣ QR ID depuis URL
        const params = new URLSearchParams(window.location.search);
        const qrID = params.get("id");
        const mode = params.get("mode") || "full";

        if (!qrID) {
            showToast("QR Code invalide ou lien corrompu.");
            return;
        }

        // 3️⃣ Préparer le propriétaire
        const ownerNomComplet = document.getElementById("ownerName").value.trim();
        const [nom, ...prenomArr] = ownerNomComplet.split(" ");
        const prenom = prenomArr.join(" ") || "";

        const email = document.getElementById("email").value.trim();
        const telephone = document.getElementById("phone1").value.trim();
        const telephoneSecondaire = document.getElementById("phone2").value.trim();
        const facebook = document.getElementById("facebook").value.trim();
        const password = document.getElementById("password")?.value.trim();

        if (mode === "full" && !isValidPassword(password)) {
            showToast("Mot de passe invalide (6 caractères minimum).");
            return;
        }

        const proprietairePayload = {
            qrCode: qrID,
            nom,
            prenom,
            email,
            password,
            telephone,
            telephoneSecondaire,
            facebook
        };

        try {
            // 4️⃣ Créer le propriétaire
            const signupRes = await fetch(`${API_BASE_URL}/api/auth/signup`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(proprietairePayload)
            });

            if (!signupRes.ok) {
                const errText = await signupRes.text();
                console.error("Erreur signup :", signupRes.status, errText);
                showToast(`Erreur inscription : ${errText}`);
                return;
            }

            const proprietaireData = await signupRes.json();
            console.log("Propriétaire créé :", proprietaireData);

            // 🔹 Sauvegarde email pour pré-remplissage login
            localStorage.setItem("userEmail", email);

            // 🔹 Stocker le JWT pour toutes les requêtes suivantes
            if (proprietaireData.token) {
                localStorage.setItem("makwab-jwt", proprietaireData.token);
                console.log("✅ JWT stocké avec succès");
            } else {
                console.warn("⚠️ JWT non reçu lors de l'inscription");
            }

            // 5️⃣ Préparer l'objet
            const payloadObjet = {
                typeObjet: document.getElementById("objectName").value.trim(),
                description: document.getElementById("objectDesc").value.trim(),
                recompenseActive: document.getElementById("rewardCheck").checked,
                proprietaireId: proprietaireData.id
            };

            if (!payloadObjet.typeObjet) {
                showToast("Veuillez saisir le nom de l'objet.");
                return;
            }

            // 6️⃣ Associer l'objet au QR / propriétaire
            const assocRes = await fetch(`${API_BASE_URL}/api/qr/${qrID}/associer-objet`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${proprietaireData.token}`
                },
                body: JSON.stringify(payloadObjet)
            });

            if (!assocRes.ok) {
                const errText = await assocRes.text();
                console.error("Erreur association :", assocRes.status, errText);
                showToast(`Erreur serveur ${assocRes.status} : ${errText}`);
                return;
            }

            const assocData = await assocRes.json();
            console.log("Objet associé :", assocData);

            showToast("✅ Bienvenue sur makwab ! Votre objet a été enregistré.", 3000);

             // 7️⃣ Redirection intelligente
setTimeout(() => {

    if (!assocData.qrCode) {
        console.error("❌ QR manquant", assocData);
        showToast("Erreur : QR code de l'objet manquant.", 3000);
        return;
    }

     const token = localStorage.getItem("makwab-jwt");

// 🔹 Si token existe → accès direct consultative
if (token) {
    window.location.href = `fiche-consultative.html?qr=${assocData.qrCode}`;
    return;
}

// 🔹 Sinon → login obligatoire
window.location.href = `makwab-login.html?qr=${assocData.qrCode}`;

}, 2000);

        } catch (err) {
            console.error("Erreur JS : ", err);
            showToast(err.message || "Une erreur est survenue.");
        }
    });
});

 // ==============================
// 👁️ TOGGLE MOT DE PASSE
// ==============================
document.addEventListener("DOMContentLoaded", () => {

    const toggle = document.getElementById("togglePassword");
    const passwordInput = document.getElementById("password");

    if (toggle && passwordInput) {
        toggle.addEventListener("click", () => {

            const isHidden = passwordInput.type === "password";

            // 🔁 Switch type
            passwordInput.type = isHidden ? "text" : "password";

            // 🔁 Switch icône
            toggle.textContent = isHidden ? "👁️" : "🙈";
        });
    }

    toggle.style.opacity = "0.7";

toggle.addEventListener("mouseenter", () => {
    toggle.style.opacity = "1";
});

toggle.addEventListener("mouseleave", () => {
    toggle.style.opacity = "0.7";
});

});