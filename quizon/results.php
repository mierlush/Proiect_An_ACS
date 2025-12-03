<?php require '../config.php';
if (!$_SESSION['user']) die(json_encode(['error'=>'login']));

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $id = 'r_'.substr(md5(uniqid()),0,10);
    $pdo->prepare("INSERT INTO results (id,test_code,student,score,total,end_time) VALUES(?,?,?,?,?,NOW())")
        ->execute([$id,$input['testCode'],$_SESSION['user']['nickname'],$input['score'],$input['total']]);
    send(['ok'=>true]);
}

if (isset($_GET['code'])) {
    $stmt = $pdo->prepare("SELECT * FROM results WHERE test_code=? ORDER BY end_time DESC");
    $stmt->execute([$_GET['code']]);
    send($stmt->fetchAll());
}
?>