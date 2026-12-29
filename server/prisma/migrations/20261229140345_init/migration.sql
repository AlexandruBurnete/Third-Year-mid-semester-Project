-- CreateTable
CREATE TABLE "favourite_pairs" (
    "id" SERIAL NOT NULL,
    "from_code" CHAR(3) NOT NULL,
    "to_code" CHAR(3) NOT NULL,
    "label" VARCHAR(50),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "favourite_pairs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "conversion_history" (
    "id" SERIAL NOT NULL,
    "from_code" CHAR(3) NOT NULL,
    "to_code" CHAR(3) NOT NULL,
    "amount" DECIMAL(14,2) NOT NULL,
    "rate" DECIMAL(24,12) NOT NULL,
    "result" DECIMAL(24,4) NOT NULL,
    "rate_date" DATE NOT NULL,
    "favourite_pair_id" INTEGER,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "conversion_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "settings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "default_from" CHAR(3) NOT NULL,
    "default_to" CHAR(3) NOT NULL,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "settings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "favourite_pairs_from_code_to_code_key" ON "favourite_pairs"("from_code", "to_code");

-- CreateIndex
CREATE INDEX "conversion_history_created_at_idx" ON "conversion_history"("created_at");

-- CreateIndex
CREATE INDEX "conversion_history_from_code_to_code_idx" ON "conversion_history"("from_code", "to_code");

-- CreateIndex
CREATE INDEX "conversion_history_favourite_pair_id_idx" ON "conversion_history"("favourite_pair_id");

-- AddForeignKey
ALTER TABLE "conversion_history" ADD CONSTRAINT "conversion_history_favourite_pair_id_fkey" FOREIGN KEY ("favourite_pair_id") REFERENCES "favourite_pairs"("id") ON DELETE SET NULL ON UPDATE CASCADE;
