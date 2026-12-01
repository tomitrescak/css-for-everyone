import { createPublicLevel, isSafeLevelSegment, readPublicLevels } from "@/app/public-level-store";
import type { CampaignLevel } from "@/app/level-types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isSafeLevelSegment(locale)) return Response.json({ error: "Invalid locale." }, { status: 400 });
  try {
    return Response.json({ levels: await readPublicLevels(locale) }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Could not read public levels." }, { status: 500 });
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isSafeLevelSegment(locale)) return Response.json({ error: "Invalid locale." }, { status: 400 });
  try {
    const bodyText = await request.text();
    if (bodyText.length > 25_000_000) return Response.json({ error: "The level is larger than the 25 MB limit." }, { status: 413 });
    const body = JSON.parse(bodyText) as { worldId?: string; level?: CampaignLevel };
    const worldId = body.worldId;
    const level = body.level;
    if (!worldId || !isSafeLevelSegment(worldId) || !level
      || !/^[0-9]{2}-[0-9]{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(level.levelId)
      || level.worldId !== worldId || typeof level.title !== "string" || !level.title.trim()
      || typeof level.shortDescription !== "string" || !level.shortDescription.trim()
      || typeof level.objectiveHtml !== "string" || typeof level.tutorialHtml !== "string"
      || !level.initial || !level.solution || !level.options
      || typeof level.initial.html !== "string" || typeof level.initial.css !== "string"
      || typeof level.solution.html !== "string" || typeof level.solution.css !== "string") {
      return Response.json({ error: "The new level definition is invalid." }, { status: 400 });
    }

    level.worldId = worldId;
    await createPublicLevel(locale, worldId, level);
    return Response.json({ ok: true, levelId: level.levelId }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "EEXIST") {
      return Response.json({ error: "That level ID already exists in this world." }, { status: 409 });
    }
    const message = error instanceof Error ? error.message : "Could not create the public level files.";
    const status = message.includes("already in use") ? 409 : 500;
    return Response.json({ error: message }, { status });
  }
}
