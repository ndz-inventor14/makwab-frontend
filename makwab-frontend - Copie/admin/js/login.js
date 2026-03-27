 // admin-login.js
import { API_BASE_URL } from "./app.js";

document.addEventListener("DOMContentLoaded", () => {
    const adminEmail = document.getElementById("adminEmail");
    const adminPassword = document.getElementById("adminPassword");
    const loginBtn = document.getElementById("loginBtn");
    const errorBox = document.getElementById("errorBox");

    loginBtn.addEventListener("click", async (e) => {
        e.preventDefault(); // éviter le submit classique

        // Reset error
        errorBox.style.display = "none";
        errorBox.textContent = "";

        const email = adminEmail.value.trim();
        const password = adminPassword.value.trim();

        if (!email || !password) {
            errorBox.textContent = "Veuillez renseigner tous les champs.";
            errorBox.style.display = "block";
            return;
        }

        try {
            const res = await fetch(`${API_BASE_URL}/api/admin/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            });

            if (res.status === 401) {
                errorBox.textContent = "Email ou mot de passe incorrect.";
                errorBox.style.display = "block";
                return;
            }

            if (!res.ok) throw new Error("Erreur serveur");

            const data = await res.json();

            // 🔹 On stocke le token pour les prochaines requêtes admin sécurisées
            if (data.token) {
                localStorage.setItem("adminToken", data.token);
                window.location.href = "dashboard.html"; // ou admin-dashboard.html
            } else {
                errorBox.textContent = "Erreur inattendue : token manquant.";
                errorBox.style.display = "block";
            }
        } catch (err) {
            console.error(err);
            errorBox.textContent = "Impossible de se connecter. Vérifiez votre connexion.";
            errorBox.style.display = "block";
        }
    });
});
