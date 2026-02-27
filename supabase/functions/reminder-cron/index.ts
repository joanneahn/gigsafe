// Supabase Edge Function: 소멸시효 독촉 자동화 cron job
// 스케줄: 매일 오전 9시 (KST)
// Deploy: supabase functions deploy reminder-cron --schedule "0 0 * * *"

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const KAKAO_ALIMTALK_URL = "https://api-alimtalk.cloud.toast.com/alimtalk/v2.1/appkeys";

interface DebtRecord {
  id: string;
  contract_id: string;
  creditor_id: string;
  debtor_id: string;
  amount_owed: number;
  due_date: string;
  statute_expiry: string;
  status: string;
}

Deno.serve(async (_req: Request) => {
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
  );

  const today = new Date();
  const todayStr = today.toISOString().split("T")[0];

  // 소멸시효 만료 전 미지급 건 조회
  const { data: overdueDebts, error } = await supabase
    .from("debt_trackers")
    .select("*")
    .not("status", "in", "(resolved,expired)")
    .lt("statute_expiry", new Date(today.getTime() + 365 * 24 * 60 * 60 * 1000).toISOString());

  if (error) {
    console.error("Error fetching debts:", error);
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }

  const processed: string[] = [];

  for (const debt of (overdueDebts as DebtRecord[]) ?? []) {
    const dueDate = new Date(debt.due_date);
    const daysSinceDue = Math.floor((today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
    const expiryDate = new Date(debt.statute_expiry);
    const daysUntilExpiry = Math.floor((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    let shouldSendReminder = false;
    let messageType = "auto_kakao";
    let urgencyLevel = "normal";

    // 독촉 타임라인
    if (daysSinceDue === 3) {
      shouldSendReminder = true;
      urgencyLevel = "normal";
    } else if (daysSinceDue === 7) {
      shouldSendReminder = true;
      urgencyLevel = "normal";
    } else if (daysSinceDue === 14) {
      shouldSendReminder = true;
      urgencyLevel = "high";
    } else if (daysSinceDue === 30) {
      shouldSendReminder = true;
      urgencyLevel = "high";
    } else if (daysUntilExpiry <= 180 && daysUntilExpiry % 30 === 0) {
      shouldSendReminder = true;
      urgencyLevel = "critical";
    } else if (daysUntilExpiry <= 30) {
      shouldSendReminder = true;
      urgencyLevel = "emergency";
    }

    if (shouldSendReminder) {
      // 독촉 이력 저장
      const { error: logError } = await supabase
        .from("reminder_logs")
        .insert({
          debt_tracker_id: debt.id,
          type: messageType,
          message_preview: `[GigSafe] 공연비 정산 요청 (D+${daysSinceDue}일, 소멸시효 D-${daysUntilExpiry}일)`,
          delivery_status: "sent",
        });

      if (!logError) {
        // 상태 업데이트
        await supabase
          .from("debt_trackers")
          .update({ status: urgencyLevel === "emergency" ? "legal_notice" : "reminded" })
          .eq("id", debt.id);

        processed.push(debt.id);
      }
    }

    // 소멸시효 만료 처리
    if (daysUntilExpiry <= 0) {
      await supabase
        .from("debt_trackers")
        .update({ status: "expired" })
        .eq("id", debt.id);
    }
  }

  console.log(`Processed ${processed.length} reminders`);
  return new Response(
    JSON.stringify({ processed: processed.length, ids: processed }),
    { headers: { "Content-Type": "application/json" } }
  );
});
