import { SettingsForm } from "@/components/admin/settings-form";
import { getStoreSettings } from "@/lib/catalogue-repository";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await getStoreSettings();

  return <SettingsForm initialSettings={settings} />;
}
