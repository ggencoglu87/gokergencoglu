-- Additive portfolio classification. Existing projects remain unchanged and
-- are explicitly marked unclassified until reviewed by the administrator.
ALTER TABLE "Project" ADD COLUMN "workType" TEXT NOT NULL DEFAULT 'unclassified';
ALTER TABLE "Project" ALTER COLUMN "category" SET DEFAULT 'it';
