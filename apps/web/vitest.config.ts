import { defineConfig } from "vitest/config";

// web の Worker のテスト（I）は 012 で workerd の project を足す。
export default defineConfig({ test: { passWithNoTests: true } });
