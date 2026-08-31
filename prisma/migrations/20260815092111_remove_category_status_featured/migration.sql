/*
  Warnings:

  - You are about to drop the column `featured` on the `Category` table. All the data in the column will be lost.
  - You are about to drop the column `status` on the `Category` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Category" DROP COLUMN "featured",
DROP COLUMN "status";
