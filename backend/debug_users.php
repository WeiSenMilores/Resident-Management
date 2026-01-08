<?php
require_once 'config.php';

echo "<h2>Debug: User List</h2>";
echo "<p>Total Users: " . $conn->query("SELECT COUNT(*) FROM users")->fetchColumn() . "</p>";

$stmt = $conn->prepare("SELECT id, full_name, phone_number FROM users LIMIT 10");
$stmt->execute();
$users = $stmt->fetchAll();

echo "<table border='1'><tr><th>ID</th><th>Name</th><th>Phone (Login Username)</th></tr>";
foreach ($users as $u) {
    echo "<tr>";
    echo "<td>" . $u['id'] . "</td>";
    echo "<td>" . $u['full_name'] . "</td>";
    echo "<td>" . $u['phone_number'] . "</td>";
    echo "</tr>";
}
echo "</table>";
?>
