<?php
/**
 * Imagens do "Life Bloom". As fotos ficam fora da pasta pública; quem decide o que
 * cada usuária pode ver, enviar e apagar são as regras do Supabase, usando o login dela.
 */
declare(strict_types=1);

const SB_URL = 'https://nbjsurdtjymwquiinvei.supabase.co';
const SB_KEY = 'sb_publishable_zKV6vi9bcuFuDfZJ7EsFfg_B7ljCh1i'; // chave pública
const TAMANHO_MAXIMO = 3145728; // 3 MB

function sair(int $codigo, array $dados): void {
    http_response_code($codigo);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($dados);
    exit;
}

function supabase(string $metodo, string $caminho, string $token, ?array $corpo = null, array $extra = []): array {
    $c = curl_init(SB_URL . $caminho);
    $cab = array_merge(['apikey: ' . SB_KEY, 'Authorization: Bearer ' . $token, 'Content-Type: application/json'], $extra);
    curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_CUSTOMREQUEST => $metodo, CURLOPT_HTTPHEADER => $cab, CURLOPT_TIMEOUT => 15]);
    if ($corpo !== null) curl_setopt($c, CURLOPT_POSTFIELDS, json_encode($corpo));
    $r = curl_exec($c);
    $s = (int) curl_getinfo($c, CURLINFO_HTTP_CODE);
    curl_close($c);
    return [$s, $r === false ? null : json_decode((string) $r, true)];
}

/** Pasta das fotos: fora do site; se a hospedagem não deixar, dentro dele com acesso bloqueado. */
function pasta(): string {
    $fora = dirname(__DIR__, 2) . '/myndra_fotos';
    if ((is_dir($fora) || @mkdir($fora, 0700)) && is_writable($fora)) return $fora;
    $dentro = dirname(__DIR__) . '/_fotos';
    if (!is_dir($dentro) && !@mkdir($dentro, 0700)) sair(500, ['erro' => 'pasta']);
    if (!is_file($dentro . '/.htaccess')) file_put_contents($dentro . '/.htaccess', "Require all denied\n");
    return $dentro;
}

$token = $_SERVER['HTTP_X_MYNDRA_TOKEN'] ?? '';
if (!preg_match('/^[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+$/', $token)) sair(401, ['erro' => 'login']);
[$s, $usuaria] = supabase('GET', '/auth/v1/user', $token);
if ($s !== 200 || empty($usuaria['id'])) sair(401, ['erro' => 'login']);

$acao = $_GET['a'] ?? '';
$metodo = $_SERVER['REQUEST_METHOD'];
$id = (int) ($_GET['id'] ?? 0);

if ($acao === 'ver' && $metodo === 'GET' && $id > 0) {
    [$s, $nome] = supabase('POST', '/rest/v1/rpc/foto_arquivo', $token, ['p_id' => $id]);
    if ($s !== 200 || !is_string($nome) || !preg_match('/^[a-f0-9]{32}\.jpg$/', $nome)) sair(404, ['erro' => 'nao_encontrada']);
    $arquivo = pasta() . '/' . $nome;
    if (!is_file($arquivo)) sair(404, ['erro' => 'nao_encontrada']);
    header('Content-Type: image/jpeg');
    header('Content-Length: ' . filesize($arquivo));
    header('Cache-Control: private, no-store');
    header('X-Content-Type-Options: nosniff');
    readfile($arquivo);
    exit;
}

if ($acao === 'enviar' && $metodo === 'POST') {
    $f = $_FILES['foto'] ?? null;
    if (!$f || $f['error'] !== UPLOAD_ERR_OK || $f['size'] > TAMANHO_MAXIMO || !is_uploaded_file($f['tmp_name'])) sair(400, ['erro' => 'arquivo']);
    $info = @getimagesize($f['tmp_name']);
    if (!$info || $info[2] !== IMAGETYPE_JPEG || $info[0] > 2000 || $info[1] > 2000) sair(400, ['erro' => 'arquivo']);
    $semana = (int) ($_POST['semana'] ?? 0);
    $assinatura = trim((string) ($_POST['assinatura'] ?? ''));
    $assinatura = $assinatura === '' ? null : (preg_match('/^.{1,20}/u', $assinatura, $m) ? $m[0] : null);

    $nome = bin2hex(random_bytes(16)) . '.jpg';
    $destino = pasta() . '/' . $nome;
    // redesenhar tira qualquer dado escondido no arquivo (local, data, aparelho)
    $img = function_exists('imagecreatefromjpeg') ? @imagecreatefromjpeg($f['tmp_name']) : false;
    $ok = $img ? imagejpeg($img, $destino, 82) : move_uploaded_file($f['tmp_name'], $destino);
    if (!$ok) sair(500, ['erro' => 'guardar']);

    [$s, $r] = supabase('POST', '/rest/v1/momentos', $token, [
        'perfil_id' => $usuaria['id'], 'semana_numero' => $semana, 'tipo' => 'foto',
        'visibilidade' => 'discreta', 'assinatura' => $assinatura, 'arquivo' => $nome,
    ], ['Prefer: return=minimal']);
    if ($s !== 201) {
        @unlink($destino);
        $limite = is_array($r) && strpos((string) ($r['message'] ?? ''), 'Limite') === 0;
        sair($limite ? 409 : 400, ['erro' => $limite ? 'limite' : 'recusado']);
    }
    sair(201, ['ok' => true]);
}

if ($acao === 'apagar' && $metodo === 'POST' && $id > 0) {
    // a regra do banco só deixa apagar o que é da própria usuária
    [$s, $linhas] = supabase('DELETE', '/rest/v1/momentos?id=eq.' . $id . '&select=arquivo', $token, null, ['Prefer: return=representation']);
    if ($s !== 200 || empty($linhas[0]['arquivo'])) sair(404, ['erro' => 'nao_encontrada']);
    if (preg_match('/^[a-f0-9]{32}\.jpg$/', $linhas[0]['arquivo'])) @unlink(pasta() . '/' . $linhas[0]['arquivo']);
    sair(200, ['ok' => true]);
}

sair(400, ['erro' => 'pedido']);
