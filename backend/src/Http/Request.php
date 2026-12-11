<?php
declare(strict_types=1);
namespace App\Http;
class Request
{
    /**
     * Get request method.
     */
    public static function method(): string
    {
        return strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    }

    /**
     * Get request URI.
     */
    public static function uri(): string
    {
        $uri = parse_url(
            $_SERVER['REQUEST_URI'] ?? '/',
            PHP_URL_PATH
        );

        return rtrim($uri, '/') ?: '/';
    }

    /**
     * Read JSON request body.
     */
    public static function json(): array
    {
        $input = file_get_contents('php://input');

        if ($input === false || trim($input) === '') {
            return [];
        }

        $data = json_decode($input, true);

        if (json_last_error() !== JSON_ERROR_NONE || !is_array($data)) {
            JsonResponse::error(
                'Invalid JSON request body.',
                400
            );
        }

        return $data;
    }

    /**
     * Validate required fields.
     */
    public static function validate(
        array $data,
        array $requiredFields
    ): array {

        $errors = [];

        foreach ($requiredFields as $field) {

            if (
                !isset($data[$field]) ||
                (is_string($data[$field]) && trim($data[$field]) === '')
            ) {
                $errors[$field] = $field . ' is required.';
            }
        }

        if (!empty($errors)) {
            JsonResponse::error(
                'Validation failed.',
                422,
                $errors
            );
        }

        return $data;
    }
}
