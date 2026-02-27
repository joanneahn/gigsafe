import { NextRequest, NextResponse } from "next/server";
export const dynamic = "force-static";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");

  let query = supabase
    .from("contracts")
    .select(`
      *,
      contract_members (*)
    `)
    .or(`organizer_id.eq.${user.id},leader_id.eq.${user.id}`)
    .order("gig_date", { ascending: true });

  if (status) {
    query = query.eq("status", status);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data });
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();

  const { data: contract, error: contractError } = await supabase
    .from("contracts")
    .insert({
      organizer_id: user.id,
      leader_id: user.id,
      venue_id: body.venue_id,
      gig_title: body.gig_title,
      gig_date: body.gig_date,
      set_start_time: body.set_start_time,
      set_end_time: body.set_end_time,
      set_count: body.set_count,
      total_pay: body.total_pay,
      payment_due_date: body.payment_due_date,
      free_cancel_days: body.free_cancel_days ?? 7,
      penalty_rate: body.penalty_rate ?? 0.3,
      notes: body.notes,
      status: "draft",
    })
    .select()
    .single();

  if (contractError) {
    return NextResponse.json({ error: contractError.message }, { status: 500 });
  }

  // 멤버 추가
  if (body.members && body.members.length > 0) {
    const members = body.members.map((m: {
      name: string;
      instrument: string;
      pay_amount: number;
      tax_type: string;
    }) => ({
      contract_id: contract.id,
      instrument: m.instrument,
      pay_amount: m.pay_amount,
      tax_type: m.tax_type,
      status: "pending",
    }));

    const { error: membersError } = await supabase
      .from("contract_members")
      .insert(members);

    if (membersError) {
      return NextResponse.json({ error: membersError.message }, { status: 500 });
    }
  }

  return NextResponse.json({ data: contract }, { status: 201 });
}
