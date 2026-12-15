<?php

declare(strict_types=1);

namespace App\Controllers;
use App\Http\Request;
use App\Services\TaskService;
use App\Services\AuditLogService;
class TaskController extends BaseController
{
    private TaskService $taskService;
    private AuditLogService $auditLogService;

    public function __construct(
        TaskService $taskService,
        AuditLogService $auditLogService
    ) {
        $this->taskService = $taskService;
        $this->auditLogService = $auditLogService;
    }

    /**
     * Get a specific task.
     */
    public function getTask(int $id, int $userId): never
    {
        $task = $this->taskService->getTaskById($id, $userId);

        if ($task === null) {
            $this->error('Task not found.', 404);
        }

        $this->success(
            'Task retrieved successfully.',
            ['task' => $task]
        );
    }

    /**
     * Get all tasks for a user.
     */
    public function getTasks(int $userId): never
    {
        // Get pagination parameters
        $page = isset($_GET['page']) ? (int) $_GET['page'] : 1;
        $limit = isset($_GET['limit']) ? (int) $_GET['limit'] : 10;

        // Validate pagination
        if ($page < 1) {
            $this->error('Page must be greater than 0.', 422);
        }

        if ($limit < 1 || $limit > 100) {
            $this->error('Limit must be between 1 and 100.', 422);
        }

        // Get optional status filter
        $status = $_GET['status'] ?? null;

        $allowedStatuses = ['todo', 'in_progress', 'completed'];

        if ($status !== null && !in_array($status, $allowedStatuses, true)) {
            $this->error('Invalid task status filter.', 422);
        }

        // Fetch paginated tasks
        $result = $this->taskService->getPaginatedTasks(
            $userId,
            $page,
            $limit,
            $status
        );

        $this->success('Tasks retrieved successfully.', $result);
    }
    public function createTask(int $userId): never
    {
        $data = Request::json();

        // Validate task data
        $taskData = $this->validateTaskData($data);

        // Assign task to authenticated user
        $taskData['user_id'] = $userId;

        // Save task
        $taskId = $this->taskService->createTask($taskData);
        $this->auditLogService->logActivity(
            $userId,
            'CREATE_TASK',
            'TASK',
            $taskId,
            null,
            [
                'title' => $taskData['title'],
                'status' => $taskData['status'],
                'priority' => $taskData['priority'],
            ]
        );

        $this->success('Task created successfully.', [
            'task_id' => $taskId
        ], 201);
    }
    
    public function updateTask(int $taskId, int $userId): never
    {
        // Check task ownership
        $existingTask = $this->taskService->getTaskById(
            $taskId,
            $userId
        );

        if ($existingTask === null) {
            $this->error('Task not found.', 404);
        }

        $data = Request::json();

        // Validate task data
        $taskData = $this->validateTaskData($data);

        $this->auditLogService->logActivity(
            $userId,
            'UPDATE_TASK',
            'TASK',
            $taskId,
            [
                'title' => $existingTask['title'],
                'status' => $existingTask['status'],
                'priority' => $existingTask['priority'],
            ],
            [
                'title' => $taskData['title'],
                'status' => $taskData['status'],
                'priority' => $taskData['priority'],
            ]
        );

        // Update task
        $this->taskService->updateTask(
            $taskId,
            $userId,
            $taskData
        );

        $this->success('Task updated successfully.');
    }

    public function updateTaskForAdmin(
        int $taskId,
        int $adminId
    ): never {
        $existingTask = $this->taskService->getTaskForAdmin($taskId);

        if ($existingTask === null) {
            $this->error('Task not found.', 404);
        }

        $data = Request::json();
        $taskData = $this->validateTaskData($data);

        $updated = $this->taskService->updateTaskForAdmin(
            $taskId,
            $taskData
        );

        if (!$updated) {
            $this->error('Unable to update task.', 500);
        }

        $this->auditLogService->logActivity(
            $adminId,
            'ADMIN_UPDATE_TASK',
            'TASK',
            $taskId,
            [
                'title' => $existingTask['title'],
                'status' => $existingTask['status'],
                'priority' => $existingTask['priority'],
            ],
            [
                'title' => $taskData['title'],
                'status' => $taskData['status'],
                'priority' => $taskData['priority'],
            ]
        );

        $this->success('Task updated successfully by admin.');
    }
    public function deleteTask(int $taskId, int $userId): never
    {
        // Check whether task belongs to logged-in user
        $existingTask = $this->taskService->getTaskById($taskId, $userId);

        if ($existingTask === null) {
            $this->error('Task not found.', 404);
        }

        $deleted = $this->taskService->deleteTask($taskId, $userId);

        if (!$deleted) {
            $this->error('Unable to delete task.', 500);
        }
        $this->auditLogService->logActivity(
            $userId,
            'DELETE_TASK',
            'TASK',
            $taskId,
            [
                'title' => $existingTask['title'],
                'status' => $existingTask['status'],
                'priority' => $existingTask['priority'],
            ]
        );
        $this->success('Task deleted successfully.');
    }
    private function validateTaskData(array $data): array
    {
        $title = trim($data['title'] ?? '');

        if ($title === '') {
            $this->error('Task title is required.', 422);
        }

        if (strlen($title) > 255) {
            $this->error('Task title cannot exceed 255 characters.', 422);
        }

        $description = $data['description'] ?? null;

        if ($description !== null && !is_string($description)) {
            $this->error('Description must be a string.', 422);
        }

        $status = $data['status'] ?? 'todo';
        $priority = $data['priority'] ?? 'low';

        if (!in_array($status, ['todo', 'in_progress', 'completed'], true)) {
            $this->error('Invalid task status.', 422);
        }

        if (!in_array($priority, ['low', 'medium', 'high'], true)) {
            $this->error('Invalid task priority.', 422);
        }

        $dueDate = $data['due_date'] ?? null;

        if ($dueDate !== null) {
            $date = \DateTime::createFromFormat('!Y-m-d', $dueDate);

            if (!$date || $date->format('Y-m-d') !== $dueDate) {
                $this->error('Due date must use YYYY-MM-DD format.', 422);
            }
        }

        return [
            'title' => $title,
            'description' => $description,
            'status' => $status,
            'priority' => $priority,
            'due_date' => $dueDate,
        ];
    }
    /**
     * Get all platform tasks for admin.
     */
    public function getAllTasksForAdmin(): never
    {
        $tasks = $this->taskService->getAllTasksForAdmin();

        $this->success(
            'All platform tasks retrieved successfully.',
            ['tasks' => $tasks]
        );
    }
}
