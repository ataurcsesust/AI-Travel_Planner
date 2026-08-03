import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import Plan from "@/models/Plan";

export async function GET() {
  try {
    await dbConnect();
    const plans = await Plan.find({})
      .sort({ createdAt: -1 })
      .limit(4)
      .select("slug destination days images highlights createdAt")
      .lean();

    return NextResponse.json({ plans });
  } catch (err) {
    console.error("latest-plans route error:", err);
    return NextResponse.json({ plans: [] }, { status: 500 });
  }
}
