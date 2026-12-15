<?php
require_once __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];
$pdo = getDbConnection();

if ($method === 'GET') {
    $stmt = $pdo->query('SELECT shopee_url, tiktok_url, blibli_url FROM store_settings WHERE id = 1 LIMIT 1');
    $row = $stmt->fetch();

    sendJson([
        'success' => true,
        'stores'  => [
            'shopee' => $row['shopee_url'] ?? 'https://id.shp.ee/hMYjpb2Q',
            'tiktok' => $row['tiktok_url'] ?? 'https://vt.tokopedia.com/t/ZS95v1Q11xTtk-53cqq/',
            'blibli' => $row['blibli_url'] ?? 'https://www.blibli.com'
        ]
    ]);
}

if ($method === 'POST') {
    requireAdminAuth();
    $input = getJsonBody();

    $shopee = trim((string)($input['shopee'] ?? ''));
    $tiktok = trim((string)($input['tiktok'] ?? ''));
    $blibli = trim((string)($input['blibli'] ?? ''));

    $stmt = $pdo->prepare(
        'INSERT INTO store_settings (id, shopee_url, tiktok_url, blibli_url)
         VALUES (1, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           shopee_url = VALUES(shopee_url),
           tiktok_url = VALUES(tiktok_url),
           blibli_url = VALUES(blibli_url)'
    );
    $stmt->execute([$shopee, $tiktok, $blibli]);

    sendJson([
        'success' => true,
        'message' => 'Link toko di halaman Beranda berhasil diperbarui!'
    ]);
}

sendJson(['success' => false, 'message' => 'Metode tidak diizinkan.'], 405);
