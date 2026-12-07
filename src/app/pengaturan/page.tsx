import { SettingsForm } from "@/components/pengaturan/SettingsForm";

export const metadata = { title: "Pengaturan" };

export default function Page() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Pengaturan</h1>
      <SettingsForm />
    </div>
  );
}
