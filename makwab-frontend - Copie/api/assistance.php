<?php
header('Content-Type: application/json');

// Sécurité basique
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode([
        'success' => false,
        'message' => 'Méthode non autorisée'
    ]);
    exit;
}

// Lire le JSON envoyé
$data = json_decode(file_get_contents("php://input"), true);

// Vérifier les champs
$name    = trim($data['name'] ?? '');
$email   = trim($data['email'] ?? '');
$subject = trim($data['subject'] ?? '');
$message = trim($data['message'] ?? '');

if (!$name || !$email || !$subject || !$message) {
    echo json_encode([
        'success' => false,
        'message' => 'Champs manquants'
    ]);
    exit;
}

// Validation email
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode([
        'success' => false,
        'message' => 'Email invalide'
    ]);
    exit;
}

/* ===============================
   ENVOI EMAIL (VERSION SIMPLE)
================================ */

// Adresse qui reçoit les messages
$to = "makwabhelp@gmail.com"; // ← changez plus tard si besoin

$emailSubject = "Assistance makwab — " . ucfirst($subject);

$emailBody = "
Nom : $name
Email : $email
Sujet : $subject

Message :
$message
";

$headers = "From: Makwab <no-reply@makwab.com>\r\n";
$headers .= "Reply-To: $email\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8";

// Envoi
$mailSent = mail($to, $emailSubject, $emailBody, $headers);

if ($mailSent) {
    echo json_encode([
        'success' => true,
        'message' => 'Message envoyé avec succès'
    ]);
} else {
    echo json_encode([
        'success' => false,
        'message' => 'Erreur lors de l’envoi'
    ]);
}