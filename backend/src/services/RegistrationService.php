<?php

declare(strict_types=1);

namespace App\Services;

use App\Repositories\UserRepository;
use App\Repositories\RoleRepository;
use RuntimeException;

class RegistrationService extends BaseService
{
    private UserRepository $userRepository;
    private RoleRepository $roleRepository;

    public function __construct(
        UserRepository $userRepository,
        RoleRepository $roleRepository
    ) {
        $this->userRepository = $userRepository;
        $this->roleRepository = $roleRepository;
    }

    public function register(
        string $name,
        string $email,
        string $password
    ): int {
        if ($this->userRepository->emailExists($email)) {
            throw new RuntimeException(
                'An account with this email already exists.'
            );
        }

        $roleId = $this->roleRepository->findIdByName('user');

        if ($roleId === null) {
            throw new RuntimeException(
                'Default user role is not configured.'
            );
        }

        $hashedPassword = password_hash(
            $password,
            PASSWORD_DEFAULT
        );

        if ($hashedPassword === false) {
            throw new RuntimeException(
                'Unable to secure the password.'
            );
        }

        return $this->userRepository->create([
            'name' => $name,
            'email' => $email,
            'password' => $hashedPassword,
            'role_id' => $roleId
        ]);
    }

    public function logout(string $refreshToken): bool
    {
        if (trim($refreshToken) === '') {
            return false;
        }

        // Hash the refresh token before database lookup.
        $tokenHash = hash('sha256', $refreshToken);

        // Find the stored token.
        $storedToken = $this->refreshTokenRepository->findByHash(
            $tokenHash
        );

        // Reject missing, already revoked or expired tokens.
        if (
            $storedToken === null ||
            $storedToken['revoked_at'] !== null ||
            strtotime($storedToken['expires_at']) <= time()
        ) {
            return false;
        }

        // Revoke the current refresh token.
        return $this->refreshTokenRepository->revoke(
            (int) $storedToken['id']
        );
    }

}
