import type { CampaignLevel } from "./level-types";

export type EditableLevel = Omit<CampaignLevel, "objectiveHtml" | "tutorialHtml"> & {
	presentations: { objective: string[]; tutorial: string[] };
};

export function toEditableLevel(level: CampaignLevel): EditableLevel {
	const { objectiveHtml, tutorialHtml, ...rest } = level;
	return {
		...rest,
		presentations: {
			objective: splitPresentationSlides(objectiveHtml),
			tutorial: splitPresentationSlides(tutorialHtml),
		},
	};
}

export function toCampaignLevel(level: EditableLevel): CampaignLevel {
	const { presentations, ...rest } = level;
	return {
		...rest,
		objectiveHtml: joinPresentationSlides(presentations.objective),
		tutorialHtml: joinPresentationSlides(presentations.tutorial),
	};
}

export function splitPresentationSlides(source: string) {
	const slides: string[] = [];
	const lines = source.replace(/\r\n?/g, "\n").split("\n");
	let current: string[] = [];
	let fence: string | null = null;
	for (const line of lines) {
		const marker = line.match(/^\s*(`{3,}|~{3,})/);
		if (marker) {
			if (!fence) fence = marker[1][0];
			else if (marker[1][0] === fence) fence = null;
		}
		if (!fence && /^\s*---\s*$/.test(line)) {
			slides.push(current.join("\n"));
			current = [];
		} else current.push(line);
	}
	slides.push(current.join("\n"));
	return slides;
}

export function joinPresentationSlides(slides: string[]) {
	return slides.join("\n---\n");
}
