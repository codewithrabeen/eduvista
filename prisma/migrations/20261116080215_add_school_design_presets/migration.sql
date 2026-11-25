-- AlterTable
ALTER TABLE "School" ADD COLUMN     "designPreset" TEXT NOT NULL DEFAULT 'premium-modern',
ADD COLUMN     "designSettings" JSONB;
