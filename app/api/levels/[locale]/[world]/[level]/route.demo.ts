import { deletePublicLevel, isSafeLevelSegment, readPublicLevel, renamePublicLevel, writePublicLevel } from "@/app/public-level-store";
import type { CampaignLevel } from "@/app/level-types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteParams = { locale: string; world: string; level: string };

export async function GET(_request: Request, { params }: { params: Promise<RouteParams> }) {
  const { locale, world, level } = await params;
  if (![locale, world, level].every(isSafeLevelSegment)) return Response.json({ error: "Invalid level path." }, { status: 400 });
  try {
    const publicLevel = await readPublicLevel(locale, world, level);
    return publicLevel
      ? Response.json(publicLevel, { headers: { "Cache-Control": "no-store" } })
      : Response.json({ error: "The level is not registered in the public campaign." }, { status: 404 });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Could not read the public level." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<RouteParams> }) {
  const { locale, world, level } = await params;
  if (![locale, world, level].every(isSafeLevelSegment)) return Response.json({ error: "Invalid level path." }, { status: 400 });
  try {
    if (!await readPublicLevel(locale, world, level)) {
      return Response.json({ error: "The level is not registered in the public campaign." }, { status: 404 });
    }
    await deletePublicLevel(level);
    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Could not delete the level." }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<RouteParams> }) {
  const { locale, world, level } = await params;
  if (![locale, world, level].every(isSafeLevelSegment)) return Response.json({ error: "Invalid level path." }, { status: 400 });
  try {
    const body = await request.text();
    if (body.length > 25_000_000) return Response.json({ error: "The level is larger than the 25 MB limit." }, { status: 413 });
    const saved = JSON.parse(body) as CampaignLevel;
    if (!saved || typeof saved.levelId !== "string" || !isSafeLevelSegment(saved.levelId) || typeof saved.title !== "string"
      || typeof saved.shortDescription !== "string" || typeof saved.objectiveHtml !== "string"
      || typeof saved.tutorialHtml !== "string" || !saved.initial || !saved.solution || !saved.options
      || typeof saved.initial.html !== "string" || typeof saved.initial.css !== "string"
      || (saved.systemCss !== undefined && typeof saved.systemCss !== "string")
      || typeof saved.solution.html !== "string" || typeof saved.solution.css !== "string") {
      return Response.json({ error: "The level definition is invalid or does not match this route." }, { status: 400 });
    }
    const source = saved.source ?? { solutionHtml: "solution.html", solutionCss: "solution.css" };
    if (!((source.solutionHtml === "index.html" || source.solutionHtml === "solution.html")
      && (source.solutionCss === "index.css" || source.solutionCss === "solution.css"))) {
      return Response.json({ error: "The solution source must use the initial file or the standard solution file." }, { status: 400 });
    }
    if (!await readPublicLevel(locale, world, level)) {
      return Response.json({ error: "The level is not registered in the public campaign." }, { status: 404 });
    }
    saved.source = source;
    saved.worldId = world;
    if (saved.levelId === level) await writePublicLevel(locale, world, saved);
    else await renamePublicLevel(locale, world, level, saved);
    return Response.json({ ok: true, levelId: saved.levelId }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save the public level files.";
    return Response.json({ error: message }, { status: message.includes("already in use") ? 409 : 500 });
  }
}
