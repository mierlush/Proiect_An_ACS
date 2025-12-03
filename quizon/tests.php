<?php require '../config.php';
$user = $_SESSION['user'] ?? null;

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!$user) die(json_encode(['error'=>'login']));
    $input = json_decode(file_get_contents('php://input'), true);
    $code = strtoupper(substr(str_shuffle('ABCDEFGHJKLMNPQRSTUVWXYZ23456789'),0,6));
    $id = 't_'.substr(md5(uniqid()),0,10);
    $stmt = $pdo->prepare("INSERT INTO tests (id,code,title,duration_min,max_attempts,author,questions) VALUES(?,?,?,?,?,?,?)");
    $stmt->execute([$id,$code,$input['title'],$input['durationMin'],$input['maxAttempts'],$user['nickname'],json_encode($input['questions'])]);
    send(['code'=>$code]);
}

$tests = $pdo->query("SELECT * FROM tests ORDER BY created_at DESC")->fetchAll();
send($tests);
?>