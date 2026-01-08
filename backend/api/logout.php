<?php
require_once 'common.php';

// Just return success for logout, client handles token removal
sendResponse(200, 'Logged out successfully');
?>
