document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(window.location.search);
  const objectId = params.get("id");
  const loader = document.getElementById('loader');

  if (!objectId) {
    alert("Objet introuvable");
    window.location.href = "dashboard.html";
    return;
  }

  loader.classList.remove('hidden');

  // --- Fetch objet depuis backend ---
  async function fetchObject(id) {
    const res = await fetch(`/api/objects/${id}`);
    if (!res.ok) throw new Error("Objet introuvable");
    return await res.json();
  }

  let objet;
  try {
    objet = await fetchObject(objectId);
  } catch (err) {
    alert("Objet non trouvé côté serveur");
    console.error(err);
    window.location.href = "dashboard.html";
    return;
  }

  // --- Affichage données ---
  document.getElementById("objectName").textContent = objet.objectName || "—";
  document.getElementById("objectID").textContent = `ID : ${objet.id}`;
  document.getElementById("categoryVal").textContent = objet.category || "—";
  document.getElementById("descVal").textContent = objet.objectDesc || "—";
  document.getElementById("rewardVal").textContent = objet.reward ? "Oui" : "Non";

  const owner = objet.ownerRef || {};
  document.getElementById("ownerName").textContent = owner.name || "—";

  // --- Photos ---
  const photosContainer = document.getElementById("objImages");
  photosContainer.innerHTML = "";
  if (Array.isArray(objet.photos) && objet.photos.length) {
    objet.photos.forEach(src => {
      const img = document.createElement("img");
      img.src = src;
      img.alt = "Photo objet";
      img.className = "w-24 h-24 object-cover rounded";
      photosContainer.appendChild(img);
    });
  } else {
    photosContainer.textContent = "Aucune photo";
  }

  // --- Canaux ---
  const channelsRow = document.getElementById("channelsRow");
  channelsRow.innerHTML = "";
  const channelMap = [
    { key: "phone1", label: "WhatsApp" },
    { key: "phone2", label: "Appels" },
    { key: "email", label: "Email" },
    { key: "facebook", label: "Facebook" }
  ];

  channelMap.forEach(c => {
    if (owner[c.key]) {
      const btn = document.createElement("button");
      btn.textContent = c.label;
      btn.className = "px-3 py-1 rounded bg-gray-200";
      btn.addEventListener("click", () => alert(`${c.label} : ${owner[c.key]}`));
      channelsRow.appendChild(btn);
    }
  });

  // --- Actions admin ---
  document.getElementById("btnDeleteObject").addEventListener("click", async () => {
    if (!confirm(`Confirmer suppression de ${objet.objectName} ?`)) return;
    try {
      const res = await fetch(`/api/objects/${objectId}/delete`, { method: "DELETE" });
      if (!res.ok) throw new Error("Erreur suppression");
      alert("Objet supprimé");
      window.location.href = "dashboard.html";
    } catch(e) {
      console.error(e);
      alert("Impossible de supprimer l'objet");
    }
  });

  document.getElementById("btnEditObject").addEventListener("click", () => {
    window.location.href = `admin-objet-edit.html?id=${objectId}`;
  });

  loader.classList.add('hidden');
});