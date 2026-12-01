import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  isCampaignLevelUpdate,
  isCampaignPreferencesUpdate,
  isCampaignProgress,
  isCampaignUserState,
  type CampaignLevelUpdate,
  type CampaignPreferencesUpdate,
  type CampaignUserState,
} from "@/app/campaign-progress";

const STORE_FILE = path.join(process.cwd(), "demo-storage", "progress.json");
const MAX_SAVE_BYTES = 25_000_000;
let storeWriteQueue: Promise<void> = Promise.resolve();

function emptyCampaignState(): CampaignUserState {
  return { progress: {}, solutions: {} };
}

async function readStoredCampaignState(): Promise<CampaignUserState | null> {
  let saved: string;
  try {
    saved = await readFile(STORE_FILE, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return null;
    }
    throw error;
  }

  const stored: unknown = JSON.parse(saved);
  if (isCampaignUserState(stored)) return stored;
  if (isCampaignProgress(stored)) {
    return { progress: stored, solutions: {} };
  }
  throw new Error("Saved campaign state is invalid.");
}

function enqueueStoreOperation<T>(operation: () => Promise<T>): Promise<T> {
  const result = storeWriteQueue.then(operation);
  storeWriteQueue = result.then(
    () => undefined,
    () => undefined,
  );
  return result;
}

async function writeCampaignState(state: CampaignUserState): Promise<void> {
  const directory = path.dirname(STORE_FILE);
  const temporary = `${STORE_FILE}.${process.pid}.${Date.now()}.tmp`;
  await mkdir(directory, { recursive: true });
  await writeFile(temporary, `${JSON.stringify(state, null, 2)}\n`, "utf8");
  await rename(temporary, STORE_FILE);
}

function mergeAndWriteCampaignState(
  update: CampaignLevelUpdate | CampaignPreferencesUpdate,
): Promise<void> {
  return enqueueStoreOperation(async () => {
    const state = (await readStoredCampaignState()) ?? emptyCampaignState();
    const nextState: CampaignUserState = {
      ...state,
      progress: { ...state.progress },
      solutions: { ...state.solutions },
    };
    if ("preferences" in update) {
      nextState.preferences = update.preferences;
    } else {
      if (update.progress) {
        nextState.progress[update.levelId] = update.progress;
      }
      if (update.solution) {
        nextState.solutions[update.levelId] = update.solution;
      }
    }
    await writeCampaignState(nextState);
  });
}

export async function GET() {
  try {
    const state = await enqueueStoreOperation(async () => {
      const storedState = await readStoredCampaignState();
      if (storedState) return storedState;
      const initialState = emptyCampaignState();
      await writeCampaignState(initialState);
      return initialState;
    });
    return Response.json(state, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json(
      { error: "Could not read demo campaign state." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}

export async function POST(request: Request) {
  const body = await request.text();
  if (new TextEncoder().encode(body).byteLength > MAX_SAVE_BYTES) {
    return Response.json(
      { error: "Campaign level update exceeds the 25 MB limit." },
      { status: 413 },
    );
  }

  let payload: unknown;
  try {
    payload = JSON.parse(body);
  } catch {
    return Response.json(
      { error: "Campaign level update must be valid JSON." },
      { status: 400 },
    );
  }
  if (
    !isCampaignLevelUpdate(payload) &&
    !isCampaignPreferencesUpdate(payload)
  ) {
    return Response.json(
      {
        error:
          "Campaign update must include valid game preferences or identify one level with valid progress and/or a solution.",
      },
      { status: 400 },
    );
  }

  try {
    await mergeAndWriteCampaignState(payload);
  } catch {
    return Response.json(
      { error: "Could not save demo campaign state to disk." },
      { status: 500 },
    );
  }
  return Response.json(
    "levelId" in payload
      ? { ok: true, levelId: payload.levelId }
      : { ok: true },
    { headers: { "Cache-Control": "no-store" } },
  );
}
