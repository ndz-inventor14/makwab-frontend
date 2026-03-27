 <?php
// -----------------------------
// backend-ready Makwab finder form
// -----------------------------

header('Content-Type: application/json; charset=UTF-8');

// --- Anti-spam simple : limiter 1 soumission / IP / 60s ---
$ip = $_SERVER['REMOTE_ADDR'];
$rateFile = sys_get_temp_dir() . "/makwab_rate_" . md5($ip) . ".txt";
if (file_exists($rateFile)) {
    $lastTime = intval(file_get_contents($rateFile));
    if (time() - $lastTime < 60) {
        echo json_encode([
            "status" => "error",
            "message" => "Veuillez attendre avant de soumettre à nouveau."
        ]);
        exit;
    }
}
file_put_contents($rateFile, time());

// --- Récupération JSON envoyé par le frontend ---
$data = json_decode(file_get_contents("php://input"), true);

// --- Nettoyage & validation des champs ---
$name = trim($data["name"] ?? "");
$phone = trim($data["phone"] ?? "");
$email = trim($data["email"] ?? "");
$objectId = trim($data["objectId"] ?? "");
$canal = trim($data["canal"] ?? "");

// Validation minimale
if (!$name || !$phone) {
    echo json_encode([
        "status" => "error",
        "message" => "Nom et téléphone obligatoires."
    ]);
    exit;
}

// Nettoyage basique
$name = filter_var($name, FILTER_SANITIZE_STRING);
$phone = preg_replace('/[^0-9+]/', '', $phone);
$email = filter_var($email, FILTER_VALIDATE_EMAIL) ?: "";

// --- Préparer message pour email ou futur stockage DB ---
$to = "makwabhelp@gmail.com";
$subject = "Nouvelle tentative de restitution – Makwab (Objet ID : $objectId)";

$message = "
Un utilisateur a rempli la fiche de restitution Makwab.

INFOS TROUVEUR
- Nom : $name
- Téléphone : $phone
- Email : " . ($email ?: "Non fourni") . "

OBJET CONCERNÉ
- ID : $objectId

CANAL UTILISÉ
- $canal

IP : $ip
Date : " . date("Y-m-d H:i:s") . "
";

$headers = "From: noreply@makwab.com\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";

// --- Envoi email ---
$mailSent = mail($to, $subject, $message, $headers);

// --- Réponse JSON ---
if ($mailSent) {
    echo json_encode([
        "status" => "ok",
        "message" => "Votre formulaire a été envoyé avec succès. Merci !"
    ]);
} else {
    echo json_encode([
        "status" => "error",
        "message" => "Impossible d’envoyer le formulaire. Veuillez réessayer plus tard."
    ]);
}

// --- Optionnel : sauvegarde locale pour futur DB (JSON file) ---
// $storageFile = __DIR__ . "/data/finders.json";
// $allData = file_exists($storageFile) ? json_decode(file_get_contents($storageFile), true) : [];
// $allData[] = ['name'=>$name, 'phone'=>$phone, 'email'=>$email, 'objectId'=>$objectId, 'canal'=>$canal, 'ip'=>$ip, 'date'=>date("Y-m-d H:i:s")];
// file_put_contents($storageFile, json_encode($allData, JSON_PRETTY_PRINT));
?>