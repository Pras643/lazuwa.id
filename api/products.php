<?php
require_once __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];
$pdo = getDbConnection();

function formatProductRow(array $row): array {
    return [
        'id'          => (string)$row['id'],
        'name'        => $row['name'],
        'category'    => $row['category'],
        'image'       => $row['image'] ?? '',
        'description' => $row['description'],
        'linkTiktok'  => $row['link_tiktok'] ?? '',
        'linkShopee'  => $row['link_shopee'] ?? '',
        'linkBlibli'  => $row['link_blibli'] ?? ''
    ];
}

// GET: Ambil semua produk dari MySQL
if ($method === 'GET') {
    $stmt = $pdo->query('SELECT id, name, category, image, description, link_tiktok, link_shopee, link_blibli FROM products ORDER BY id DESC');
    $rows = $stmt->fetchAll();
    $products = array_map('formatProductRow', $rows);
    sendJson(['success' => true, 'products' => $products]);
}

// POST: Tambah, Edit, Hapus, atau Reset Produk (khusus Admin)
if ($method === 'POST') {
    requireAdminAuth();
    $input = getJsonBody();
    $action = $input['action'] ?? 'save';

    if ($action === 'delete') {
        $id = (int)($input['id'] ?? 0);
        if ($id <= 0) {
            sendJson(['success' => false, 'message' => 'ID produk tidak valid.'], 400);
        }
        $stmt = $pdo->prepare('DELETE FROM products WHERE id = ?');
        $stmt->execute([$id]);
        sendJson(['success' => true, 'message' => 'Produk berhasil dihapus dari database.']);
    }

    if ($action === 'reset') {
        $pdo->beginTransaction();
        try {
            $pdo->exec('TRUNCATE TABLE products');
            $defaults = [
                [
                    "Gamis Syar'i Zulaikha Set Khimar",
                    "Wanita",
                    "https://placehold.co/600x800/DCD7CE/232323?text=Gamis+Syar%27i+Zulaikha",
                    "Bahan Ceruty Babydoll Armani full furing lembut, jatuh & tidak menerawang. Resleting depan (busui friendly) dan lengan manset kancing.\n\nDetail Ukuran:\n• S : LD 96 cm | PB 136 cm\n• M : LD 100 cm | PB 138 cm\n• L : LD 106 cm | PB 140 cm\n• XL : LD 112 cm | PB 142 cm",
                    "https://vt.tokopedia.com/t/ZS95v1Q11xTtk-53cqq/",
                    "https://id.shp.ee/hMYjpb2Q",
                    "https://www.blibli.com"
                ],
                [
                    "Baju Koko Kurta Al-Fatih Lengan 3/4",
                    "Pria",
                    "https://placehold.co/600x800/D5CFC4/232323?text=Baju+Koko+Al-Fatih",
                    "Bahan Katun Toyobo Fodu Import adem, menyerap keringat, dan tidak mudah kusut. Kerah sanghai minimalis dengan saku dada.\n\nDetail Ukuran:\n• M : LD 104 cm | PB 82 cm\n• L : LD 108 cm | PB 84 cm\n• XL : LD 114 cm | PB 86 cm",
                    "https://vt.tokopedia.com/t/ZS95v1Q11xTtk-53cqq/",
                    "https://id.shp.ee/hMYjpb2Q",
                    ""
                ],
                [
                    "Mukena Silk Lasercut Khadijah",
                    "Wanita",
                    "https://placehold.co/600x800/E2DDD5/232323?text=Mukena+Silk+Khadijah",
                    "Bahan Armani Silk Premium ringan, dingin di kulit, dengan tepian lasercut rapi dan tas pouch senada.\n\nDetail Ukuran (All Size Jumbo):\n• Panjang Atasan Depan: 120 cm\n• Panjang Atasan Belakang: 135 cm\n• Panjang Rok: 118 cm | Lebar Rok: 75 cm",
                    "https://vt.tokopedia.com/t/ZS95v1Q11xTtk-53cqq/",
                    "https://id.shp.ee/hMYjpb2Q",
                    "https://www.blibli.com"
                ],
                [
                    "Celana Sirwal Tactical Sunnah",
                    "Pria",
                    "https://placehold.co/600x800/CFC9BE/232323?text=Celana+Sirwal+Muslim",
                    "Bahan Katun Twill Stretch tebal dan nyaman untuk shalat maupun aktivitas harian. Pinggang karet elastis dengan tali pengencang.\n\nDetail Ukuran:\n• M : Lingkar Pinggang 70-92 cm | Panjang 85 cm\n• L : Lingkar Pinggang 74-98 cm | Panjang 87 cm\n• XL : Lingkar Pinggang 78-104 cm | Panjang 89 cm",
                    "https://vt.tokopedia.com/t/ZS95v1Q11xTtk-53cqq/",
                    "https://id.shp.ee/hMYjpb2Q",
                    ""
                ],
                [
                    "Sarung Tenun Songket Minimalis",
                    "Pria",
                    "https://placehold.co/600x800/D9D3C7/232323?text=Sarung+Tenun+lazuwa.id",
                    "Tenunan benang katun halus dengan motif geometris monokrom elegan khas lazuwa.id.\n\nDetail Ukuran:\n• Dewasa All Size: Tinggi 125 cm x Lebar Melingkar 210 cm",
                    "https://vt.tokopedia.com/t/ZS95v1Q11xTtk-53cqq/",
                    "https://id.shp.ee/hMYjpb2Q",
                    ""
                ],
                [
                    "Sajadah Travel Pouch Velvet & Kopiah",
                    "Pria",
                    "https://placehold.co/600x800/DFD9CE/232323?text=Sajadah+Travel+Pouch",
                    "Sajadah travel ringkas bahan suede beludru lembut dengan lapisan anti-slip di bagian bawah, mudah dilipat masuk ke saku.\n\nDetail Ukuran:\n• Ukuran Terbentang: 105 cm x 60 cm\n• Ukuran Terlipat (Pouch): 15 cm x 10 cm",
                    "https://vt.tokopedia.com/t/ZS95v1Q11xTtk-53cqq/",
                    "https://id.shp.ee/hMYjpb2Q",
                    "https://www.blibli.com"
                ],
                [
                    "Kopiah Peci Rajut & Bludru Eksklusif",
                    "Pria",
                    "https://placehold.co/600x800/D4CEC3/232323?text=Kopiah+Peci+Eksklusif",
                    "Kopiah nyaman dengan sirkulasi udara baik, jahitan kokoh, tidak mudah berubah bentuk.\n\nDetail Ukuran Lingkar Kepala:\n• No. 6 (56 cm), No. 7 (57 cm), No. 8 (58 cm), No. 9 (59 cm)",
                    "https://vt.tokopedia.com/t/ZS95v1Q11xTtk-53cqq/",
                    "https://id.shp.ee/hMYjpb2Q",
                    ""
                ]
            ];

            $ins = $pdo->prepare('INSERT INTO products (name, category, image, description, link_tiktok, link_shopee, link_blibli) VALUES (?, ?, ?, ?, ?, ?, ?)');
            foreach ($defaults as $item) {
                $ins->execute($item);
            }

            $updStore = $pdo->prepare('UPDATE store_settings SET shopee_url = ?, tiktok_url = ?, blibli_url = ? WHERE id = 1');
            $updStore->execute([
                'https://id.shp.ee/hMYjpb2Q',
                'https://vt.tokopedia.com/t/ZS95v1Q11xTtk-53cqq/',
                'https://www.blibli.com'
            ]);

            $pdo->commit();
            sendJson(['success' => true, 'message' => 'Data berhasil dikembalikan ke bawaan awal.']);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            sendJson(['success' => false, 'message' => 'Gagal mereset data.'], 500);
        }
    }

    // Simpan / Update produk
    $id          = isset($input['id']) && $input['id'] !== '' ? (int)$input['id'] : 0;
    $name        = trim((string)($input['name'] ?? ''));
    $category    = trim((string)($input['category'] ?? 'Wanita'));
    $image       = trim((string)($input['image'] ?? ''));
    $description = trim((string)($input['description'] ?? ''));
    $linkTiktok  = trim((string)($input['linkTiktok'] ?? ''));
    $linkShopee  = trim((string)($input['linkShopee'] ?? ''));
    $linkBlibli  = trim((string)($input['linkBlibli'] ?? ''));

    if ($name === '' || $description === '') {
        sendJson(['success' => false, 'message' => 'Nama produk dan keterangan wajib diisi.'], 400);
    }

    if (!in_array($category, ['Pria', 'Wanita'], true)) {
        $category = 'Wanita';
    }

    if ($id > 0) {
        if ($image === '') {
            $cur = $pdo->prepare('SELECT image FROM products WHERE id = ? LIMIT 1');
            $cur->execute([$id]);
            $existing = $cur->fetch();
            $image = $existing['image'] ?? '';
        }

        $stmt = $pdo->prepare(
            'UPDATE products
             SET name = ?, category = ?, image = ?, description = ?, link_tiktok = ?, link_shopee = ?, link_blibli = ?
             WHERE id = ?'
        );
        $stmt->execute([$name, $category, $image, $description, $linkTiktok, $linkShopee, $linkBlibli, $id]);

        sendJson(['success' => true, 'message' => 'Produk berhasil diperbarui!']);
    } else {
        if ($image === '') {
            $image = 'https://placehold.co/600x800/DCD7CE/232323?text=' . rawurlencode($name);
        }

        $stmt = $pdo->prepare(
            'INSERT INTO products (name, category, image, description, link_tiktok, link_shopee, link_blibli)
             VALUES (?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([$name, $category, $image, $description, $linkTiktok, $linkShopee, $linkBlibli]);

        sendJson([
            'success' => true,
            'id'      => (string)$pdo->lastInsertId(),
            'message' => 'Produk baru ditambahkan ke database!'
        ]);
    }
}

sendJson(['success' => false, 'message' => 'Metode tidak diizinkan.'], 405);
