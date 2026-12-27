-- AlterTable
ALTER TABLE "Invoice" ADD COLUMN "businessSnapshot" JSONB,
ADD COLUMN "clientSnapshot" JSONB;

-- Invoices already sent keep the details they show today. Logo and client phone are not copied.
UPDATE "Invoice" i SET
  "businessSnapshot" = jsonb_build_object(
    'name', COALESCE(NULLIF(b."name", ''), u."name"),
    'email', COALESCE(NULLIF(b."email", ''), u."email"),
    'phone', COALESCE(NULLIF(b."phone", ''), u."phone"),
    'address', COALESCE(b."address", ''),
    'gstin', COALESCE(b."gstin", ''),
    'state', COALESCE(b."state", ''),
    'bank', jsonb_build_object(
      'accountName', COALESCE(b."accountName", ''),
      'bankName', COALESCE(b."bankName", ''),
      'accountNumber', COALESCE(b."accountNumber", ''),
      'ifsc', COALESCE(b."ifsc", '')),
    'upiId', COALESCE(b."upiId", '')),
  "clientSnapshot" = jsonb_build_object('name', c."name", 'email', c."email", 'gstin', c."gstin", 'state', c."state")
FROM "User" u
LEFT JOIN "Business" b ON b."userId" = u."id", "Client" c
WHERE u."id" = i."userId" AND c."id" = i."clientId" AND i."status" <> 'draft';
