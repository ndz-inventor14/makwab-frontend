 const API_BASE_URL = window.API_BASE_URL;

// =============================
// 🔹 INIT PAGE
// =============================
document.addEventListener("DOMContentLoaded", () => {

    // 👉 Pré-remplissage email (UX moderne)
document.addEventListener("DOMContentLoaded", () => {
    const savedEmail = localStorage.getItem("userEmail");
    if (savedEmail) {
        document.getElementById("email").value = savedEmail;
    }
});

});

// =============================
// 🔹 DOM
// =============================
const loginForm = document.getElementById('loginForm');  
const modal = document.getElementById('successModal');  
const modalMessage = document.getElementById('modalMessage');  
const closeModal = document.querySelector('.modal .close');  
const goDashboard = document.getElementById('goDashboard');  
const toggle = document.getElementById("togglePassword");  
const pwdInput = document.getElementById("password");

// =============================
// 🔹 UTIL
// =============================
function showModal(message, redirectUrl = null) {
    modalMessage.textContent = message;
    modal.style.display = 'flex';

    goDashboard.onclick = () => {
        modal.style.display = 'none';
        if (redirectUrl) window.location.href = redirectUrl;
    };
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPassword(pwd) {
    return pwd.length >= 6;
}

// =============================
// 🔹 LOGIN
// =============================
loginForm.addEventListener('submit', async function(e) {
    e.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = pwdInput.value;

    // 🔒 VALIDATION
    if (!email || !password) {
        return showModal("❌ Veuillez remplir tous les champs !");
    }

    if (!isValidEmail(email)) {
        return showModal("❌ Email invalide !");
    }

    if (!isValidPassword(password)) {
        return showModal("❌ Mot de passe trop court !");
    }

    try {
        const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();

        if (!res.ok || !data.token) {
            return showModal(`❌ ${data.message || "Identifiants incorrects"}`);
        }

        // =============================
        // 🔐 STOCKAGE PROPRE
        // =============================
        localStorage.setItem("makwab-jwt", data.token);
        localStorage.setItem("makwab_last_email", email);

        localStorage.setItem("makwabUser", JSON.stringify({
            id: data.userId,
            role: data.role,
            email: email
        }));

        // =============================
        // 🎯 LOGIQUE INTELLIGENTE
        // =============================

        const params = new URLSearchParams(window.location.search);
        const qrCode = params.get("qr");

        // 👉 CAS 1 & 2 : accès à un objet via QR
        if (qrCode) {
            showModal(
                " Connexion établie ! Accès à votre fiche makwab...",
                `fiche-consultative.html?qr=${qrCode}`
            );
        }

    } catch (err) {
        console.error(err);
        showModal("❌ Une erreur est survenue. Veuillez réessayer.");
    }
});

// =============================
// 🔹 MODAL
// =============================
closeModal.onclick = () => modal.style.display = 'none';

window.onclick = e => {
    if (e.target == modal) modal.style.display = 'none';
};

// =============================
// 🔹 TOGGLE PASSWORD
// =============================
toggle.textContent = "🙈";

toggle.addEventListener("click", function () {
    if (pwdInput.type === "password") {
        pwdInput.type = "text";
        toggle.textContent = "👁️";
    } else {
        pwdInput.type = "password";
        toggle.textContent = "🙈";
    }
});