  import { API_BASE_URL } from "./app.js";

 
 // =============================
// 1. Récupération de l'ID QR
// =============================
const params = new URLSearchParams(window.location.search);
const objectId = params.get("id");

// QR vierge ou invalide
if (!objectId || objectId === "NEW") {
    console.warn("QR vierge détecté → redirection vers enregistrement");
    window.location.href = "../objects/fiche-enregistrement.html?new=1";
    return;
}

// =============================
// 2. Fetch objet depuis backend
// =============================
 async function fetchObject(id) {
    const jwt = localStorage.getItem('jwtToken'); // récupérer le token JWT

     const res = await fetch(
  `${API_BASE_URL}/api/objets/prive/${encodeURIComponent(id)}`,
  {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${jwt}`
    }
  }
);


    if (!res.ok) {
        throw new Error("Objet introuvable ou accès refusé");
    }

    return await res.json();
}


// =============================
// 3. Montage de la fiche
// =============================
async function mount() {
    let objet;

    try {
        objet = await fetchObject(objectId);
    } catch (err) {
        console.warn("Objet non trouvé :", err);

        // UX claire → pas de redirection forcée
        document.body.innerHTML = 
             document.body.innerHTML = `
  <div style="padding:20px; text-align:center">
    <h2>Objet non enregistré</h2>
    <p>Ce QR code n'est pas encore associé à un objet.</p>
    <a href="../objects/fiche-enregistrement.html?new=1"
       style="display:inline-block;margin-top:15px">
       Enregistrer cet objet
    </a>
  </div>
`;

        return;
    }

    // =============================
    // 4. Affichage des données
    // =============================
    const setText = (id, value) => {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
    };

    setText(
        "objectNameDisplay",
        objet.objectName ? `Nom de l'objet : ${objet.objectName}` : "Nom de l'objet : —"
    );

    setText("categoryVal", objet.category || "Non précisé");
    setText("descVal", objet.objectDesc || "Aucune description");
    setText("rewardVal", objet.reward ? "Oui" : "Non");

    const owner = objet.ownerRef || {};
    setText(
        "ownerName",
        owner.ownerName ? `Propriétaire : ${owner.ownerName}` : "—"
    );

    // =============================
    // 5. Photos de l'objet
    // =============================
    // const container = document.getElementById("objImages");
    // if (container) {
    //     container.innerHTML = "";

    //     if (Array.isArray(objet.photos) && objet.photos.length > 0) {
    //         objet.photos.slice(0, 3).forEach(src => {
    //             const img = document.createElement("img");
    //             img.src = src;
    //             img.alt = "Photo de l'objet";
    //             container.appendChild(img);
    //         });
    //     } else {
    //         container.innerHTML = "<small>Aucune photo enregistrée.</small>";
    //     }
    // }

    // =============================
    // 6. Canaux de contact
    // =============================
    const channelsRow = document.getElementById("channelsRow");
    if (channelsRow) {
        channelsRow.innerHTML = "";

        const channelMap = [
            { key: "phone1", label: "WhatsApp" },
            { key: "phone2", label: "Appels" },
            { key: "email", label: "Email" },
            { key: "facebook", label: "Facebook" }
        ];

        let hasChannel = false;

        channelMap.forEach(c => {
            if (owner[c.key]) {
                hasChannel = true;
                const card = document.createElement("div");
                card.className = "card-channel";
                card.dataset.channel = c.label;
                card.textContent = c.label;
                channelsRow.appendChild(card);
            }
        });

        if (!hasChannel) {
            channelsRow.textContent = "Aucun canal de contact disponible";
        }
    }
}

// =============================
// 7. Lancement
// =============================
mount();