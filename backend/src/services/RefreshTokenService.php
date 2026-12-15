<?php
declare(strict_types=1);

namespace App\Services;

use App\Repositories;
use App\Repositories\RefreshTokenRepository;
use RuntimeException;

class RefreshTokenService
{
    private RefreshTokenRepository $refreshTokenRepository;
    private JwtService $jwtService;
    private int $refreshTokenExpiry;

    public function __construct(
        RefreshTokenRepository $refreshTokenRepository,
        JwtService $jwtService
    ) {
        $this->refreshTokenRepository = $refreshTokenRepository;
        $this->jwtService = $jwtService;

        $this->refreshTokenExpiry = (int) (
            $_ENV['JWT_REFRESH_TOKEN_EXPIRY'] ?? 2592000
        );
    }

    public function createToken(int $userId): array
    {
        $refreshToken = bin2hex(random_bytes(64));

        $tokenHash = hash('sha256', $refreshToken);

        $familyId = bin2hex(random_bytes(16));

        $expiresAt = date(
            'Y-m-d H:i:s',
            time() + $this->refreshTokenExpiry
        );

        $this->refreshTokenRepository->create(
            $userId,
            $tokenHash,
            $familyId,
            $expiresAt
        );

        return [
            'refresh_token' => $refreshToken,
            'expires_at' => $expiresAt
        ];
    }

    public function refresh(string $refreshToken): array
    {
        if ($refreshToken === '') {
            throw new RuntimeException('Invalid refresh token.');
        }

        // Generate the replacement refresh token.
        $newRefreshToken = bin2hex(random_bytes(64));

        $newTokenHash = hash('sha256', $newRefreshToken);

        $newExpiresAt = date(
            'Y-m-d H:i:s',
            time() + $this->refreshTokenExpiry
        );

        // Atomically rotate the old refresh token.
        $result = $this->refreshTokenRepository->rotateToken(
            hash('sha256', $refreshToken),
            $newTokenHash,
            $newExpiresAt
        );

        if ($result['status'] !== 'rotated') {
            throw new RuntimeException(
                'Invalid or expired refresh token.'
            );
        }

        // Generate a new access token.
        $accessToken = $this->jwtService->generateAccessToken(
            $result['user_id'],
            $result['role']
        );

        return [
            'access_token' => $accessToken,
            'token_type' => 'Bearer',
            'refresh_token' => $newRefreshToken,
            'refresh_expires_at' => $newExpiresAt
        ];
    }

    public function logout(string $refreshToken): int|false
    {
        if (trim($refreshToken) === '') {
            return false;
        }

        $tokenHash = hash('sha256', $refreshToken);

        $storedToken = $this->refreshTokenRepository->findByHash($tokenHash);

        if (
            $storedToken === null ||
            $storedToken['revoked_at'] !== null ||
            strtotime($storedToken['expires_at']) <= time()
        ) {
            return false;
        }

        $userId = (int) $storedToken['user_id'];

        $revoked = $this->refreshTokenRepository->revoke(
            (int) $storedToken['id']
        );

        if (!$revoked) {
            return false;
        }

        return $userId;
    }
}
