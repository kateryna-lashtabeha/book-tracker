/*
  Warnings:

  - A unique constraint covering the columns `[user_id,open_library_key]` on the table `books` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "books" ADD COLUMN     "cover_id" INTEGER,
ADD COLUMN     "description" TEXT,
ADD COLUMN     "isbn" TEXT,
ADD COLUMN     "open_library_key" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "books_user_id_open_library_key_key" ON "books"("user_id", "open_library_key");
