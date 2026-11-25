-- AlterTable
ALTER TABLE "School" ADD COLUMN     "valuesTitle" TEXT,
ADD COLUMN     "valuesTitleNe" TEXT;

-- CreateTable
CREATE TABLE "SchoolValue" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "titleNe" TEXT,
    "description" TEXT,
    "descriptionNe" TEXT,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "schoolId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SchoolValue_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SchoolValue_schoolId_displayOrder_idx" ON "SchoolValue"("schoolId", "displayOrder");

-- CreateIndex
CREATE INDEX "SchoolValue_schoolId_isActive_idx" ON "SchoolValue"("schoolId", "isActive");

-- AddForeignKey
ALTER TABLE "SchoolValue" ADD CONSTRAINT "SchoolValue_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE CASCADE ON UPDATE CASCADE;
