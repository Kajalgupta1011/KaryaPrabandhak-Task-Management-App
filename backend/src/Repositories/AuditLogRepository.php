<?php

declare(strict_types=1);
namespace App\Repositories;
use PDO;

class AuditLogRepository extends BaseRepository
{
    /**
     * Retrieve audit logs with the associated admin details.
     */
    public function findAll(): array
    {
        $sql = "SELECT
                    audit_logs.id,
                    audit_logs.admin_id,
                    audit_logs.action,
                    audit_logs.entity_type,
                    audit_logs.entity_id,
                    audit_logs.old_values,
                    audit_logs.new_values,
                    audit_logs.created_at,
                    users.name AS actor_name,
                    users.email AS actor_email
                FROM audit_logs
                LEFT JOIN users ON audit_logs.admin_id = users.id
                ORDER BY audit_logs.created_at DESC
                LIMIT 100";

        $statement = $this->database->prepare($sql);
        $statement->execute();

        return $statement->fetchAll(PDO::FETCH_ASSOC);
    }
    /**
     * Record an administrative activity.
     */
    public function create(
        ?int $adminId,
        string $action,
        string $entityType,
        ?int $entityId = null,
        ?array $oldValues = null,
        ?array $newValues = null
    ): bool {
        $sql = "INSERT INTO audit_logs
            (admin_id, action, entity_type, entity_id, old_values, new_values)
            VALUES
            (:admin_id, :action, :entity_type, :entity_id, :old_values, :new_values)";

        $statement = $this->database->prepare($sql);

        return $statement->execute([
            'admin_id' => $adminId,
            'action' => $action,
            'entity_type' => $entityType,
            'entity_id' => $entityId,
            'old_values' => $oldValues !== null
                ? json_encode($oldValues, JSON_THROW_ON_ERROR)
                : null,
            'new_values' => $newValues !== null
                ? json_encode($newValues, JSON_THROW_ON_ERROR)
                : null,
        ]);
    }
}
