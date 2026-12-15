<?php

declare(strict_types=1);

namespace App\Middleware;

use App\Services\JwtService;
use Firebase\JWT\ExpiredException;
use Throwable;

class AuthMiddleware
{
    private JwtService $jwtService;

    public function __construct(JwtService $jwtService)
    {
        $this->jwtService = $jwtService;
    }

    public function authenticate(): int
    {
        $header = $_SERVER['HTTP_AUTHORIZATION'] ?? '';

        if (!preg_match('/^Bearer\s+(\S+)$/i', $header, $matches)) {
            http_response_code(401);

            exit(json_encode([
                'success' => false,
                'message' => 'Authorization token is required.'
            ]));
        }

        try {
            $payload = $this->jwtService->validateToken($matches[1]);

            if (
                ($payload->type ?? null) !== 'access' ||
                !isset($payload->sub) ||
                !ctype_digit((string) $payload->sub) ||
                (int) $payload->sub <= 0
            ) {
                throw new \UnexpectedValueException(
                    'Invalid access token.'
                );
            }

            return (int) $payload->sub;

        } catch (Throwable $e) {
            http_response_code(401);

            exit(json_encode([
                'success' => false,
                'message' => 'Invalid or expired access token.'
            ]));
        }
    }
    public function requireAdmin(): int
    {
        $header = $_SERVER['HTTP_AUTHORIZATION'] ?? '';

        if (!preg_match('/^Bearer\s+(\S+)$/i', $header, $matches)) {
            http_response_code(401);

            exit(json_encode([
                'success' => false,
                'message' => 'Authorization token is required.'
            ]));
        }

        try {
            $payload = $this->jwtService->validateToken($matches[1]);

            if (
                ($payload->type ?? null) !== 'access' ||
                !isset($payload->sub) ||
                !ctype_digit((string) $payload->sub) ||
                (int) $payload->sub <= 0
            ) {
                throw new \UnexpectedValueException('Invalid access token.');
            }

            if (($payload->role ?? null) !== 'admin') {
                http_response_code(403);

                exit(json_encode([
                    'success' => false,
                    'message' => 'Admin access required.'
                ]));
            }

            return (int) $payload->sub;

        } catch (Throwable $e) {
            http_response_code(401);

            exit(json_encode([
                'success' => false,
                'message' => 'Invalid or expired access token.'
            ]));
        }
    }
}
