-- Adds the data rules introduced after the first PostgreSQL version of woodly.sql.
--   psql -d woodly -v ON_ERROR_STOP=1 -f migrations/001-constraints.sql
-- Runs in one transaction: if existing rows break a rule (duplicate names, negative
-- prices...), nothing is changed and the error names the rows to fix.

BEGIN;

ALTER TABLE "product"
  ADD UNIQUE ("productName"),
  ADD CHECK ("price" >= 0),
  ADD CHECK ("stock" >= 0);
ALTER TABLE "category" ADD UNIQUE ("categoryName");
ALTER TABLE "blogCategory" ADD UNIQUE ("categoryName");
ALTER TABLE "blogTag" ADD UNIQUE ("tagName");
ALTER TABLE "blogPost" ADD UNIQUE ("title");

-- The unique indexes also serve lookups by "userId"
ALTER TABLE "cartItem" ADD UNIQUE ("userId", "productId");
ALTER TABLE "review" ADD UNIQUE ("userId", "productId");
DROP INDEX "cartItem_userId_idx", "review_userId_idx";

-- A category in use cannot be deleted
ALTER TABLE "productCategory"
  DROP CONSTRAINT "productCategory_categoryId_fkey",
  ADD FOREIGN KEY ("categoryId") REFERENCES "category" ("categoryId") ON UPDATE CASCADE;

COMMIT;
