<?php
/**
 * "Fale com a Myndra": recebe a mensagem de uma usuária logada e envia para o e-mail da Myndra.
 * Só aceita quem está com login válido no Supabase e limita a quantidade de mensagens por dia.
 */
declare(strict_types=1);

const SB_URL = 'https://nbjsurdtjymwquiinvei.supabase.co';
const SB_KEY = 'sb_publishable_zKV6vi9bcuFuDfZJ7EsFfg_B7ljCh1i'; // chave pública
const DESTINO = 'myndralife@gmail.com';
const REMETENTE = 'noreply@myndra.life';
const POR_DIA = 3;
const ASSUNTOS = [
    'imagem' => 'Uma imagem do Life Bloom',
    'acesso' => 'O meu acesso',
    'outro'  => 'Outro assunto',
];

function sair(int $codigo, array $dados): void {
    http_response_code($codigo);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($dados);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') sair(405, ['erro' => 'metodo']);

$token = $_SERVER['HTTP_X_MYNDRA_TOKEN'] ?? '';
if (!preg_match('/^[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+$/', $token)) sair(401, ['erro' => 'login']);

$c = curl_init(SB_URL . '/auth/v1/user');
curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 15,
    CURLOPT_HTTPHEADER => ['apikey: ' . SB_KEY, 'Authorization: Bearer ' . $token]]);
$r = curl_exec($c);
$s = (int) curl_getinfo($c, CURLINFO_HTTP_CODE);
curl_close($c);
$u = $r === false ? null : json_decode((string) $r, true);
if ($s !== 200 || empty($u['id'])) sair(401, ['erro' => 'login']);

$dados = json_decode((string) file_get_contents('php://input'), true);
$chave = (string) ($dados['assunto'] ?? '');
$texto = trim((string) ($dados['mensagem'] ?? ''));
if (!isset(ASSUNTOS[$chave])) sair(400, ['erro' => 'assunto']);
$tam = function_exists('mb_strlen') ? mb_strlen($texto) : strlen($texto);
if ($tam < 5 || $tam > 1500) sair(400, ['erro' => 'mensagem']);

// no máximo POR_DIA mensagens por usuária a cada dia
$arq = sys_get_temp_dir() . '/myndra_suporte_' . md5((string) $u['id']) . '_' . date('Ymd');
$enviadas = is_file($arq) ? (int) file_get_contents($arq) : 0;
if ($enviadas >= POR_DIA) sair(429, ['erro' => 'limite']);

$email = isset($u['email']) && filter_var($u['email'], FILTER_VALIDATE_EMAIL) ? $u['email'] : '';
$assunto = '=?UTF-8?B?' . base64_encode('[Myndra app] ' . ASSUNTOS[$chave]) . '?=';
$corpo = "Assunto: " . ASSUNTOS[$chave] . "\r\nDe: " . ($email ?: 'sem e-mail') . "\r\n\r\n" . str_replace(["\r\n", "\r"], "\n", $texto) . "\r\n";
$cab = ['From: Myndra <' . REMETENTE . '>', 'MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8'];
if ($email) $cab[] = 'Reply-To: ' . $email;

if (!@mail(DESTINO, $assunto, $corpo, implode("\r\n", $cab))) sair(500, ['erro' => 'envio']);
@file_put_contents($arq, (string) ($enviadas + 1));
sair(200, ['ok' => true]);
