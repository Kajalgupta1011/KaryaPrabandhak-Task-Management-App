<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Services\AuditLogService;

class AuditLogController extends BaseController
{
    private AuditLogService $auditLogService;

    public function __construct(AuditLogService $auditLogService)
    {
        $this->auditLogService = $auditLogService;
    }

    /**
     * Retrieve all audit logs for the admin dashboard.
     */
    public function getAllLogs(): never
    {
        $logs = $this->auditLogService->getAllLogs();

        $this->success(
            'Audit logs retrieved successfully.',
            ['logs' => $logs]
        );
    }
}