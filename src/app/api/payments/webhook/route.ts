import { NextRequest, NextResponse } from "next/server";
export const dynamic = "force-static";
import { createClient } from "@/lib/supabase/server";

// 토스페이먼츠 가상계좌 입금 웹훅
export async function POST(request: NextRequest) {
  const body = await request.json();

  // 시크릿 키 검증
  const tossSecretKey = process.env.TOSS_SECRET_KEY;
  const authHeader = request.headers.get("Authorization");

  if (!authHeader || !authHeader.includes(Buffer.from(`${tossSecretKey}:`).toString("base64"))) {
    // 개발 환경에서는 우회
    if (process.env.NODE_ENV === "production") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const { orderId, status, virtualAccount } = body;

  if (status !== "DONE") {
    return NextResponse.json({ ok: true });
  }

  const supabase = await createClient();

  // 결제 레코드 업데이트
  const { data: payment, error: paymentError } = await supabase
    .from("payments")
    .update({
      deposit_status: "received",
      deposited_at: new Date().toISOString(),
    })
    .eq("virtual_account_number", virtualAccount?.accountNumber)
    .select()
    .single();

  if (paymentError || !payment) {
    return NextResponse.json({ error: "Payment not found" }, { status: 404 });
  }

  // 계약 상태 업데이트
  await supabase
    .from("contracts")
    .update({ status: "completed" })
    .eq("id", payment.contract_id);

  // 분배 계산 및 자동 송금 트리거
  const { data: members } = await supabase
    .from("contract_members")
    .select("*")
    .eq("contract_id", payment.contract_id);

  if (members) {
    const distributions = members.map((m) => {
      const taxRate = m.tax_type === "3.3" ? 0.033 : m.tax_type === "8.8" ? 0.088 : 0;
      const taxAmount = Math.round(m.pay_amount * taxRate);
      const netAmount = m.pay_amount - taxAmount;
      return {
        payment_id: payment.id,
        member_id: m.id,
        gross_amount: m.pay_amount,
        tax_amount: taxAmount,
        net_amount: netAmount,
        transfer_status: "pending",
      };
    });

    await supabase.from("payment_distributions").insert(distributions);
  }

  return NextResponse.json({ ok: true });
}
