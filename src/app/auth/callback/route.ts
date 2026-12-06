import { NextResponse, type NextRequest } from "next/server";
import { safeRedirectPath } from "@/lib/auth/redirect";
import {
  getUserRoleFromSupabase,
  resolvePostLoginRedirect,
} from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const rawNext = requestUrl.searchParams.get("next");
  const nextPath = safeRedirectPath(rawNext);

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const role = user
        ? await getUserRoleFromSupabase(supabase, user.id)
        : "student";
      const destination = resolvePostLoginRedirect(role, rawNext ?? nextPath);
      return NextResponse.redirect(new URL(destination, requestUrl.origin));
    }
  }

  return NextResponse.redirect(
    new URL("/masuk?error=confirmation", requestUrl.origin),
  );
}
