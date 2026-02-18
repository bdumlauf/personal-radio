import { NextResponse } from "next/server";
import { getCreator } from "@/lib/auth";

export async function GET() {
  const creator = await getCreator();
  if (!creator) {
    return NextResponse.json({ creator: null }, { status: 401 });
  }
  return NextResponse.json({
    creator: {
      id: creator.id,
      display_name: creator.display_name,
      avatar_url: creator.avatar_url,
    },
  });
}
