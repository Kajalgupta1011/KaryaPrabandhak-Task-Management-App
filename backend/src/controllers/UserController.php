<?php

declare(strict_types=1);

namespace App\Controllers;
use App\Services\UserService;

class UserController extends BaseController
{
    private UserService $userService;

    public function __construct(UserService $userService)
    {
        $this->userService = $userService;
    }

    public function getUser(int $id): never
    {
        $user = $this->userService->getUserById($id);

        if ($user === null) {
            $this->error('User not found.', 404);
        }

        // Never expose the password hash.
        unset($user['password']);

        $this->success(
            'User retrieved successfully.',
            ['user' => $user]
        );
    }
    public function getAllUsers(): never
    {
        $users = $this->userService->getAllUsers();

        $this->success(
            'Users retrieved successfully.',
            ['users' => $users]
        );
    }
}
