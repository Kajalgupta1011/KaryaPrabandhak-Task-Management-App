<?php

declare(strict_types=1);

namespace App\Services;

use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use RuntimeException;

class JwtService
{
    private string $secret;

    private int $accessTokenExpiry;

    private int $refreshTokenExpiry;

    public function __construct()
    {
        $this->secret = $_ENV['JWT_SECRET'] ?? '';

        if (strlen($this->secret) < 32) {
            throw new RuntimeException(
                'JWT_SECRET must contain at least 32 characters.'
            );
        }

        $this->accessTokenExpiry = (int) (
            $_ENV['JWT_ACCESS_TOKEN_EXPIRY'] ?? 1800
        );

        $this->refreshTokenExpiry = (int) (
            $_ENV['JWT_REFRESH_TOKEN_EXPIRY'] ?? 604800
        );
    }

    public function generateAccessToken(
        int $userId,
        string $role = 'user'
    ): string {
        return $this->generateToken(
            $userId,
            $this->accessTokenExpiry,
            'access',
            $role
        );
    }

    public function generateRefreshToken(int $userId): string
    {
        return $this->generateToken(
            $userId,
            $this->refreshTokenExpiry,
            'refresh'
        );
    }

    private function generateToken(
        int $userId,
        int $expiry,
        string $type,
        string $role = 'user'
    ): string {
        $issuedAt = time();

        $payload = [
            'sub' => (string) $userId,
            'iat' => $issuedAt,
            'exp' => $issuedAt + $expiry,
            'type' => $type
        ];

        if ($type === 'access') {
            $payload['role'] = $role;
        }

        return JWT::encode(
            $payload,
            $this->secret,
            'HS256'
        );
    }

    public function validateToken(string $token): object
    {
        return JWT::decode(
            $token,
            new Key($this->secret, 'HS256')
        );
    }
}
