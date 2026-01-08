<?php
require_once 'config.php';

try {
    $sql = "ALTER TABLE users ADD COLUMN email VARCHAR(255) DEFAULT NULL AFTER full_name";
    $conn->exec($sql);
    echo "Column 'email' added successfully.";
} catch (PDOException $e) {
    if (strpos($e->getMessage(), "Duplicate column name") !== false) {
        echo "Column 'email' already exists.";
    } else {
        echo "Error: " . $e->getMessage();
    }
}
?>
