// admin.js
import { API_BASE_URL } from "./app.js";

document.addEventListener("DOMContentLoaded", () => {

  // =========================
  // ÉLÉMENTS DOM
  // =========================
  const navButtons = document.querySelectorAll(".sidebar button[data-section]");
  const sections = document.querySelectorAll("main .section");
  const qrPreview = document.getElementById("qrPreview");
  const generateQRBtn = document.getElementById("generateQRBtn");
  const exportQRBtn = document.getElementById("exportQRBtn");
  const qrQuantityInput = document.getElementById("qrQuantity");
  const logoutBtn = document.getElementById("logoutBtn");

  // =========================
  // ADMIN CONNECTÉ
  // =========================
  const adminToken = localStorage.getItem("adminToken");

  if (!adminToken) {
    window.location.href = "/admin/login.html";
    return;
  }

  // =========================
  // NAVIGATION SIDEBAR
  // =========================
  navButtons.forEach((btn) => {
    btn.addEventListener("click", () => {

      const target = btn.dataset.section;

      sections.forEach((section) => {
        section.classList.toggle(
          "hidden",
          section.dataset.section !== target
        );
      });

      navButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });

  // =========================
  // LOGOUT
  // =========================
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("adminToken");
      window.location.href = "/admin/login.html";
    });
  }

  // =========================
  // GÉNÉRATION D'UN QR
  // =========================
  function generateSingleQR(id) {

    const container = document.createElement("div");
    container.className = "bg-white p-2 rounded shadow text-center text-xs";

    const qrDiv = document.createElement("div");

    new QRCode(qrDiv, {
      text: `http://localhost:5500/app/scan/scan.html?${id}`,
      width: 384,
      height: 384,
      colorDark: "#000000",
      colorLight: "#ffffff",
      correctLevel: QRCode.CorrectLevel.L
    });

    const label = document.createElement("div");
    label.textContent = id;
    label.style.fontSize = "10px";

    container.appendChild(qrDiv);
    container.appendChild(label);

    return container;
  }

  // =========================
  // GÉNÉRATION QR
  // =========================
  if (generateQRBtn) {

    generateQRBtn.addEventListener("click", async () => {

      const qty = parseInt(qrQuantityInput.value) || 1;

      qrPreview.innerHTML = "";

      try {

        const res = await fetch(`${API_BASE_URL}/api/admin/qrcodes`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + adminToken
          },
          body: JSON.stringify({
            quantity: qty
          })
        });

        if (!res.ok) {
          throw new Error("Erreur backend");
        }

        const qrList = await res.json();

        if (!Array.isArray(qrList)) {
          throw new Error("Format QR invalide");
        }

        qrList.forEach((qr) => {
          qrPreview.appendChild(generateSingleQR(qr.codeUnique));
        });

      } catch (error) {

        console.error("Erreur QR :", error);
        alert("Impossible de générer les QR : " + error.message);

      }

    });

  }

  // =========================
  // EXPORT QR
  // =========================
  if (exportQRBtn) {

    exportQRBtn.addEventListener("click", () => {

      const qrElements = qrPreview.querySelectorAll("div > div");

      if (qrElements.length === 0) {
        alert("Aucun QR généré !");
        return;
      }

      const zip = new JSZip();

      qrElements.forEach((qrDiv, index) => {

        const canvas = qrDiv.querySelector("canvas");

        if (canvas) {

          const dataURL = canvas.toDataURL("image/png");
          const base64 = dataURL.split(",")[1];

          zip.file(`MAKWAB_QR_${index + 1}.png`, base64, { base64: true });

        }

      });

      zip.generateAsync({ type: "blob" }).then((blob) => {

        const link = document.createElement("a");

        link.href = URL.createObjectURL(blob);
        link.download = "makwab_qr_codes.zip";

        link.click();

      });

    });

  }

});