<?php
declare(strict_types=1);
use Dotenv\Dotenv;

// Backend root directory
$backendRoot = dirname(__DIR__);

// Load Composer autoloader
require_once $backendRoot . '/vendor/autoload.php';

// Load environment variables
$dotenv = Dotenv::createImmutable($backendRoot);
$dotenv->load();

// Application timezone
date_default_timezone_set('Asia/Kolkata');

// Application environment
$appEnv = $_ENV['APP_ENV'] ?? 'production';

$appDebug = filter_var(
    $_ENV['APP_DEBUG'] ?? false,
    FILTER_VALIDATE_BOOLEAN
);

// Configure error reporting
error_reporting(E_ALL);
ini_set('display_errors', $appDebug ? '1' : '0');
ini_set('log_errors', '1');

// Application configuration
define('APP_NAME', $_ENV['APP_NAME'] ?? 'TaskFlow');
define('APP_ENV', $appEnv);
define('APP_DEBUG', $appDebug);
define('APP_URL', $_ENV['APP_URL'] ?? 'http://localhost:8000');
