import { notFound } from "next/navigation";
import { SlipperForm } from "@/components/admin/slipper-form";
import { getAllColours, getSlipperById } from "@/lib/catalogue-repository";

export const dynamic = "force-dynamic";

export default async function EditSlipperPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [slipper, colours] = await Promise.all([
    getSlipperById(id),
    getAllColours(),
  ]);

  if (!slipper) {
    notFound();
  }

  return <SlipperForm initialSlipper={slipper} availableColours={colours} />;
}
