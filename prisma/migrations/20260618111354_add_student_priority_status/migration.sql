-- CreateEnum
CREATE TYPE "PriorityStatus" AS ENUM ('ON_TRACK', 'NEEDS_ATTENTION', 'HIGH_PRIORITY');

-- AlterTable
ALTER TABLE "Student" ADD COLUMN     "priorityStatus" "PriorityStatus" NOT NULL DEFAULT 'ON_TRACK';

-- CreateIndex
CREATE INDEX "Student_priorityStatus_idx" ON "Student"("priorityStatus");
