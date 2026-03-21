-- AlterTable
ALTER TABLE "User" ADD COLUMN     "notifyDailyDigest" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "notifyFollowup" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "notifyFollowupDays" INTEGER NOT NULL DEFAULT 7,
ADD COLUMN     "notifyGoalReminder" BOOLEAN NOT NULL DEFAULT true;
