import HomePage from "../../../../page";
import { getLevelRouteParams } from "../../../../level-route-params";

export const dynamicParams = true;

export function generateStaticParams() {
  return getLevelRouteParams();
}

export default async function GameLevelRoute({ params }: PageProps<"/gem-runner/[locale]/[world]/[level]">) {
  const { locale, world, level } = await params;
  return <HomePage locale={locale} world={world} levelId={level} />;
}
