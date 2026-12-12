<?php
declare(strict_types=1);

namespace App\Controllers;
use App\Http\JsonResponse;

abstract class BaseController
{
    /**
     * Send successful JSON response.
     */
    protected function success(
        string $message,
        array $data = [],
        int $statusCode = 200
    ): never {
        JsonResponse::success(
            $message,
            $data,
            $statusCode
        );
    }

    /**
     * Send error JSON response.
     */
    protected function error(
        string $message,
        int $statusCode = 400,
        array $errors = []
    ): never {
        JsonResponse::error(
            $message,
            $statusCode,
            $errors
        );
    }
}
