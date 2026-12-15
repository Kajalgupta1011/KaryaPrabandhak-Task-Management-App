<?php

declare(strict_types=1);

namespace App\Services;

use App\Repositories\UserRepository;
use RuntimeException;

class AuthService extends BaseService
{
    private UserRepository $userRepository;
    private JwtService $jwtService;
    private RefreshTokenService $refreshTokenService;

    public function __construct(
        UserRepository $userRepository,
        JwtService $jwtService,
        RefreshTokenService $refreshTokenService
    ) {
        $this->userRepository = $userRepository;
        $this->jwtService = $jwtService;
        $this->refreshTokenService = $refreshTokenService;
    }


    public function login(string $email, string $password): array
    {
        $user = $this->userRepository->findByEmail($email);
        $role = (int) $user['role_id'] === 1 ? 'admin' : 'user';

        if (
            $user === null || !password_verify($password, $user['password'])
        ) {
            throw new RuntimeException(
                'Invalid email or password.'
            );
        }
        

        $accessToken = $this->jwtService->generateAccessToken(
            (int) $user['id'],
            $role
        );

        $refreshTokenData = $this->refreshTokenService->createToken(
            (int) $user['id']
        );

        unset($user['password']);
        $user['role'] = (int) $user['role_id'] === 1 ? 'admin' : 'user';

        return [
            'user' => $user,
            'access_token' => $accessToken,
            'token_type' => 'Bearer',
            'refresh_token' => $refreshTokenData['refresh_token'],
            'refresh_expires_at' => $refreshTokenData['expires_at']
        ];
    }

}
