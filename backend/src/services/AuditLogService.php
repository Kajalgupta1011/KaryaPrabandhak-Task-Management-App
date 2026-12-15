<?php

declare(strict_types=1);

namespace App\Services;

use App\Repositories\AuditLogRepository;

class AuditLogService
{
    private AuditLogRepository $auditLogRepository;

    public function __construct(AuditLogRepository $auditLogRepository)
    {
        $this->auditLogRepository = $auditLogRepository;
    }

    /**
     * Retrieve audit logs for the admin dashboard.
     */
    public function getAllLogs(): array
    {
        return $this->auditLogRepository->findAll();
    }
    /**
     * Record an administrative activity.
     */
    public function logActivity(
        ?int $adminId,
        string $action,
        string $entityType,
        ?int $entityId = null,
        ?array $oldValues = null,
        ?array $newValues = null
    ): bool {
        return $this->auditLogRepository->create(
            $adminId,
            $action,
            $entityType,
            $entityId,
            $oldValues,
            $newValues
        );
    }
}