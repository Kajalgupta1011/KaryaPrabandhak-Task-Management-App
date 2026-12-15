<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Http\Request;
use App\Services\RefreshTokenService;
use RuntimeException;
use App\Services\AuditLogService;

class RefreshController extends BaseController
{
    private RefreshTokenService $refreshTokenService;
    private AuditLogService $auditLogService;
    public function __construct(
        RefreshTokenService $refreshTokenService,
        AuditLogService $auditLogService
    ) {
        $this->refreshTokenService = $refreshTokenService;
        $this->auditLogService = $auditLogService;
    }

    public function refresh(): never
    {
        $data = Request::json();

        $validatedData = Request::validate(
            $data,
            ['refresh_token']
        );

        if (
            !is_string($validatedData['refresh_token']) ||
            trim($validatedData['refresh_token']) === ''
        ) {
            $this->error('Valid refresh token is required.', 422);
        }

        try {
            $result = $this->refreshTokenService->refresh(
                $validatedData['refresh_token']
            );

            $this->success(
                'Token refreshed successfully.',
                $result
            );
        } catch (RuntimeException $e) {
            $this->error(
                'Invalid or expired refresh token.',
                401
            );
        }
    }

    public function logout(): never
    {
        $data = Request::json();

        $validatedData = Request::validate(
            $data,
            ['refresh_token']
        );

        if (
            !is_string($validatedData['refresh_token']) ||
            trim($validatedData['refresh_token']) === ''
        ) {
            $this->error('Valid refresh token is required.', 422);
        }

        $userId = $this->refreshTokenService->logout(
            $validatedData['refresh_token']
        );

        if ($userId === false) {
            $this->error('Invalid or expired refresh token.', 401);
        }

        $this->auditLogService->logActivity(
            $userId,
            'USER_LOGOUT',
            'USER',
            $userId
        );

        $this->success('Logout successful.');
    }

}
