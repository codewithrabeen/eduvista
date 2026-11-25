
-- Rename Better Auth tables without deleting their data.

ALTER TABLE "User" RENAME TO "user";
ALTER TABLE "Session" RENAME TO "session";
ALTER TABLE "Account" RENAME TO "account";
ALTER TABLE "Verification" RENAME TO "verification";

-- Rename User primary key and indexes.
ALTER TABLE "user"
  RENAME CONSTRAINT "User_pkey" TO "user_pkey";

ALTER TABLE "user"
  RENAME CONSTRAINT "User_schoolId_fkey" TO "user_schoolId_fkey";

ALTER INDEX "User_email_key" RENAME TO "user_email_key";
ALTER INDEX "User_schoolId_idx" RENAME TO "user_schoolId_idx";
ALTER INDEX "User_role_idx" RENAME TO "user_role_idx";

-- Rename Session primary key, foreign key and indexes.
ALTER TABLE "session"
  RENAME CONSTRAINT "Session_pkey" TO "session_pkey";

ALTER TABLE "session"
  RENAME CONSTRAINT "Session_userId_fkey" TO "session_userId_fkey";

ALTER INDEX "Session_token_key" RENAME TO "session_token_key";
ALTER INDEX "Session_userId_idx" RENAME TO "session_userId_idx";

-- Rename Account primary key, foreign key and indexes.
ALTER TABLE "account"
  RENAME CONSTRAINT "Account_pkey" TO "account_pkey";

ALTER TABLE "account"
  RENAME CONSTRAINT "Account_userId_fkey" TO "account_userId_fkey";

ALTER INDEX "Account_userId_idx" RENAME TO "account_userId_idx";

-- Rename Verification primary key and index.
ALTER TABLE "verification"
  RENAME CONSTRAINT "Verification_pkey" TO "verification_pkey";

ALTER INDEX "Verification_identifier_idx"
  RENAME TO "verification_identifier_idx";
