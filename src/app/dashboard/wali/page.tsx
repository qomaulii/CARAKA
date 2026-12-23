import { redirect } from "next/navigation";

export default function LegacyGuardianProfilePage() {
  redirect("/dashboard/pengaturan/wali");
}
