import { NextRequest, NextResponse } from "next/server";
export const dynamic = "force-static";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { debt_tracker_id, message_type = "manual" } = body;

  // 독촉 이력 추가
  const { data, error } = await supabase
    .from("reminder_logs")
    .insert({
      debt_tracker_id,
      type: message_type,
      message_preview: "공연비 정산을 요청드립니다. GigSafe 계약 기반 공식 독촉입니다.",
      delivery_status: "sent",
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // debt_tracker 상태 업데이트
  await supabase
    .from("debt_trackers")
    .update({ status: "reminded" })
    .eq("id", debt_tracker_id);

  // 실제 구현에서는 여기서 카카오 알림톡 발송
  // await sendKakaoAlimtalk(...)

  return NextResponse.json({ data, message: "독촉 메시지가 발송되었습니다." });
}
