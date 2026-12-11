<?php
header('Content-Type: application/json; charset=utf-8');

function respond($statusCode, $body)
{
    http_response_code($statusCode);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

function textLength($value)
{
    return function_exists('mb_strlen') ? mb_strlen($value, 'UTF-8') : strlen($value);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    respond(405, ['success' => false, 'message' => 'Método no permitido.']);
}

$contentType = isset($_SERVER['CONTENT_TYPE']) ? $_SERVER['CONTENT_TYPE'] : '';
if (stripos($contentType, 'application/json') !== false) {
    $payload = json_decode(file_get_contents('php://input'), true);
    if (json_last_error() !== JSON_ERROR_NONE || !is_array($payload)) {
        respond(400, ['success' => false, 'message' => 'El cuerpo de la solicitud no es válido.']);
    }
} else {
    $payload = $_POST;
}

$fields = [];
foreach (['nombre_completo', 'correo', 'telefono', 'asunto', 'mensaje'] as $field) {
    if (!isset($payload[$field]) || !is_string($payload[$field])) {
        respond(422, ['success' => false, 'message' => 'Completa todos los campos correctamente.']);
    }
    $fields[$field] = trim($payload[$field]);
}

$phoneDigits = preg_replace('/\D/', '', $fields['telefono']);
$validPhone = preg_match('/^[0-9+(). -]{7,32}$/', $fields['telefono'])
    && strlen($phoneDigits) >= 7
    && strlen($phoneDigits) <= 20;

if (
    textLength($fields['nombre_completo']) < 3
    || textLength($fields['nombre_completo']) > 150
    || strlen($fields['correo']) > 254
    || !filter_var($fields['correo'], FILTER_VALIDATE_EMAIL)
    || !$validPhone
    || textLength($fields['asunto']) < 1
    || textLength($fields['asunto']) > 120
    || textLength($fields['mensaje']) < 10
    || textLength($fields['mensaje']) > 10000
) {
    respond(422, ['success' => false, 'message' => 'Revisa los datos ingresados e inténtalo de nuevo.']);
}

$dbHost = '127.0.0.1';
$dbName = 'volframe_contacto';
$dbUser = 'root';
$dbPassword = '';

try {
    $pdo = new PDO(
        'mysql:host=' . $dbHost . ';dbname=' . $dbName . ';charset=utf8mb4',
        $dbUser,
        $dbPassword,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_EMULATE_PREPARES => false
        ]
    );

    $statement = $pdo->prepare(
        'INSERT INTO contactos (nombre_completo, correo, telefono, asunto, mensaje)
         VALUES (:nombre_completo, :correo, :telefono, :asunto, :mensaje)'
    );
    $statement->execute($fields);
} catch (PDOException $error) {
    error_log('Error al guardar un contacto: ' . $error->getMessage());
    respond(500, ['success' => false, 'message' => 'No fue posible guardar el mensaje. Inténtalo más tarde.']);
}

respond(201, [
    'success' => true,
    'message' => 'Tu mensaje quedó guardado. Para enviarlo por Instagram, abre el chat y pega tu mensaje manualmente.'
]);
