import { readFile } from "node:fs/promises";
import path from "node:path";

export async function GET() {
	const directory = path.join(process.cwd(), "node_modules/reveal.js/dist");
	const styles = await Promise.all([
		readFile(path.join(directory, "reveal.css"), "utf8"),
		readFile(path.join(directory, "theme/black.css"), "utf8"),
	]);
	// Theme variables must be defined inside the shadow tree, not on the app root.
	return new Response(
		styles.join("\n").replaceAll(":root", ".presentationIsolation"),
		{
			headers: {
				"Content-Type": "text/css; charset=utf-8",
				"Cache-Control": "public, max-age=0, must-revalidate",
			},
		},
	);
}
