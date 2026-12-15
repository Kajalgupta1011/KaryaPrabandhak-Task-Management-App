<?php

declare(strict_types=1);

namespace App\Services;

use App\Repositories\UserRepository;

class UserService extends BaseService
{
    private UserRepository $userRepository;

    public function __construct(UserRepository $userRepository)
    {
        $this->userRepository = $userRepository;
    }

    public function getUserByEmail(string $email): ?array
    {
        return $this->userRepository->findByEmail($email);
    }

    public function getUserById(int $id): ?array
    {
        return $this->userRepository->findById($id);
    }

    public function emailExists(string $email): bool
    {
        return $this->userRepository->emailExists($email);
    }
    public function getAllUsers(): array
    {
        return $this->userRepository->findAll();
    }
}
