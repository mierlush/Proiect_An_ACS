<?php
try {
    require 'config.php';
    echo "Conexiunea la baza de date quizon a reușit!";
} catch (PDOException $e) {
    echo "EROARE DE CONEXIUNE: " . $e->getMessage();
}
?>