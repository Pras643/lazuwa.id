<?php
require_once __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $loggedIn = !empty($_SESSION['admin_logged_in']) && $_SESSION['admin_logged_in'] === true;
    sendJson([
        'success'  => true,
        'loggedIn' => $loggedIn,
        'username' => $loggedIn ? ($_SESSION['admin_username'] ?? '') : null
    ]);
}

if ($method !== 'POST') {
    sendJson(['success' => false, 'message' => 'Metode tidak diizinkan.'], 405);
}

$input = getJsonBody();
$action = $input['action'] ?? '';

if ($action === 'logout') {
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000,
            $params['path'], $params['domain'],
            $params['secure'], $params['httponly']
        );
    }
    session_destroy();
    sendJson(['success' => true, 'loggedIn' => false, 'message' => 'Berhasil keluar.']);
}

if ($action === 'login') {
    $username = trim((string)($input['username'] ?? ''));
    $password = (string)($input['password'] ?? '');

    if ($username === '' || $password === '') {
        sendJson(['success' => false, 'message' => 'Username dan password wajib diisi.'], 400);
    }

    $pdo = getDbConnection();
    $stmt = $pdo->prepare('SELECT id, username, password_hash, role FROM users WHERE username = ? LIMIT 1');
    $stmt->execute([$username]);
    $user = $stmt->fetch();

    if (!$user) {
        sendJson(['success' => false, 'message' => 'Username atau password salah.'], 401);
    }

    $isValid = false;
    $storedHash = $user['password_hash'];

    if (password_verify($password, $storedHash)) {
        $isValid = true;
    } elseif (strlen($storedHash) === 64 && hash_equals(strtolower($storedHash), hash('sha256', $password))) {
        $isValid = true;
        // Upgrade otomatis dari SHA-256 awal ke bcrypt
        $newHash = password_hash($password, PASSWORD_BCRYPT);
        $upd = $pdo->prepare('UPDATE users SET password_hash = ? WHERE id = ?');
        $upd->execute([$newHash, $user['id']]);
    }

    if (!$isValid) {
        sendJson(['success' => false, 'message' => 'Username atau password salah.'], 401);
    }

    session_regenerate_id(true);
    $_SESSION['admin_logged_in'] = true;
    $_SESSION['admin_user_id'] = (int)$user['id'];
    $_SESSION['admin_username'] = $user['username'];

    sendJson([
        'success'  => true,
        'loggedIn' => true,
        'username' => $user['username'],
        'message'  => 'Berhasil masuk ke Dashboard Admin lazuwa.id'
    ]);
}

sendJson(['success' => false, 'message' => 'Aksi tidak dikenal.'], 400);
