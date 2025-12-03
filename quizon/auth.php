<?php require 'config.php'; // SCHIMBAT: Nu mai avem nevoie de '../'
$input = json_decode(file_get_contents('php://input'), true);

if ($input['action'] === 'register') {
    $first = $input['first'];
    $nick = strtolower(trim($input['nick']));
    $pass = $input['pass'];
    $role = $input['role'] === 'teacher' ? 'teacher' : 'student';

    if (strlen($nick) < 3 || strlen($pass) < 4 || $nick === 'admin') {
        send(['success' => false, 'msg' => 'Date invalide']);
    }

    $check = $pdo->prepare("SELECT id FROM users WHERE nickname = ?");
    $check->execute([$nick]);
    if ($check->fetch()) send(['success' => false, 'msg' => 'Nickname deja folosit']);

    $hash = password_hash($pass, PASSWORD_DEFAULT);
    $id = 'u_'.substr(md5(uniqid()),0,10);

    $pdo->prepare("INSERT INTO users (id, first, nickname, password, role) VALUES (?, ?, ?, ?, ?)")->execute([$id, $first, $nick, $hash, $role]);
    send(['success' => true]);
}

if ($input['action'] === 'login') {
    $nick = strtolower(trim($input['nick']));
    $pass = $input['pass'];

    $stmt = $pdo->prepare("SELECT * FROM users WHERE nickname = ?");
    $stmt->execute([$nick]);
    $user = $stmt->fetch();

    if ($user && password_verify($pass, $user['password'])) {
        $_SESSION['user'] = [
            'id' => $user['id'],
            'nickname' => $user['nickname'],
            'role' => $user['role'],
            'first' => $user['first']
        ];
        send(['success' => true, 'role' => $user['role']]);
    }
    send(['success' => false]);
}

if ($input['action'] === 'session') {
    if (!empty($_SESSION['user'])) {
        send(['user' => $_SESSION['user']]);
    }
    send(['user' => null]);
}

if ($input['action'] === 'logout') {
    session_destroy();
    send(['ok' => true]);
}
?>