"use client";

import dynamic from "next/dynamic";
import type { ComponentProps } from "react";
import { useMemo } from "react";
import { findRestrictionIssues } from "./game-rules";
import {
	type CampaignLevel,
	type LevelRestrictions,
	normalizeLevelRestrictions,
} from "./level-types";

const MonacoCode = dynamic(() => import("./monaco-code"), {
	ssr: false,
	loading: () => <div>Loading Monaco…</div>,
});

type RestrictedCodeEditorProps = Omit<
	ComponentProps<typeof MonacoCode>,
	"diagnostics"
> & {
	restrictions: Pick<LevelRestrictions, "forbiddenSelectors" | "forbiddenProperties"> &
		Partial<LevelRestrictions>;
	// Skip restriction checks, e.g. for system CSS that learners never write.
	unchecked?: boolean;
};

// Monaco editor that underlines code breaking the level's forbidden selectors and
// properties. Markers refresh whenever the code or the restrictions change.
export default function RestrictedCodeEditor({
	restrictions,
	unchecked = false,
	...editorProps
}: RestrictedCodeEditorProps) {
	const { value, language } = editorProps;
	const restrictionKey = JSON.stringify([
		restrictions.forbiddenSelectors,
		restrictions.forbiddenProperties,
		restrictions.allowedSelectors,
		restrictions.allowedProperties,
	]);
	// biome-ignore lint/correctness/useExhaustiveDependencies: restrictionKey tracks restriction contents
	const diagnostics = useMemo(() => {
		if (unchecked || (language !== "css" && language !== "html")) return [];
		const level = {
			restrictions: normalizeLevelRestrictions(restrictions),
		} as CampaignLevel;
		return findRestrictionIssues(level, {
			html: language === "html" ? value : "",
			css: language === "css" ? value : "",
		})
			.filter((issue) => issue.language === language)
			.flatMap((issue) =>
				issue.ranges.map(({ start, end }) => ({
					message: issue.message,
					start,
					end,
				})),
			);
	}, [restrictionKey, value, language, unchecked]);
	return <MonacoCode {...editorProps} diagnostics={diagnostics} />;
}
