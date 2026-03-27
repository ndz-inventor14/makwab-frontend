
document.addEventListener('DOMContentLoaded', async function () {

/* =========================
ÉLÉMENTS DOM
========================= */
const navButtons = document.querySelectorAll('.nav button');
const sections = document.querySelectorAll('main .section');
const sidebar = document.getElementById('sidebar');
const overlay = document.getElementById('overlay');
const hamburger = document.getElementById('hamburger');
const loader = document.getElementById('loader');
const objetList = document.getElementById('objetList');

 
// UTILISATEUR CONNECTÉ (TEMP)


async function getConnectedUser() {
  const token = localStorage.getItem("jwtToken");
  if (!token) return null;

  try {
    const res = await fetch("/api/proprietaire/me", {
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      }
    });
    if (!res.ok) throw new Error("Utilisateur non authentifié");
    return await res.json(); // {id, name, email, phone1, ...}
  } catch (e) {
    console.error(e);
    return null;
  }
}


// // // Exemple d’utilisation

let connectedUser = await getConnectedUser();
if(!connectedUser){
  // redirection vers login ou fallback
  window.location.href = "../auth/login.html";
}


 
/* =========================
PARAMÈTRES DU COMPTE
========================= */
  async function initAccountSettings(user) {
  const accountForm = document.getElementById("accountForm");
  if (!accountForm) return;

  // Pré-remplir champs
  accountForm.acc_name.value = user.name || "";
  accountForm.acc_email.value = user.email || "";
  accountForm.acc_whatsapp.value = user.phone1 || "";

  // Soumission formulaire
  accountForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = accountForm.acc_name.value.trim();
    const email = accountForm.acc_email.value.trim();
    const whatsapp = accountForm.acc_whatsapp.value.trim();
    const password = accountForm.acc_password.value.trim();
    const token = localStorage.getItem("jwtToken");

    try {
      const res = await fetch("/api/proprietaire/me", {
        method: "PUT",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name,
          email,
          phone: whatsapp,
          newPassword: password || undefined
        })
      });

      const result = await res.json();
      if (result.success) {
        alert("✅ Compte mis à jour !");
        accountForm.acc_password.value = "";
        connectedUser = result.user; // mettre à jour localement
      } else {
        alert("❌ " + (result.message || "Impossible de sauvegarder."));
      }
    } catch (err) {
      console.error(err);
      alert("❌ Erreur serveur.");
    }
  });
}





/* =========================
MENU MOBILE
========================= */
hamburger?.addEventListener('click', () => {
sidebar.classList.toggle('open');
overlay.classList.toggle('visible');
});

overlay?.addEventListener('click', () => {
sidebar.classList.remove('open');
overlay.classList.remove('visible');
});

/* =========================
NAVIGATION SIDEBAR
========================= */
navButtons.forEach(btn => {
btn.addEventListener('click', () => {
const targetId = btn.dataset.section;

sections.forEach(section => {  
    section.hidden = section.id !== targetId;  
  });  

  navButtons.forEach(b => b.classList.remove('active'));  
  btn.classList.add('active');  

  sidebar.classList.remove('open');  
  overlay.classList.remove('visible');  
});

});




/* =========================
CRÉATION CARTE OBJET
(logique makwab)
========================= */
 function makeObjectCard(data) {
  const card = document.createElement("div");  
  card.className = "object-card";  

  const row = document.createElement("div");  
  row.className = "row";  

  const title = document.createElement("strong");  
  title.textContent = data.objectName;  

  const idDiv = document.createElement("div");  
  idDiv.className = "muted";  
  idDiv.textContent = data.id;  

  row.appendChild(title);  
  row.appendChild(idDiv);  

  const note = document.createElement("div");  
  note.className = "muted-small";  
  note.textContent = data.note || "";  

  const actions = document.createElement("div");  
  actions.className = "object-actions";  

  const seeBtn = document.createElement("button");  
  seeBtn.className = "btn-view";  
  seeBtn.textContent = "Voir";  
  seeBtn.addEventListener("click", (e) => {  
    e.stopPropagation();  
    window.location.href = `../objects/fiche-consultative.html?id=${data.id}`;  
  });  
  actions.appendChild(seeBtn);  

  if (data.ownerRef.id === connectedUser.id) {  
    const deleteBtn = document.createElement("button");  
    deleteBtn.className = "btn-delete";  
    deleteBtn.textContent = "Supprimer";  
    deleteBtn.addEventListener("click", async (e) => {  
      e.stopPropagation();  
      if (!confirm(`Confirmez la suppression de "${data.objectName}" ?`)) return;  
      const check = prompt('Tapez "SUPPRIMER" pour confirmer :');  
      if (check !== "SUPPRIMER") { alert("Suppression annulée."); return; }  
      try {
        const token = localStorage.getItem("jwtToken");
        const res = await fetch(`/api/proprietaire/objets/${data.id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
        });
        if (!res.ok) throw new Error("Erreur suppression");
        const result = await res.json();
        if (result.success) {
          alert("✅ Objet supprimé avec succès !");
          card.remove();
          initDashboard();
        } else {
          alert("❌ " + (result.message || "Impossible de supprimer l'objet."));
        }
      } catch (err) {
        console.error(err);
        alert("❌ Impossible de supprimer l'objet. Réessayez plus tard.");
      }
    });  
    actions.appendChild(deleteBtn);  
  }

  card.appendChild(row);  
  if (note.textContent) card.appendChild(note);  
  card.appendChild(actions);  

  return card;
}


/* =========================
STATS
========================= */
function updateStats(objectCount, scanCount) {
const objEl = document.getElementById("stats-obj-count");
const scanEl = document.getElementById("stats-scan-count");

if (objEl) objEl.textContent = objectCount;  
if (scanEl) scanEl.textContent = scanCount;

}

/* =========================

  
FETCH OBJETS (MOCK)
→ API backend plus tard
========================= */
 /* =========================
FETCH OBJETS POUR L'UTILISATEUR
========================= */
 async function fetchObjectsForUser(userId) {
  const token = localStorage.getItem("jwtToken");
  try {
    const res = await fetch(`/api/proprietaire/objets`, {
      headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" }
    });
    if (!res.ok) throw new Error("Impossible de récupérer les objets");
    return await res.json();
  } catch (e) { console.error(e); return []; }
}

/* =========================
FETCH NOTIFICATIONS
========================= */
 async function fetchNotifications() {
  const token = localStorage.getItem("jwtToken");
  try {
    const res = await fetch(`/api/proprietaire/notifications`, {
      headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" }
    });
    if (!res.ok) throw new Error("Impossible de récupérer les notifications");
    return await res.json();
  } catch (e) { console.error(e); return []; }
}

/* =========================
FETCH STATS
========================= */
 async function fetchStats() {
  const token = localStorage.getItem("jwtToken");
  try {
    const res = await fetch(`/api/proprietaire/stats`, {
      headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" }
    });
    if (!res.ok) throw new Error("Impossible de récupérer les stats");
    return await res.json();
  } catch (e) { console.error(e); return { objectCount: 0, scanCount: 0 }; }
}


/* =========================
METTRE À JOUR LA SECTION NOTIFICATIONS
========================= */
  async function updateNotifications() {
  const container = document.getElementById("notificationList");
  if (!container) return;
  container.innerHTML = "";

  const notifications = await fetchNotifications();
  if (notifications.length === 0) {
    container.innerHTML = '<p class="muted">Aucune notification pour le moment.</p>';
    return;
  }

  notifications.forEach(n => {
    const p = document.createElement("p");
    p.className = "muted";
    p.innerHTML = `${n.date} — <strong>${n.objetName}</strong> scanné à ${n.ville}`;
    container.appendChild(p);
  });
}


/* =========================
INITIALISATION DASHBOARD
========================= */
 async function initDashboard() {
  loader.style.display = "block";
  if (!objetList) return;

  objetList.innerHTML = "";
  const objects = await fetchObjectsForUser(connectedUser.id);
  objects.forEach(obj => objetList.appendChild(makeObjectCard(obj)));

  const stats = await fetchStats();
  updateStats(stats.objectCount, stats.scanCount);

  await updateNotifications();
  loader.style.display = "none";
}

/* =========================
   LOGIQUE DÉCONNEXION
========================= */
 logoutBtn?.addEventListener('click', () => {
  localStorage.removeItem("jwtToken");
  sessionStorage.clear();
  alert("Vous êtes déconnecté.");
  window.location.href = "../auth/login.html";
});


// ⚡ Initialisation après que tout soit défini
  
  await initAccountSettings(connectedUser);
  await initDashboard();
});

