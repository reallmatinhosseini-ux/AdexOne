SELECT email, name, handle, role, "onboardingComplete", "createdAt"
FROM "User"
ORDER BY "createdAt" DESC
LIMIT 20;
