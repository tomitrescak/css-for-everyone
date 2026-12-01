import { Suspense } from "react";
import { getLevelRouteParams } from "../../../../../level-route-params";
import EmbedScreen from "./embed-screen";

export const dynamicParams = true;

export function generateStaticParams() {
  return getLevelRouteParams();
}

export default async function WorldEmbedRoute({
  params,
}: PageProps<"/gem-runner/[locale]/[world]/[level]/embed">) {
  const { locale, world, level } = await params;
  return (
    <Suspense fallback={<main className="appLoading">Loading Gem Runner…</main>}>
      <EmbedScreen locale={locale} world={world} level={level} />
    </Suspense>
  );
}
