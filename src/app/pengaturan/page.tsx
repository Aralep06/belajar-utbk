import { SettingsForm } from "@/components/pengaturan/SettingsForm";
import { AccountCard } from "@/auth/components/AccountCard";

export const metadata = { title: "Pengaturan" };

export default function Page() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Pengaturan</h1>
      <div className="max-w-2xl">
        <AccountCard />
      </div>
      <SettingsForm />
    </div>
  );
}
