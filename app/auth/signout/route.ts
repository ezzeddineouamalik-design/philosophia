import { supabase } from "@/lib/supabase";
import { NextResponse } from "next/server";
export async function POST(req: Request) {
  await supabase().auth.signOut();
  return NextResponse.redirect(new URL("/", req.url), 303);
}
