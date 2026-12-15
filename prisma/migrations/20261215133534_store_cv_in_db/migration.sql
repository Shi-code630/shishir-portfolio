/*
  Warnings:

  - You are about to drop the column `fileUrl` on the `Cv` table. All the data in the column will be lost.
  - You are about to drop the column `storageKey` on the `Cv` table. All the data in the column will be lost.
  - Added the required column `data` to the `Cv` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Cv" DROP COLUMN "fileUrl",
DROP COLUMN "storageKey",
ADD COLUMN     "data" BYTEA NOT NULL;
