-- CreateEnum
CREATE TYPE "PaymentMode" AS ENUM ('upi', 'bank', 'cash', 'cheque', 'card', 'other');

-- CreateTable
CREATE TABLE "Payment" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "invoiceId" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "date" DATE NOT NULL,
    "mode" "PaymentMode" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Payment_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "Payment_amount_positive" CHECK ("amount" > 0)
);

-- CreateIndex
CREATE INDEX "Payment_invoiceId_idx" ON "Payment"("invoiceId");

-- CreateIndex
CREATE INDEX "Payment_userId_date_idx" ON "Payment"("userId", "date");

-- CreateIndex
CREATE UNIQUE INDEX "Invoice_id_userId_key" ON "Invoice"("id", "userId");

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_invoiceId_userId_fkey" FOREIGN KEY ("invoiceId", "userId") REFERENCES "Invoice"("id", "userId") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Payment" ENABLE ROW LEVEL SECURITY;

-- Invoices already marked paid get one full payment, so "received" is right from the start.
INSERT INTO "Payment" ("id", "userId", "invoiceId", "amount", "date", "mode")
SELECT gen_random_uuid()::text, "userId", "id", "amount", COALESCE("paidDate", "issueDate"), 'other'
FROM "Invoice" WHERE "status" = 'paid' AND "amount" > 0;
