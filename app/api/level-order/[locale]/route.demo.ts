import { readPublicIndex, writePublicIndex } from "@/app/public-level-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type OrderedLevel = { id: string; name: string; shortDescription: string };
type WorldOrder = { id: string; levels: OrderedLevel[] };

export async function PUT(request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!/^[A-Za-z]{2,3}-[A-Za-z]{2,4}$/.test(locale)) {
    return Response.json({ error: "Invalid locale." }, { status: 400 });
  }

  try {
    const body = await request.json() as { worlds?: WorldOrder[] };
    if (!Array.isArray(body.worlds)) return Response.json({ error: "A world order is required." }, { status: 400 });
    if (body.worlds.some((world) => !world || typeof world.id !== "string" || !Array.isArray(world.levels)
      || world.levels.some((level) => !level || typeof level.id !== "string" || typeof level.name !== "string" || typeof level.shortDescription !== "string"))) {
      return Response.json({ error: "Worlds and levels must include valid IDs, names, and descriptions." }, { status: 400 });
    }

    const original = await readPublicIndex(locale);

    const knownWorldIds = new Set(original.worlds.map((world) => world.id));
    const providedWorldIds = body.worlds.map((world) => world?.id);
    if (providedWorldIds.length !== knownWorldIds.size || new Set(providedWorldIds).size !== providedWorldIds.length
      || providedWorldIds.some((id) => !knownWorldIds.has(id))) {
      return Response.json({ error: "The requested order must include every existing world exactly once." }, { status: 400 });
    }

    const levelById = new Map(original.worlds.flatMap((world) => world.levels.map((level) => [level.id, level] as const)));
    const requestedLevels = body.worlds.flatMap((world) => world.levels.map((level) => ({ ...level, worldId: world.id })));
    const requestedIds = requestedLevels.map((level) => level.id);
    if (new Set(requestedIds).size !== requestedIds.length || requestedIds.some((id) => !/^[0-9]{2}-[0-9]{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))) {
      return Response.json({ error: "Each level must have a unique XX-YY-ID format." }, { status: 400 });
    }

    const omittedIds = [...levelById.keys()].filter((id) => !requestedIds.includes(id));
    if (omittedIds.length) return Response.json({ error: "The requested order must include every existing level." }, { status: 400 });
    for (const level of requestedLevels) {
      if (!level.name.trim() || !level.shortDescription.trim()) return Response.json({ error: `Level ${level.id} needs a name and short description.` }, { status: 400 });
    }

    const orderByWorld = new Map(body.worlds.map((world) => [world.id, world.levels]));
    const worlds = original.worlds.map((world) => ({
      ...world,
      levels: (orderByWorld.get(world.id) ?? []).map((level) => {
        const previous = levelById.get(level.id);
        if (!previous) return { id: level.id, name: level.name, shortDescription: level.shortDescription };
        return { ...previous, name: level.name, shortDescription: level.shortDescription };
      }),
    }));
    await writePublicIndex(locale, { ...original, worlds });
    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Could not save level order." }, { status: 500 });
  }
}
