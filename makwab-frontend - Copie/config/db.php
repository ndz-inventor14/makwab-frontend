<?php
// db.php = connexion à la base de données

$host = "localhost";      // serveur MySQL (souvent localhost)
$dbname = "makwab_db";    // NOM de votre base (à adapter)
$user = "root";           // utilisateur MySQL
$pass = "";               // mot de passe MySQL

try {
    $pdo = new PDO(
        "mysql:host=$host;dbname=$dbname;charset=utf8mb4",
        $user,
        $pass,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
        ]
    );
} catch (PDOException $e) {
    die("Erreur connexion base de données");
}