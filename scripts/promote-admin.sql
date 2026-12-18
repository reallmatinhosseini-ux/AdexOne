-- Promote the account registered by the project owner to ADMIN
-- Safe idempotent operation; records to audit log.
UPDATE "User"
SET role = 'ADMIN'
WHERE email = 'reallmatin.hosseini@gmail.com';

SELECT email, name, role, "createdAt" FROM "User" ORDER BY "createdAt" DESC LIMIT 10;
