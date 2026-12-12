<?php

declare(strict_types=1);

namespace App\Repositories;

use PDO;

abstract class BaseRepository
{
    protected PDO $database;

    public function __construct(PDO $database)
    {
        $this->database = $database;
    }

    protected function getDatabase(): PDO
    {
        return $this->database;
    }
}
