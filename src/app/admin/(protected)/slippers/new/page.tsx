import { SlipperForm } from "@/components/admin/slipper-form";
import { getAllColours } from "@/lib/catalogue-repository";

export const dynamic = "force-dynamic";

export default async function NewSlipperPage() {
  const colours = await getAllColours();

  return <SlipperForm availableColours={colours} />;
}
