<?php
$host = '127.0.0.1';
$db_name = 'tm_app';
$username = 'root';
$password = ''; // Default WampServer password is empty

try {
    $conn = new PDO("mysql:host=$host;dbname=$db_name;charset=utf8mb4", $username, $password);
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $conn->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch(PDOException $e) {
    header('HTTP/1.1 500 Internal Server Error');
    echo json_encode(['code' => 500, 'message' => 'Database connection failed: ' . $e->getMessage()]);
    exit;
}

