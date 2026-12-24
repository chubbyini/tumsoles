import { ColourManager } from "@/components/admin/colour-manager";
import { getAllColours } from "@/lib/catalogue-repository";

export const dynamic = "force-dynamic";

export default async function AdminColoursPage() {
  const colours = await getAllColours();

  return <ColourManager initialColours={colours} />;
}
