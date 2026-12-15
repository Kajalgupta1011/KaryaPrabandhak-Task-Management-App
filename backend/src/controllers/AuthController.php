<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Http\Request;
use App\Services\AuthService;
use App\Services\RegistrationService;
use RuntimeException;
use App\Services\AuditLogService;
class AuthController extends BaseController
{
    private AuthService $authService;
    private RegistrationService $registrationService;
    private AuditLogService $auditLogService;

    public function __construct(
        AuthService $authService,
        RegistrationService $registrationService,
        AuditLogService $auditLogService
    ) {
        $this->authService = $authService;
        $this->registrationService = $registrationService;
        $this->auditLogService = $auditLogService;
    }

    public function login(): never
    {
        $data = Request::json();

        $validatedData = Request::validate(
            $data,
            ['email', 'password']
        );

        if (
            !is_string($validatedData['email']) ||
            !filter_var($validatedData['email'], FILTER_VALIDATE_EMAIL) ||
            !is_string($validatedData['password']) ||
            $validatedData['password'] === ''
        ) {
            $this->error('Valid email and password are required.', 422);
        }

        try {
            $result = $this->authService->login(
                $validatedData['email'],
                $validatedData['password']
            );
            $this->auditLogService->logActivity(
                (int) $result['user']['id'],
                'USER_LOGIN',
                'USER',
                (int) $result['user']['id'],
                null,
                ['email' => $result['user']['email']]
            );

            $this->success('Login successful.', $result);

        } catch (RuntimeException $e) {
            $this->error('Invalid email or password.', 401);
        }
    }

    public function register(): never
    {
        $data = Request::json();

        $validatedData = Request::validate(
            $data,
            ['name', 'email', 'password']
        );

        if (
            !is_string($validatedData['name']) ||
            trim($validatedData['name']) === '' ||
            strlen(trim($validatedData['name'])) > 100
        ) {
            $this->error('Invalid name.', 422);
        }

        if (
            !is_string($validatedData['email']) ||
            !filter_var(trim($validatedData['email']), FILTER_VALIDATE_EMAIL) ||
            strlen(trim($validatedData['email'])) > 150
        ) {
            $this->error('Invalid email address.', 422);
        }

        if (
            !is_string($validatedData['password']) ||
            strlen($validatedData['password']) < 8
        ) {
            $this->error('Password must contain at least 8 characters.', 422);
        }

        try {
            $userId = $this->registrationService->register(
                trim($validatedData['name']),
                trim($validatedData['email']),
                $validatedData['password']
            );
            $this->auditLogService->logActivity(
                $userId,
                'USER_REGISTERED',
                'USER',
                $userId,
                null,
                [
                    'name' => trim($validatedData['name']),
                    'email' => trim($validatedData['email'])
                ]
            );
            $this->success(
                'Registration successful.',
                ['user_id' => $userId],
                201
            );

        } catch (RuntimeException $e) {
            $this->error($e->getMessage(), 409);
        }
    }
}
