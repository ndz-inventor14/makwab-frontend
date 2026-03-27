<?php
// Définir le header JSON
header('Content-Type: application/json');

// Lire les données JSON envoyées par fetch
$data = json_decode(file_get_contents('php://input'), true);

// Extraire les valeurs et sécuriser
$name = trim($data['name'] ?? '');
$email = trim($data['email'] ?? '');
$message = trim($data['message'] ?? '');

// Validation simple côté serveur
if (!$name || !$email || !$message) {
    echo json_encode(['success' => false, 'message' => '❌ Tous les champs sont requis !']);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'message' => '❌ Email invalide !']);
    exit;
}

// Préparer l'email
$to = "makwabhelp@gmail.com"; // ← remplace par ton email
$subject = "Nouveau message de $name via makwab";
$body = "Nom: $name\nEmail: $email\nMessage: $message";
$headers = "From: $email\r\nReply-To: $email\r\n";

// Envoyer l'email
if(mail($to, $subject, $body, $headers)) {
    echo json_encode(['success' => true, 'message' => '✅ Message envoyé avec succès !']);
} else {
    echo json_encode(['success' => false, 'message' => '❌ Impossible d’envoyer le message.']);
}
?>