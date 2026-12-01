import AdminPage from "../../../../page.demo";
import { getLevelRouteParams } from "../../../../../level-route-params";

export const dynamicParams = true;

export function generateStaticParams() {
  return getLevelRouteParams();
}

export default async function AdminLevelRoute({
  params,
}: {
  params: Promise<{ locale: string; world: string; level: string }>;
}) {
  const { locale, world, level } = await params;
  return <AdminPage locale={locale} world={world} levelId={level} />;
}
