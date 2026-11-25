// workerd のテストの前に、空の D1 にマイグレーションを当てる（TEST_STRATEGY 2節）。
import { applyD1Migrations } from "cloudflare:test";
import { env } from "cloudflare:workers";

await applyD1Migrations(env.DB, env.TEST_MIGRATIONS);
