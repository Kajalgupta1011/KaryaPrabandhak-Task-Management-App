<?php

declare(strict_types=1);

namespace App\Services;

use App\Repositories\TaskRepository;

class TaskService extends BaseService
{
    private TaskRepository $taskRepository;

    public function __construct(TaskRepository $taskRepository)
    {
        $this->taskRepository = $taskRepository;
    }

    /**
     * Get a task by ID for a specific user.
     */
    public function getTaskById(int $id, int $userId): ?array
    {
        return $this->taskRepository->findById($id, $userId);
    }

    /**
     * Get all tasks belonging to a user.
     */
    public function getTasksByUserId(int $userId): array
    {
        return $this->taskRepository->findAllByUserId($userId);
    }

    public function createTask(array $taskData): int
    {
        return $this->taskRepository->create($taskData);
    }
    public function updateTask(
        int $taskId,
        int $userId,
        array $taskData
    ): bool {
        return $this->taskRepository->update(
            $taskId,
            $userId,
            $taskData
        );
    }

    public function updateTaskForAdmin(
        int $taskId,
        array $taskData
    ): bool {
        return $this->taskRepository->updateForAdmin(
            $taskId,
            $taskData
        );
    }
    public function getTaskForAdmin(int $taskId): ?array
    {
        return $this->taskRepository->findByIdForAdmin($taskId);
    }
    public function deleteTask(int $taskId, int $userId): bool
    {
        return $this->taskRepository->delete($taskId, $userId);
    }
    public function getPaginatedTasks(
        int $userId,
        int $page,
        int $limit,
        ?string $status = null
    ): array {
        // Calculate SQL offset
        $offset = ($page - 1) * $limit;

        // Fetch tasks
        $tasks = $this->taskRepository->getPaginatedTasks(
            $userId,
            $limit,
            $offset,
            $status
        );

        // Count total matching tasks
        $totalTasks = $this->taskRepository->countTasksByUserId(
            $userId,
            $status
        );

        return [
            'tasks' => $tasks,
            'pagination' => [
                'current_page' => $page,
                'per_page' => $limit,
                'total_tasks' => $totalTasks,
                'total_pages' => (int) ceil($totalTasks / $limit)
            ]
        ];
    }
    /**
     * Get all tasks across the platform for admin.
     */
    public function getAllTasksForAdmin(): array
    {
        return $this->taskRepository->findAllTasks();
    }
}
