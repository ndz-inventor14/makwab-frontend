<?php
header('Content-Type: application/json');

// Sécurité basique
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  http_response_code(405);
  echo json_encode(['success'=>false, 'error'=>'Méthode non autorisée']);
  exit;
}

// Lire le JSON brut
$raw = file_get_contents("php://input");
$data = json_decode($raw, true);

if (!$data) {
  http_response_code(400);
  echo json_encode(['success'=>false, 'error'=>'JSON invalide']);
  exit;
}

// 🔒 Vérifications minimales
if (empty($data['objectName'])) {
  echo json_encode(['success'=>false, 'error'=>"Nom de l'objet manquant"]);
  exit;
}

if (empty($data['ownerRef']['ownerName']) || empty($data['ownerRef']['phone1'])) {
  echo json_encode(['success'=>false, 'error'=>"Informations propriétaire manquantes"]);
  exit;
}

// ✅ CGU OBLIGATOIRE (serveur)
if (empty($data['cguAccepted']) || $data['cguAccepted'] !== true) {
  echo json_encode([
    'success'=>false,
    'error'=>"CGU non acceptées"
  ]);
  exit;
}

/*
🟡 PLUS TARD :
- Connexion BD
- INSERT users
- INSERT objects
- Logs de scan
*/

// Pour l’instant : simulation OK
echo json_encode([
  'success'=>true,
  'message'=>'Objet enregistré (mode attente backend)',
  'objectId'=>$data['id'] ?? null
]);