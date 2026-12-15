<?php

declare(strict_types=1);

namespace App\Repositories;
use PDO;
class TaskRepository extends BaseRepository
{
    /**
     * Find a task by ID.
     */
    public function findById(int $id, int $userId): ?array
    {
        $sql = "SELECT *
                FROM tasks
                WHERE id = :id
                AND user_id = :user_id
                LIMIT 1";

        $statement = $this->database->prepare($sql);

        $statement->execute([
            'id' => $id,
            'user_id' => $userId
        ]);

        $task = $statement->fetch();

        return $task ?: null;
    }
    public function findByIdForAdmin(int $taskId): ?array
    {
        $sql = "SELECT *
            FROM tasks
            WHERE id = :id
            LIMIT 1";

        $statement = $this->database->prepare($sql);

        $statement->execute([
            ':id' => $taskId,
        ]);

        $task = $statement->fetch(PDO::FETCH_ASSOC);

        return $task ?: null;
    }

    /**
     * Get all tasks belonging to a user.
     */
    public function findAllByUserId(int $userId): array
    {
        $sql = "SELECT *
                FROM tasks
                WHERE user_id = :user_id
                ORDER BY created_at DESC";

        $statement = $this->database->prepare($sql);

        $statement->execute([
            'user_id' => $userId
        ]);

        return $statement->fetchAll();
    }
    public function create(array $taskData): int
    {
        $sql = "INSERT INTO tasks
                (title, description, status, priority, due_date, user_id)
                VALUES
                (:title, :description, :status, :priority, :due_date, :user_id)";

        $statement = $this->database->prepare($sql);

        $statement->execute([
            ':title' => $taskData['title'],
            ':description' => $taskData['description'],
            ':status' => $taskData['status'],
            ':priority' => $taskData['priority'],
            ':due_date' => $taskData['due_date'],
            ':user_id' => $taskData['user_id'],
        ]);

        return (int) $this->database->lastInsertId();
    }
    public function update(int $taskId, int $userId, array $taskData): bool
    {
        $sql = "UPDATE tasks
                SET title = :title,
                    description = :description,
                    status = :status,
                    priority = :priority,
                    due_date = :due_date
                WHERE id = :id AND user_id = :user_id";

        $statement = $this->database->prepare($sql);

        return $statement->execute([
            ':title' => $taskData['title'],
            ':description' => $taskData['description'],
            ':status' => $taskData['status'],
            ':priority' => $taskData['priority'],
            ':due_date' => $taskData['due_date'],
            ':id' => $taskId,
            ':user_id' => $userId,
        ]);
    }

    public function updateForAdmin(
        int $taskId,
        array $taskData
    ): bool {
        $sql = "UPDATE tasks
            SET title = :title,
                description = :description,
                status = :status,
                priority = :priority,
                due_date = :due_date
            WHERE id = :id";

        $statement = $this->database->prepare($sql);

        return $statement->execute([
            ':title' => $taskData['title'],
            ':description' => $taskData['description'],
            ':status' => $taskData['status'],
            ':priority' => $taskData['priority'],
            ':due_date' => $taskData['due_date'],
            ':id' => $taskId,
        ]);
    }
    
    public function delete(int $taskId, int $userId): bool
    {
        $sql = "DELETE FROM tasks
            WHERE id = :id AND user_id = :user_id";

        $statement = $this->database->prepare($sql);

        $statement->execute([
            ':id' => $taskId,
            ':user_id' => $userId,
        ]);

        return $statement->rowCount() > 0;
    }
    public function getPaginatedTasks(
        int $userId,
        int $limit,
        int $offset,
        ?string $status = null
    ): array {
        $sql = "SELECT *
            FROM tasks
            WHERE user_id = :user_id";

        if ($status !== null) {
            $sql .= " AND status = :status";
        }

        $sql .= " ORDER BY created_at DESC
              LIMIT :limit OFFSET :offset";

        $statement = $this->database->prepare($sql);

        $statement->bindValue(':user_id', $userId, PDO::PARAM_INT);

        if ($status !== null) {
            $statement->bindValue(':status', $status, PDO::PARAM_STR);
        }

        $statement->bindValue(':limit', $limit, PDO::PARAM_INT);
        $statement->bindValue(':offset', $offset, PDO::PARAM_INT);

        $statement->execute();

        return $statement->fetchAll();
    }

    public function countTasksByUserId(
        int $userId,
        ?string $status = null
    ): int {
        $sql = "SELECT COUNT(*)
            FROM tasks
            WHERE user_id = :user_id";

        if ($status !== null) {
            $sql .= " AND status = :status";
        }

        $statement = $this->database->prepare($sql);

        $statement->bindValue(':user_id', $userId, PDO::PARAM_INT);

        if ($status !== null) {
            $statement->bindValue(':status', $status, PDO::PARAM_STR);
        }

        $statement->execute();

        return (int) $statement->fetchColumn();
    }
    /**
     * Get all platform tasks with their owners' details.
     */
    public function findAllTasks(): array
    {
        $sql = "SELECT
                tasks.*,
                users.name AS owner_name,
                users.email AS owner_email
            FROM tasks
            INNER JOIN users ON tasks.user_id = users.id
            ORDER BY tasks.created_at DESC";

        $statement = $this->database->prepare($sql);
        $statement->execute();

        return $statement->fetchAll(PDO::FETCH_ASSOC);
    }
}
