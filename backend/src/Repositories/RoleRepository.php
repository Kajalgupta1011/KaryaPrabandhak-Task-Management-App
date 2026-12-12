<?php

declare(strict_types=1);

namespace App\Repositories;

class RoleRepository extends BaseRepository
{
    public function findIdByName(string $name): ?int
    {
        $sql = "SELECT id FROM roles
                WHERE name = :name
                LIMIT 1";

        $statement = $this->database->prepare($sql);

        $statement->execute([
            'name' => $name
        ]);

        $roleId = $statement->fetchColumn();

        return $roleId !== false ? (int) $roleId : null;
    }
}
