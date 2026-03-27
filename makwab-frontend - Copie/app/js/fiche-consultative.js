const API_BASE_URL = window.API_BASE_URL || "http://localhost:8080";

// =============================
// 0️⃣ INITIALISATION DE LA PAGE
// =============================
 async function init() {
    const params = new URLSearchParams(window.location.search);
    const qrCode = params.get("qr");

    if (!qrCode) {
        showErrorPage("QR code manquant", "Impossible de charger la fiche.");
        return;
    }

    try {
        const objet = await fetchObjetSmart(qrCode);
        console.log("🎯 Objet reçu :", objet);
        mount(objet);
    } catch (err) {
        console.error("Erreur globale :", err);
        showErrorPage("Erreur", err.message);
    }
}

// =============================
// 1️⃣ FETCH OBJET PRIVÉ VIA QR CODE AVEC JWT
// =============================
 async function fetchObjetSmart(qrCode) {

    const token = localStorage.getItem("makwab-jwt");

    // =========================
    // 1️⃣ SI TOKEN → ESSAYER PRIVÉ
    // =========================
    if (token) {
        try {
            const res = await fetch(`${API_BASE_URL}/api/objets/prive/qr/${qrCode}`, {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            if (res.ok) {
                return await res.json();
            }

            // ⚠️ Si 403 → pas propriétaire
             if (!token) {
    window.location.href = `makwab-login.html?qr=${qrCode}`;
    return;
}

        } catch (e) {
            console.warn("Erreur privé :", e);
        }
    }

    // =========================
    // 2️⃣ FALLBACK PUBLIC
    // =========================
    const resPublic = await fetch(`${API_BASE_URL}/api/objets/public/${qrCode}`);

    if (!resPublic.ok) {
        throw new Error(`Objet introuvable (${resPublic.status})`);
    }

    return await resPublic.json();
}

// =============================
// 2️⃣ MONTAGE DE LA FICHE CONSULTATIVE PRIVÉE
// =============================
function mount(objet) {
    const setText = (id, value) => {
        const el = document.getElementById(id);
        if (el) el.textContent = value ?? "—";
    };

    // ---- DONNÉES DE L'OBJET ----
    setText("objectNameDisplay", objet.libelleObjet);
    setText("categoryVal", objet.libelleObjet);
    setText("descVal", objet.description);
    setText("rewardVal", objet.hasRecompense ? "Oui" : "Non");
    setText("foundVal", objet.retrouve ? "Oui" : "Non");

    // ---- DONNÉES DU PROPRIÉTAIRE ----
    const fullName = `${objet.proprietaireNom || ""} ${objet.proprietairePrenom || ""}`.trim();
    setText("ownerName", fullName || "Propriétaire non renseigné");
    setText("ownerPhone", objet.proprietaireTelephone || "Non disponible");
    setText("ownerEmail", objet.proprietaireEmail || "Non disponible");

    // ---- PHOTOS DE L'OBJET ----
    const container = document.getElementById("objImages");
    if (container) {
        container.innerHTML = objet.photos?.length
            ? objet.photos.map(p => `<img src="${p}" alt="Photo de l'objet" style="max-width:100%; margin-bottom:10px;">`).join("")
            : "<small>Aucune photo enregistrée.</small>";
    }

    // ---- CANAUX DE CONTACT ----
    const channelsRow = document.getElementById("channelsRow");
    if (channelsRow) {
        channelsRow.innerHTML = "";
        const channels = [
            { key: "proprietaireTelephone", label: "WhatsApp" },
            { key: "proprietaireEmail", label: "Email" }
        ];

        let available = false;
        channels.forEach(c => {
            const value = objet[c.key];
            if (value && value !== "—") {
                available = true;
                const card = document.createElement("div");
                card.className = "card-channel";
                card.dataset.channel = c.label;
                 const icons = {
    WhatsApp: "https://cdn.jsdelivr.net/gh/simple-icons/simple-icons/icons/whatsapp.svg",
    Email: "https://cdn.jsdelivr.net/gh/simple-icons/simple-icons/icons/gmail.svg",
     Appels: "https://cdn.jsdelivr.net/gh/simple-icons/simple-icons/icons/gmail.svg",
      Facebook: "https://cdn.jsdelivr.net/gh/simple-icons/simple-icons/icons/gmail.svg"
};

card.innerHTML = `
    <img src="${icons[c.label]}" 
         alt="${c.label}" 
         style="width:24px;height:24px;display:block;margin:0 auto 5px;">
    <small>${c.label}</small>
`;

card.style.textAlign = "center";
card.style.width = "70px";
card.style.background = "#f9f9f9";
                card.style.cursor = "pointer";
                card.style.padding = "10px";
                card.style.border = "1px solid #ccc";
                card.style.borderRadius = "5px";
                card.style.marginRight = "10px";
                card.style.display = "inline-block";

                 

                channelsRow.appendChild(card);
            }
        });

        if (!available) {
            channelsRow.textContent = "Aucun canal de contact disponible";
        }
    }
}

// =============================
// 3️⃣ AFFICHAGE D’UNE PAGE D’ERREUR
// =============================
function showErrorPage(title, message) {
    document.body.innerHTML = `
        <div style="padding:20px; text-align:center">
            <h2>${title}</h2>
            <p>${message}</p>
        </div>
    `;
}

// =============================
// 4️⃣ LANCEMENT DE L'APPLICATION
// =============================
init();