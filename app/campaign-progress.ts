import type { LevelCodeVersion } from "./level-types";

export type LevelProgress = {
  attempts: number;
  bestScore: number;
  latestScore: number;
  completedAt: string;
};

export type CampaignProgress = Record<string, LevelProgress>;
export type CampaignSolutions = Record<string, LevelCodeVersion>;
export const GAME_SPEED_OPTIONS = [
  { label: "Very Slow", value: 0.25 },
  { label: "Slow", value: 0.5 },
  { label: "Normal", value: 1 },
  { label: "Faster", value: 1.5 },
  { label: "Fast", value: 2 },
  { label: "Very Fast", value: 4 },
  { label: "Blazing", value: 8 },
] as const;
export type GameSpeed = (typeof GAME_SPEED_OPTIONS)[number]["value"];
export type PlayerPreferences = {
  name: string;
  showTutorials: boolean;
  gameSpeed?: GameSpeed;
};
export const DEFAULT_PLAYER_PREFERENCES: PlayerPreferences = {
  name: "",
  showTutorials: true,
  gameSpeed: 1,
};
export const PLAYER_PREFERENCES_KEY = "gem-runner-player-preferences-v1";
export type CampaignUserState = {
  progress: CampaignProgress;
  solutions: CampaignSolutions;
  preferences?: PlayerPreferences;
};
export type CampaignPreferencesUpdate = { preferences: PlayerPreferences };
export type CampaignLevelUpdate = {
  levelId: string;
  progress?: LevelProgress;
  solution?: LevelCodeVersion;
};

const STORE_URL_SESSION_KEY = "gem-runner-progress-store-url-v1";
const CAMPAIGN_STATE_STORAGE_PREFIX = "gem-runner-user-state-v1:";
const LEGACY_PROGRESS_STORAGE_PREFIX = "gem-runner-progress-v1:";
const REMOTE_SAVE_DELAY = 400;
const campaignStateCache = new Map<string, CampaignUserState>();
const remoteSaveTimers = new Map<string, number>();
const pendingRemoteUpdates = new Map<
  string,
  Map<string, CampaignLevelUpdate>
>();
let configuredStoreUrl: string | null | undefined;

export function isCampaignProgress(value: unknown): value is CampaignProgress {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  return Object.entries(value).every(([levelId, entry]) => {
    if (
      !/^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/.test(levelId) ||
      !entry ||
      typeof entry !== "object"
    )
      return false;
    const saved = entry as Record<string, unknown>;
    return (
      Number.isFinite(saved.attempts) &&
      Number.isFinite(saved.bestScore) &&
      Number.isFinite(saved.latestScore) &&
      typeof saved.completedAt === "string"
    );
  });
}

function isCampaignSolutions(value: unknown): value is CampaignSolutions {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  return Object.entries(value).every(
    ([levelId, solution]) =>
      /^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/.test(levelId) &&
      !!solution &&
      typeof solution === "object" &&
      typeof (solution as Record<string, unknown>).html === "string" &&
      typeof (solution as Record<string, unknown>).css === "string",
  );
}

export function isCampaignUserState(
  value: unknown,
): value is CampaignUserState {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const state = value as Record<string, unknown>;
  return (
    isCampaignProgress(state.progress) &&
    isCampaignSolutions(state.solutions) &&
    (!Object.hasOwn(state, "preferences") ||
      isPlayerPreferences(state.preferences))
  );
}

export function isPlayerPreferences(
  value: unknown,
): value is PlayerPreferences {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const preferences = value as Record<string, unknown>;
  return (
    typeof preferences.name === "string" &&
    typeof preferences.showTutorials === "boolean" &&
    (!Object.hasOwn(preferences, "gameSpeed") ||
      isGameSpeed(preferences.gameSpeed)) &&
    Object.keys(preferences).every(
      (key) => key === "name" || key === "showTutorials" || key === "gameSpeed",
    )
  );
}

export function isGameSpeed(value: unknown): value is GameSpeed {
  return GAME_SPEED_OPTIONS.some((option) => option.value === value);
}

export function isCampaignPreferencesUpdate(
  value: unknown,
): value is CampaignPreferencesUpdate {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const update = value as Record<string, unknown>;
  return (
    Object.keys(update).length === 1 && isPlayerPreferences(update.preferences)
  );
}

export function isCampaignLevelUpdate(
  value: unknown,
): value is CampaignLevelUpdate {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const update = value as Record<string, unknown>;
  if (
    typeof update.levelId !== "string" ||
    !/^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/.test(update.levelId)
  ) {
    return false;
  }
  const hasProgress = Object.hasOwn(update, "progress");
  const hasSolution = Object.hasOwn(update, "solution");
  return (
    !Object.hasOwn(update, "preferences") &&
    (hasProgress || hasSolution) &&
    (!hasProgress ||
      isCampaignProgress({ [update.levelId]: update.progress })) &&
    (!hasSolution || isCampaignSolutions({ [update.levelId]: update.solution }))
  );
}

function emptyCampaignState(): CampaignUserState {
  return { progress: {}, solutions: {} };
}

function dispatchProgressChanged(locale: string) {
  window.dispatchEvent(
    new CustomEvent("gem-runner-progress", { detail: { locale } }),
  );
}

function readSessionEndpoint(key: string) {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeEndpoint(value: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value, window.location.href);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.href
      : null;
  } catch {
    return null;
  }
}

/** Keep explicitly supplied endpoints for the rest of this browser tab's session. */
export function captureProgressStore(search: string) {
  const params = new URLSearchParams(search);
  if (!params.has("store")) return;
  const storeUrl = params.get("store") || null;
  if (configuredStoreUrl !== storeUrl) {
    campaignStateCache.clear();
    for (const timer of remoteSaveTimers.values()) window.clearTimeout(timer);
    remoteSaveTimers.clear();
    pendingRemoteUpdates.clear();
  }
  configuredStoreUrl = storeUrl;
  try {
    if (storeUrl)
      window.sessionStorage.setItem(STORE_URL_SESSION_KEY, storeUrl);
    else window.sessionStorage.removeItem(STORE_URL_SESSION_KEY);
  } catch {
    // The in-memory URL still keeps this tab on the configured remote store.
  }
}

export function progressStorageKey(locale: string) {
  return `${LEGACY_PROGRESS_STORAGE_PREFIX}${locale}`;
}

export function campaignStateStorageKey(locale: string) {
  return `${CAMPAIGN_STATE_STORAGE_PREFIX}${locale}`;
}

function readLocalCampaignState(locale: string): CampaignUserState {
  try {
    const stored = window.localStorage.getItem(campaignStateStorageKey(locale));
    if (stored) {
      const state: unknown = JSON.parse(stored);
      if (isCampaignUserState(state)) return state;
    }
    const legacy = JSON.parse(
      window.localStorage.getItem(progressStorageKey(locale)) ?? "{}",
    );
    return isCampaignProgress(legacy)
      ? { progress: legacy, solutions: {} }
      : emptyCampaignState();
  } catch {
    return emptyCampaignState();
  }
}

function remoteStore() {
  const storedUrl =
    configuredStoreUrl ?? readSessionEndpoint(STORE_URL_SESSION_KEY);
  return {
    configured: storedUrl !== null && storedUrl !== undefined,
    url: safeEndpoint(storedUrl ?? null),
  };
}

function readCampaignState(locale: string): CampaignUserState {
  const remote = remoteStore();
  if (remote.configured)
    return campaignStateCache.get(locale) ?? emptyCampaignState();
  return readLocalCampaignState(locale);
}

export function readCampaignProgress(locale: string): CampaignProgress {
  return readCampaignState(locale).progress;
}

export function readCampaignSolution(
  locale: string,
  levelId: string,
): LevelCodeVersion | undefined {
  return readCampaignState(locale).solutions[levelId];
}

export function readPlayerPreferences(
  locale = "en-US",
): PlayerPreferences | null {
  const preferences = readCampaignState(locale).preferences;
  if (preferences) return preferences;
  if (remoteStore().configured) return null;
  try {
    const stored = window.localStorage.getItem(PLAYER_PREFERENCES_KEY);
    if (stored === null) return null;
    const parsed: unknown = JSON.parse(stored);
    if (isPlayerPreferences(parsed)) return parsed;
    console.error("Saved Gem Runner player preferences are invalid.");
  } catch (error) {
    console.error("Could not read saved Gem Runner player preferences.", error);
  }
  return null;
}

export async function persistPlayerPreferences(
  preferences: PlayerPreferences,
  locale = "en-US",
): Promise<void> {
  const state = { ...readCampaignState(locale), preferences };
  const remote = remoteStore();
  if (remote.configured) {
    if (!remote.url)
      throw new Error("The configured Gem Runner store URL is invalid.");
    const response = await fetch(remote.url, {
      method: "POST",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ preferences }),
    });
    if (!response.ok)
      throw new Error(`Player preferences save failed (${response.status}).`);
    const current = campaignStateCache.get(locale) ?? state;
    campaignStateCache.set(locale, { ...current, preferences });
    return;
  }
  window.localStorage.setItem(
    campaignStateStorageKey(locale),
    JSON.stringify(state),
  );
  campaignStateCache.set(locale, state);
}

function queueRemoteSave(locale: string, update: CampaignLevelUpdate) {
  const remote = remoteStore();
  if (!remote.url) {
    console.error(
      "The configured Gem Runner store URL is invalid; campaign state was not saved.",
    );
    return;
  }
  const pending =
    pendingRemoteUpdates.get(locale) ?? new Map<string, CampaignLevelUpdate>();
  const previous = pending.get(update.levelId) ?? { levelId: update.levelId };
  pending.set(update.levelId, { ...previous, ...update });
  pendingRemoteUpdates.set(locale, pending);

  const currentTimer = remoteSaveTimers.get(locale);
  if (currentTimer !== undefined) window.clearTimeout(currentTimer);
  const url = remote.url;
  const timer = window.setTimeout(() => {
    remoteSaveTimers.delete(locale);
    const updates = pendingRemoteUpdates.get(locale);
    pendingRemoteUpdates.delete(locale);
    if (!updates) return;
    void Promise.all(
      [...updates.values()].map(async (levelUpdate) => {
        const response = await fetch(url, {
          method: "POST",
          cache: "no-store",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(levelUpdate),
        });
        if (!response.ok)
          throw new Error(
            `Campaign state save failed for ${levelUpdate.levelId} (${response.status}).`,
          );
      }),
    ).catch((error: unknown) => {
      console.error(
        "Could not save Gem Runner campaign state to the configured store.",
        error,
      );
    });
  }, REMOTE_SAVE_DELAY);
  remoteSaveTimers.set(locale, timer);
}

function persistCampaignState(
  locale: string,
  state: CampaignUserState,
  update: CampaignLevelUpdate,
  notifyProgress = false,
) {
  campaignStateCache.set(locale, state);
  if (notifyProgress) dispatchProgressChanged(locale);
  if (remoteStore().configured) {
    queueRemoteSave(locale, update);
    return;
  }
  window.localStorage.setItem(
    campaignStateStorageKey(locale),
    JSON.stringify(state),
  );
}

export async function loadCampaignState(
  locale: string,
): Promise<CampaignUserState> {
  const remote = remoteStore();
  if (!remote.configured) {
    const state = readLocalCampaignState(locale);
    campaignStateCache.set(locale, state);
    return state;
  }
  if (!remote.url)
    throw new Error("The configured Gem Runner store URL is invalid.");

  const response = await fetch(remote.url, {
    method: "GET",
    cache: "no-store",
    headers: { Accept: "application/json" },
  });
  if (!response.ok)
    throw new Error(`Campaign state load failed (${response.status}).`);
  const payload: unknown = await response.json();
  const state = isCampaignUserState(payload)
    ? payload
    : isCampaignProgress(payload)
      ? { progress: payload, solutions: {} }
      : null;
  if (!state)
    throw new Error(
      "The campaign store response must contain valid progress and solutions.",
    );
  campaignStateCache.set(locale, state);
  dispatchProgressChanged(locale);
  return state;
}

export function recordLevelProgress(
  locale: string,
  levelId: string,
  score: number,
) {
  const state = readCampaignState(locale);
  const progress = { ...state.progress };
  const previous = progress[levelId];
  const levelProgress = {
    attempts: (previous?.attempts ?? 0) + 1,
    bestScore: Math.max(previous?.bestScore ?? 0, Math.round(score)),
    latestScore: Math.round(score),
    completedAt: new Date().toISOString(),
  };
  progress[levelId] = levelProgress;
  persistCampaignState(
    locale,
    { ...state, progress },
    { levelId, progress: levelProgress },
    true,
  );
}

export function saveCampaignSolution(
  locale: string,
  levelId: string,
  solution: LevelCodeVersion,
) {
  const state = readCampaignState(locale);
  persistCampaignState(
    locale,
    {
      ...state,
      solutions: { ...state.solutions, [levelId]: solution },
    },
    { levelId, solution },
  );
}
