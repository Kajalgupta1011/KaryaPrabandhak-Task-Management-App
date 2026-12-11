<?php
declare(strict_types=1);

use App\Http\JsonResponse;
use App\Http\Request;

// Load application configuration before using application classes
require_once __DIR__ . '/../config/bootstrap.php';

// CORS Configuration
$allowedOrigin = $_ENV['LOCAL_URL'] ?? 'http://localhost:5173';
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

if ($origin === $allowedOrigin) {
    header("Access-Control-Allow-Origin: $allowedOrigin");
    header('Access-Control-Allow-Credentials: true');
    header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization, Accept');
    header('Vary: Origin');
}

// Handle preflight requests
if (Request::method() === 'OPTIONS') {
    http_response_code(204);
    exit;
}



// Get request details
$requestMethod = Request::method();
$requestUri = Request::uri();

$requestUri = rtrim($requestUri, '/') ?: '/';

// API Routing
switch ($requestMethod . ' ' . $requestUri) {

    case 'GET /':

        JsonResponse::success(
            APP_NAME . ' API is running!',
            [
                'environment' => APP_ENV
            ]
        );

    case 'GET /api/health':

        JsonResponse::success(
            'API is healthy!',
            [
                'application' => APP_NAME,
                'environment' => APP_ENV,
                'timestamp' => date('Y-m-d H:i:s')
            ]
        );

    // Request validation test
    case 'POST /api/test-validation':

        $data = Request::json();

        $validatedData = Request::validate(
            $data,
            ['title', 'description']
        );

         JsonResponse::success(
            'Request validation successful!',
            [
                'received_data' => $validatedData
            ]
        );

    default:

        JsonResponse::error(
            'API route not found.',
            404
        );
}
