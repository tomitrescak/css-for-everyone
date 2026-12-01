"use client";

import { useSearchParams } from "next/navigation";
import HomePage, { type WorldEmbedOptions } from "../../../../../page";

function boundedNumber(
  value: string | null,
  fallback: number,
  minimum: number,
  maximum: number,
) {
  const parsed = value === null ? fallback : Number(value);
  return Number.isFinite(parsed)
    ? Math.min(maximum, Math.max(minimum, parsed))
    : fallback;
}

export default function EmbedScreen({
  locale,
  world,
  level,
}: {
  locale: string;
  world: string;
  level: string;
}) {
  const searchParams = useSearchParams();
  const embedOptions: WorldEmbedOptions = {
    speed: boundedNumber(searchParams.get("speed"), 1, 0.1, 5),
    delay: boundedNumber(searchParams.get("delay"), 2500, 0, 60000),
    version:
      searchParams.get("version") === "solution" ? "solution" : "initial",
  };
  return (
    <HomePage
      locale={locale}
      world={world}
      levelId={level}
      embedOptions={embedOptions}
    />
  );
}
