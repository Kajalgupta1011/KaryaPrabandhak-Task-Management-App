<?php

declare(strict_types=1);

namespace App\Repositories;

use PDO;

class UserRepository extends BaseRepository
{
    /**
     * Find a user by email address.
     */
    public function findByEmail(string $email): ?array
    {
        $sql = "SELECT * FROM users WHERE email = :email LIMIT 1";

        $statement = $this->database->prepare($sql);

        $statement->execute([
            'email' => $email
        ]);

        $user = $statement->fetch();

        return $user ?: null;
    }

    /**
     * Find a user by ID.
     */
    public function findById(int $id): ?array
    {
        $sql = "SELECT * FROM users WHERE id = :id LIMIT 1";

        $statement = $this->database->prepare($sql);

        $statement->execute([
            'id' => $id
        ]);

        $user = $statement->fetch();

        return $user ?: null;
    }

    /**
     * Check whether an email already exists.
     */
    public function emailExists(string $email): bool
    {
        $sql = "SELECT EXISTS(
                    SELECT 1 FROM users WHERE email = :email
                )";

        $statement = $this->database->prepare($sql);

        $statement->execute([
            'email' => $email
        ]);

        return (bool) $statement->fetchColumn();
    }
    /**
     * Retrieve all users for admin management.
     */
    public function findAll(): array
    {
        $sql = "SELECT id, name, email, role_id
            FROM users
            ORDER BY id DESC";

        $statement = $this->database->prepare($sql);
        $statement->execute();

        return $statement->fetchAll(PDO::FETCH_ASSOC);
    }
    public function create(array $userData): int
    {
        $sql = "INSERT INTO users (name, email, password, role_id)
                VALUES (:name, :email, :password, :role_id)";

        $statement = $this->database->prepare($sql);

        $statement->execute([
            'name' => $userData['name'],
            'email' => $userData['email'],
            'password' => $userData['password'],
            'role_id' => $userData['role_id']
        ]);

        return (int) $this->database->lastInsertId();
    }
}
