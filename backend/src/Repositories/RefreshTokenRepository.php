<?php
declare(strict_types=1);

namespace App\Repositories;

class RefreshTokenRepository extends BaseRepository
{
    public function create(
        int $userId,
        string $tokenHash,
        string $familyId,
        string $expiresAt
    ): int {
        $sql = "INSERT INTO refresh_tokens
                (user_id, token_hash, family_id, expires_at)
                VALUES
                (:user_id, :token_hash, :family_id, :expires_at)";

        $statement = $this->database->prepare($sql);

        $statement->execute([
            'user_id' => $userId,
            'token_hash' => $tokenHash,
            'family_id' => $familyId,
            'expires_at' => $expiresAt
        ]);

        return (int) $this->database->lastInsertId();
    }

    public function findByHash(string $tokenHash): ?array
    {
        $sql = "SELECT *
                FROM refresh_tokens
                WHERE token_hash = :token_hash
                LIMIT 1";

        $statement = $this->database->prepare($sql);
        $statement->execute([
            'token_hash' => $tokenHash
        ]);

        $result = $statement->fetch();

        return $result ?: null;
    }

    public function revoke(int $id): bool
    {
        $sql = "UPDATE refresh_tokens
                SET revoked_at = NOW()
                WHERE id = :id
                AND revoked_at IS NULL";

        $statement = $this->database->prepare($sql);
        $statement->execute(['id' => $id]);

        return $statement->rowCount() > 0;
    }

    public function revokeFamily(string $familyId): void
    {
        $sql = "UPDATE refresh_tokens
                SET revoked_at = NOW()
                WHERE family_id = :family_id
                AND revoked_at IS NULL";

        $statement = $this->database->prepare($sql);
        $statement->execute([
            'family_id' => $familyId
        ]);
    }


    public function rotateToken(
        string $oldTokenHash,
        string $newTokenHash,
        string $newExpiresAt
    ): array {
        $this->database->beginTransaction();

        try {
            // Lock the existing token row during rotation.
            $sql = "SELECT
            refresh_tokens.*,
            users.role_id
        FROM refresh_tokens
        INNER JOIN users
            ON users.id = refresh_tokens.user_id
        WHERE refresh_tokens.token_hash = :token_hash
        LIMIT 1
        FOR UPDATE";

            $statement = $this->database->prepare($sql);
            $statement->execute([
                'token_hash' => $oldTokenHash
            ]);

            $oldToken = $statement->fetch();

            if (!$oldToken) {
                $this->database->commit();

                return ['status' => 'invalid'];
            }

            // Detect reuse of an already revoked token.
            if ($oldToken['revoked_at'] !== null) {
                $this->revokeFamily($oldToken['family_id']);
                $this->database->commit();

                return ['status' => 'reuse_detected'];
            }

            // Check expiration.
            if (strtotime($oldToken['expires_at']) <= time()) {
                $this->database->commit();

                return ['status' => 'expired'];
            }

            // Revoke the old token.
            $this->revoke((int) $oldToken['id']);

            // Create the replacement in the same token family.
            $this->create(
                (int) $oldToken['user_id'],
                $newTokenHash,
                $oldToken['family_id'],
                $newExpiresAt
            );

            $this->database->commit();

            return [
                'status' => 'rotated',
                'user_id' => (int) $oldToken['user_id'],
                'role' => (int) $oldToken['role_id'] === 1
                    ? 'admin'
                    : 'user'
            ];

        } catch (\Throwable $e) {
            if ($this->database->inTransaction()) {
                $this->database->rollBack();
            }

            throw $e;
        }
    }

}
