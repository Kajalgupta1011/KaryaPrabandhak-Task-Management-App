<?php
declare(strict_types=1);
require_once __DIR__ . '/../vendor/autoload.php';
use Dotenv\Dotenv;
$dotenv = Dotenv::createImmutable(dirname(__DIR__));
$dotenv->load();
date_default_timezone_set('Asia/Kolkata');
