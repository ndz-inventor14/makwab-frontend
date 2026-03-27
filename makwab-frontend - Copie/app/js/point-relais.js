 document.addEventListener('DOMContentLoaded', () => {

  const villesData = {
    "Yaoundé": [
      { nom: "makwaShop Bastos", quartier: "Essos", adresse: "Rue des Pins", tel: "+237670000000", logo: "logo.jpg" },
      { nom: "Boutique Mont Fébé", quartier: "Mont Fébé", adresse: "Avenue Foch", tel: "+237691020705", logo: "logo.jpg" }
    ],
    "Douala": [
      { nom: "Boutique Horizon Express", quartier: "Bonapriso", adresse: "Rue Tokoto", tel: "+237650000000", logo: "logo1.png" },
      { nom: "Shop makwab Bonapriso", quartier: "Bonapriso", adresse: "Avenue Kennedy", tel: "+237650000001", logo: "logo2.png" }
    ],
    "Bafoussam": [
      { nom: "Point Relais Centre", quartier: "Centre-ville", adresse: "Avenue de la Gare", tel: "+237680000000", logo: "logo1.png" }
    ],
    "Maroua": [], "Garoua": [], "Limbé": [], "Kribi": [], "Ebolowa": [], "Bertoua": [], "Ngaoundéré": []
  };

  const listeVilles = document.getElementById("listeVilles");

  // Génération de la liste des villes
  Object.keys(villesData).forEach(ville => {
    const btn = document.createElement("button");
    btn.className = "ville-button";
    btn.innerHTML = `🏙️ ${ville}`;

    const pointsContainer = document.createElement("div");
    pointsContainer.style.marginBottom = "15px";
    pointsContainer.style.display = "none";
    pointsContainer.className = "points-container";

    btn.addEventListener("click", () => {
      const isActive = btn.classList.contains("active");

      // Fermer tous les autres boutons et containers
      document.querySelectorAll(".ville-button").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".points-container").forEach(pc => {
        pc.style.display = "none";
        pc.innerHTML = "";
      });

      if (!isActive) {
        btn.classList.add("active");
        pointsContainer.style.display = "block";

        const relais = villesData[ville];

        if (relais.length === 0) {
          pointsContainer.innerHTML = `
            <p style="color:#6b7280; font-size:14px;">
              Aucun point relais disponible pour <strong>${ville}</strong> pour le moment.
            </p>
          `;
        } else {
          relais.forEach(pr => {
            const card = document.createElement("div");
            card.className = "point-relais-card";

            card.innerHTML = `
              <div style="display:flex; align-items:center; gap:15px; margin-bottom:10px;">
                <img src="${pr.logo}" alt="logo point relais" style="width:60px; height:60px; border-radius:10px;">
                <h3>${pr.nom}</h3>
              </div>
              <p>📍 Quartier : ${pr.quartier}</p>
              <p>📍 Adresse : ${pr.adresse}</p>
              <button class="btn-whatsapp" onclick="contacterWhatsApp('${pr.tel}')">
                📱 Contacter sur WhatsApp
              </button>
            `;

            pointsContainer.appendChild(card);
            setTimeout(() => card.classList.add("visible"), 50);
          });
        }
      }
    });

    listeVilles.appendChild(btn);
    listeVilles.appendChild(pointsContainer);
  });

  // Fonction WhatsApp
  window.contacterWhatsApp = function(numero) {
    const message = encodeURIComponent("Bonjour, j’ai retrouvé un objet et je souhaite le déposer dans votre point relais makwab.");
    window.open(`https://wa.me/${numero}?text=${message}`, '_blank');
  };

  /* ------------------------------------------
     Formulaire trouveur (désactivé temporairement)
  ------------------------------------------ */
  /*
  document.getElementById('trouveurForm').addEventListener('submit', function(e){
    e.preventDefault();
    alert("Merci ! Vos informations ont été envoyées à Makwab.");
    this.reset();
  });
  */

});