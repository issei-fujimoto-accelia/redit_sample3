// AI コメントへの投票を、生成のログの評価として記録する（FR-A-8、ADR-9）
export const recordFeedback = async (env: Cloudflare.Env, logId: string, value: 1 | -1) => {
  try {
    await env.AI.gateway(env.AI_GATEWAY_ID).patchLog(logId, { feedback: value });
  } catch (err) {
    // 失敗しても投票は成り立つ（ARCHITECTURE 8節）
    console.error("patchLog failed", logId, err);
  }
};
