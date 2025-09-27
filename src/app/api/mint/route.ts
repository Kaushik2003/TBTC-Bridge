import { NextRequest, NextResponse } from "next/server";
import { mintTokens } from "@/lib/simpleRelayer";

export async function POST(request: NextRequest) {
  try {
    const { userAddress, amount } = await request.json();

    if (!userAddress || !amount) {
      return NextResponse.json(
        { error: "Missing userAddress or amount" },
        { status: 400 }
      );
    }

    const result = await mintTokens(userAddress, amount);

    if (result.success) {
      return NextResponse.json({
        success: true,
        txHash: result.txHash,
      });
    } else {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }
  } catch (error) {
    console.error("API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
