ALTER TABLE "SiteContent" ADD COLUMN "published" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "Inquiry" ADD COLUMN "adminNotes" TEXT;
ALTER TABLE "Inquiry" ADD COLUMN "quoteAmount" TEXT;
ALTER TABLE "Inquiry" ADD COLUMN "clientId" TEXT;
ALTER TABLE "Inquiry" ADD CONSTRAINT "Inquiry_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE SET NULL ON UPDATE CASCADE;
CREATE INDEX "Inquiry_clientId_idx" ON "Inquiry"("clientId");

CREATE TABLE "Project" (
  "id" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "titleEn" TEXT NOT NULL,
  "titleTr" TEXT NOT NULL,
  "summaryEn" VARCHAR(320) NOT NULL,
  "summaryTr" VARCHAR(320) NOT NULL,
  "bodyEn" TEXT NOT NULL DEFAULT '',
  "bodyTr" TEXT NOT NULL DEFAULT '',
  "category" TEXT NOT NULL DEFAULT 'engineering',
  "technologies" JSONB NOT NULL,
  "coverMediaId" TEXT,
  "galleryMediaIds" JSONB NOT NULL,
  "beforeMediaId" TEXT,
  "afterMediaId" TEXT,
  "beforeLabelEn" TEXT,
  "beforeLabelTr" TEXT,
  "afterLabelEn" TEXT,
  "afterLabelTr" TEXT,
  "status" TEXT NOT NULL DEFAULT 'draft',
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "seoTitleEn" TEXT,
  "seoTitleTr" TEXT,
  "seoDescriptionEn" VARCHAR(320),
  "seoDescriptionTr" VARCHAR(320),
  "publishedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Project_slug_key" ON "Project"("slug");
CREATE INDEX "Project_status_sortOrder_idx" ON "Project"("status", "sortOrder");
CREATE INDEX "Project_updatedAt_idx" ON "Project"("updatedAt");

CREATE TABLE "Article" (
  "id" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "titleEn" TEXT NOT NULL,
  "titleTr" TEXT NOT NULL,
  "excerptEn" VARCHAR(500) NOT NULL,
  "excerptTr" VARCHAR(500) NOT NULL,
  "bodyEn" TEXT NOT NULL DEFAULT '',
  "bodyTr" TEXT NOT NULL DEFAULT '',
  "tags" JSONB NOT NULL,
  "coverMediaId" TEXT,
  "status" TEXT NOT NULL DEFAULT 'draft',
  "seoTitleEn" TEXT,
  "seoTitleTr" TEXT,
  "seoDescriptionEn" VARCHAR(320),
  "seoDescriptionTr" VARCHAR(320),
  "publishedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Article_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Article_slug_key" ON "Article"("slug");
CREATE INDEX "Article_status_publishedAt_idx" ON "Article"("status", "publishedAt");

CREATE TABLE "TimelineEntry" (
  "id" TEXT NOT NULL,
  "kind" TEXT NOT NULL,
  "titleEn" TEXT NOT NULL,
  "titleTr" TEXT NOT NULL,
  "organization" TEXT NOT NULL,
  "location" TEXT,
  "startDate" TEXT NOT NULL,
  "endDate" TEXT,
  "current" BOOLEAN NOT NULL DEFAULT false,
  "descriptionEn" TEXT NOT NULL DEFAULT '',
  "descriptionTr" TEXT NOT NULL DEFAULT '',
  "status" TEXT NOT NULL DEFAULT 'draft',
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "TimelineEntry_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "TimelineEntry_kind_status_sortOrder_idx" ON "TimelineEntry"("kind", "status", "sortOrder");

CREATE TABLE "Certification" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "issuer" TEXT NOT NULL,
  "issuedOn" TEXT,
  "credentialUrl" TEXT,
  "descriptionEn" TEXT NOT NULL DEFAULT '',
  "descriptionTr" TEXT NOT NULL DEFAULT '',
  "status" TEXT NOT NULL DEFAULT 'draft',
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Certification_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "Certification_status_sortOrder_idx" ON "Certification"("status", "sortOrder");

CREATE TABLE "Skill" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "descriptionEn" TEXT NOT NULL DEFAULT '',
  "descriptionTr" TEXT NOT NULL DEFAULT '',
  "status" TEXT NOT NULL DEFAULT 'draft',
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Skill_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "Skill_status_sortOrder_idx" ON "Skill"("status", "sortOrder");

CREATE TABLE "Service" (
  "id" TEXT NOT NULL,
  "nameEn" TEXT NOT NULL,
  "nameTr" TEXT NOT NULL,
  "descriptionEn" TEXT NOT NULL,
  "descriptionTr" TEXT NOT NULL,
  "pricingEn" TEXT,
  "pricingTr" TEXT,
  "status" TEXT NOT NULL DEFAULT 'draft',
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Service_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "Service_status_sortOrder_idx" ON "Service"("status", "sortOrder");

CREATE TABLE "MediaAsset" (
  "id" TEXT NOT NULL,
  "storageKey" TEXT NOT NULL,
  "originalName" TEXT NOT NULL,
  "mimeType" TEXT NOT NULL,
  "sizeBytes" INTEGER NOT NULL,
  "width" INTEGER,
  "height" INTEGER,
  "altEn" TEXT NOT NULL DEFAULT '',
  "altTr" TEXT NOT NULL DEFAULT '',
  "isPublic" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "MediaAsset_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "MediaAsset_storageKey_key" ON "MediaAsset"("storageKey");
CREATE INDEX "MediaAsset_isPublic_createdAt_idx" ON "MediaAsset"("isPublic", "createdAt");

CREATE TABLE "Resume" (
  "id" TEXT NOT NULL,
  "locale" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "mediaId" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'draft',
  "publishedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Resume_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "Resume_locale_status_updatedAt_idx" ON "Resume"("locale", "status", "updatedAt");
ALTER TABLE "Resume" ADD CONSTRAINT "Resume_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "MediaAsset"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "PageSEO" (
  "key" TEXT NOT NULL,
  "titleEn" TEXT NOT NULL DEFAULT '',
  "titleTr" TEXT NOT NULL DEFAULT '',
  "descriptionEn" VARCHAR(320) NOT NULL DEFAULT '',
  "descriptionTr" VARCHAR(320) NOT NULL DEFAULT '',
  "socialImageMediaId" TEXT,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "PageSEO_pkey" PRIMARY KEY ("key")
);

CREATE TABLE "AdminAccount" (
  "id" TEXT NOT NULL DEFAULT 'primary',
  "email" TEXT NOT NULL,
  "passwordHash" TEXT NOT NULL,
  "totpSecretEncrypted" TEXT,
  "mfaEnabled" BOOLEAN NOT NULL DEFAULT false,
  "sessionVersion" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "AdminAccount_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "AdminAccount_email_key" ON "AdminAccount"("email");

CREATE TABLE "AdminAudit" (
  "id" TEXT NOT NULL,
  "actor" TEXT NOT NULL,
  "action" TEXT NOT NULL,
  "entity" TEXT NOT NULL,
  "entityId" TEXT,
  "ipHash" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AdminAudit_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "AdminAudit_createdAt_idx" ON "AdminAudit"("createdAt");
CREATE INDEX "AdminAudit_entity_entityId_idx" ON "AdminAudit"("entity", "entityId");
