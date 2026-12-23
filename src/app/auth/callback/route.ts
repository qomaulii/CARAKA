import { NextResponse, type NextRequest } from "next/server";
import { safeRedirectPath } from "@/lib/auth/redirect";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const rawNext = requestUrl.searchParams.get("next");
  const nextPath = safeRedirectPath(rawNext, "/dashboard");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        // PERUBAHAN: Setelah email dikonfirmasi, pengguna tetap diminta masuk secara manual.
        await supabase.auth.signOut();
        const destination = `/masuk?registered=1&next=${encodeURIComponent(nextPath)}`;
        return NextResponse.redirect(new URL(destination, requestUrl.origin));
      }
    }
  }

  return NextResponse.redirect(
    new URL("/masuk?error=confirmation", requestUrl.origin),
  );
}
