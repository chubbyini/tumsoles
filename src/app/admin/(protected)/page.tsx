import { SlipperInventoryList } from "@/components/admin/slipper-inventory-list";
import { getAdminSlippers } from "@/lib/catalogue-repository";

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage() {
  const slippers = await getAdminSlippers();

  return <SlipperInventoryList initialSlippers={slippers} />;
}
