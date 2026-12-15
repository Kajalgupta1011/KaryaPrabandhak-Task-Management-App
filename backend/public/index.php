<?php
declare(strict_types=1);
use App\Http\JsonResponse;
use App\Http\Request;
use App\Controllers\AuthController;
use App\Controllers\RefreshController;
use App\Controllers\TaskController;
use App\Controllers\UserController;
use App\Repositories\RefreshTokenRepository;
use App\Repositories\RoleRepository;
use App\Repositories\TaskRepository;
use App\Repositories\UserRepository;
use App\Services\AuthService;
use App\Services\JwtService;
use App\Services\RefreshTokenService;
use App\Services\RegistrationService;
use App\Services\TaskService;
use App\Services\UserService;
use App\Middleware\AuthMiddleware;
use App\Controllers\AuditLogController;
use App\Repositories\AuditLogRepository;
use App\Services\AuditLogService;
// Load application configuration before using application classes
require_once __DIR__ . '/../config/bootstrap.php';

// CORS Configuration
$allowedOrigin = $_ENV['LOCAL_URL'] ?? 'http://localhost:5173';
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

if ($origin === $allowedOrigin) {
    header("Access-Control-Allow-Origin: $allowedOrigin");
    header('Access-Control-Allow-Credentials: true');
    header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization, Accept');
    header('Vary: Origin');
}

// Handle preflight requests
if (Request::method() === 'OPTIONS') {
    http_response_code(204);
    exit;
}



// Get request details
$requestMethod = Request::method();
$requestUri = Request::uri();

$requestUri = rtrim($requestUri, '/') ?: '/';


// Admin: Get all users
if (
    $requestMethod === 'GET' &&
    $requestUri === '/api/admin/users'
) {
    $jwtService = new JwtService();
    $authMiddleware = new AuthMiddleware($jwtService);

    // Only admins can access this endpoint.
    $adminId = $authMiddleware->requireAdmin();

    require_once __DIR__ . '/../config/database.php';
    $auditLogRepository = new AuditLogRepository($pdo);
    $auditLogService = new AuditLogService($auditLogRepository);

    $auditLogService->logActivity(
        $adminId,
        'VIEW_USERS',
        'USER'
    );
    $userRepository = new UserRepository($pdo);
    $userService = new UserService($userRepository);
    $userController = new UserController($userService);

    $userController->getAllUsers();
}

// Admin: Get all platform tasks
if (
    $requestMethod === 'GET' &&
    $requestUri === '/api/admin/tasks'
) {
    $jwtService = new JwtService();
    $authMiddleware = new AuthMiddleware($jwtService);
    $adminId = $authMiddleware->requireAdmin();

    // Initialize database connection first
    require_once __DIR__ . '/../config/database.php';

    $auditLogRepository = new AuditLogRepository($pdo);
    $auditLogService = new AuditLogService($auditLogRepository);

    // Record admin activity
    $auditLogService->logActivity(
        $adminId,
        'VIEW_ALL_TASKS',
        'TASK'
    );

    $taskRepository = new TaskRepository($pdo);
    $taskService = new TaskService($taskRepository);

    $taskController = new TaskController(
        $taskService,
        $auditLogService
    );

    $taskController->getAllTasksForAdmin();
}
// Admin: Update any platform task
if (
    $requestMethod === 'PUT' &&
    preg_match('#^/api/admin/tasks/([1-9][0-9]*)$#', $requestUri, $matches)
) {
    $jwtService = new JwtService();
    $authMiddleware = new AuthMiddleware($jwtService);

    // Verify admin authorization
    $adminId = $authMiddleware->requireAdmin();

    // Initialize database
    require_once __DIR__ . '/../config/database.php';

    $auditLogRepository = new AuditLogRepository($pdo);
    $auditLogService = new AuditLogService($auditLogRepository);

    $taskRepository = new TaskRepository($pdo);
    $taskService = new TaskService($taskRepository);

    $taskController = new TaskController(
        $taskService,
        $auditLogService
    );

    $taskController->updateTaskForAdmin(
        (int) $matches[1],
        $adminId
    );
}
// Admin: Get audit logs
if (
    $requestMethod === 'GET' &&
    $requestUri === '/api/admin/audit-logs'
) {
    $jwtService = new JwtService();
    $authMiddleware = new AuthMiddleware($jwtService);
    $adminId = $authMiddleware->requireAdmin();

    // Initialize database connection first
    require_once __DIR__ . '/../config/database.php';

    $auditLogRepository = new AuditLogRepository($pdo);
    $auditLogService = new AuditLogService($auditLogRepository);

    // Record admin viewing audit logs
    $auditLogService->logActivity(
        $adminId,
        'VIEW_AUDIT_LOGS',
        'AUDIT_LOG'
    );

    $auditLogController = new AuditLogController($auditLogService);
    $auditLogController->getAllLogs();
}

// Dynamic user API route
if ($requestMethod === 'GET' && preg_match('#^/api/users/([1-9][0-9]*)$#', $requestUri, $matches)) {
    // Load the existing PDO connection
    require_once __DIR__ . '/../config/database.php';

    // Dependency injection
    $userRepository = new UserRepository($pdo);
    $userService = new UserService($userRepository);
    $userController = new UserController($userService);

    // Handle the request
    $userController->getUser((int) $matches[1]);
}

// Login and Registration routes
if (
    $requestMethod === 'POST' &&
    in_array($requestUri, [
        '/api/auth/login',
        '/api/auth/register'
    ], true)
) {
    require_once __DIR__ . '/../config/database.php';

    // Repositories
    $userRepository = new UserRepository($pdo);
    $roleRepository = new RoleRepository($pdo);
    $refreshTokenRepository = new RefreshTokenRepository($pdo);

    // Services
    $jwtService = new JwtService();

    $refreshTokenService = new RefreshTokenService(
        $refreshTokenRepository,
        $jwtService
    );

    $authService = new AuthService(
        $userRepository,
        $jwtService,
        $refreshTokenService
    );

    $registrationService = new RegistrationService(
        $userRepository,
        $roleRepository
    );

    // Controller
    $auditLogRepository = new AuditLogRepository($pdo);
    $auditLogService = new AuditLogService($auditLogRepository);
    $authController = new AuthController(
        $authService,
        $registrationService,
        $auditLogService
    );

    // Route handling
    if ($requestUri === '/api/auth/register') {
        $authController->register();
    }

    $authController->login();
}



// Refresh Token route
if (
    $requestMethod === 'POST' &&
    in_array($requestUri, [
        '/api/auth/refresh',
        '/api/auth/logout'
    ], true)
) {
    require_once __DIR__ . '/../config/database.php';

    // Repository
    $refreshTokenRepository = new RefreshTokenRepository($pdo);

    // Services
    $jwtService = new JwtService();

    $refreshTokenService = new RefreshTokenService(
        $refreshTokenRepository,
        $jwtService
    );

    // Controller
    $auditLogRepository = new AuditLogRepository($pdo);
    $auditLogService = new AuditLogService($auditLogRepository);

    $refreshController = new RefreshController(
        $refreshTokenService,
        $auditLogService
    );

    // Handle request
    if ($requestUri === '/api/auth/logout') {
        $refreshController->logout();
    }
    $refreshController->refresh();
}

// Protected Task API Routes
if (
    in_array($requestMethod, ['GET', 'POST', 'PUT', 'DELETE'], true) &&
    (
        $requestUri === '/api/tasks' ||
        preg_match('#^/api/tasks/([1-9][0-9]*)$#', $requestUri, $matches)
    )
) {
    // Authenticate the user using the access token
    $jwtService = new JwtService();
    $authMiddleware = new AuthMiddleware($jwtService);

    $userId = $authMiddleware->authenticate();

    // Database connection
    require_once __DIR__ . '/../config/database.php';

    // Initialize task dependencies
    $taskRepository = new TaskRepository($pdo);
    $taskService = new TaskService($taskRepository);

    // $taskController = new TaskController($taskService);

    $auditLogRepository = new AuditLogRepository($pdo);
    $auditLogService = new AuditLogService($auditLogRepository);

    $taskController = new TaskController(
        $taskService,
        $auditLogService
    );

    // Create a new task
    if ($requestMethod === 'POST' && $requestUri === '/api/tasks') {
        $taskController->createTask($userId);
    }

    // Create a new task
    if ($requestMethod === 'POST' && $requestUri === '/api/tasks') {
        $taskController->createTask($userId);
    }
    // Update an existing task
    if (
        $requestMethod === 'PUT' &&
        preg_match('#^/api/tasks/([1-9][0-9]*)$#', $requestUri, $matches)
    ) {
        $taskController->updateTask((int) $matches[1], $userId);
    }
    // Delete an existing task
    if (
        $requestMethod === 'DELETE' &&
        preg_match('#^/api/tasks/([1-9][0-9]*)$#', $requestUri, $matches)
    ) {
        $taskController->deleteTask((int) $matches[1], $userId);
    }
    // Get a specific task
    if (preg_match('#^/api/tasks/([1-9][0-9]*)$#', $requestUri, $matches)) {
        $taskController->getTask((int) $matches[1], $userId);
    }

    // Get all tasks belonging to logged-in user
    $taskController->getTasks($userId);
}

// API Routing
switch ($requestMethod . ' ' . $requestUri) {

    case 'GET /':

        JsonResponse::success(
            APP_NAME . ' API is running!',
            [
                'environment' => APP_ENV
            ]
        );

    case 'GET /api/health':

        JsonResponse::success(
            'API is healthy!',
            [
                'application' => APP_NAME,
                'environment' => APP_ENV,
                'timestamp' => date('Y-m-d H:i:s')
            ]
        );

    // Request validation test
    case 'POST /api/test-validation':
        $controller = new TestController();
        $controller->testValidation();

    default:

        JsonResponse::error(
            'API route not found.',
            404
        );
}
