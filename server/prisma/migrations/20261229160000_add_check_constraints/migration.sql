-- Prisma schema cannot express CHECK constraints, so they are written by hand
ALTER TABLE "conversion_history" ADD CONSTRAINT "conversion_history_amount_check" CHECK ("amount" > 0);
ALTER TABLE "conversion_history" ADD CONSTRAINT "conversion_history_rate_check" CHECK ("rate" > 0);
ALTER TABLE "settings" ADD CONSTRAINT "settings_single_row_check" CHECK ("id" = 1);
