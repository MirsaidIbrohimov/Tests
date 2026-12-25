<?php
header('Content-Type: text/plain; charset=utf-8');

echo "HTTP usuli: " . ($_SERVER['REQUEST_METHOD'] ?? 'noma\'lum') . "\n";
echo "PHP ishlayapti. Versiya: " . PHP_VERSION . "\n";
echo "Versiya yetarlimi (7.0+): " . (version_compare(PHP_VERSION, '7.0', '>=') ? 'HA' : "YO'Q") . "\n";

$d = __DIR__ . '/data';
if (!is_dir($d)) {
    @mkdir($d, 0755, true);
}

echo "data papkasiga yozish mumkinmi: " . (is_writable($d) ? 'HA' : "YO'Q") . "\n";
echo "api.php bormi: " . (file_exists(__DIR__ . '/api.php') ? 'HA' : "YO'Q") . "\n";
