import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const envPath = join(projectRoot, ".env");
const devVarsPath = join(projectRoot, ".dev.vars");
const templatePath = join(projectRoot, "wrangler.jsonc");
const outputPath = join(projectRoot, "wrangler.generated.jsonc");
const placeholder = "__D1_DATABASE_ID__";

function parseEnv(source) {
	const values = {};

	for (const rawLine of source.split(/\r?\n/u)) {
		const line = rawLine.trim();
		if (!line || line.startsWith("#")) continue;

		const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/u);
		if (!match) continue;

		const [, key, rawValue] = match;
		let value = rawValue.trim();
		if (
			(value.startsWith('"') && value.endsWith('"')) ||
			(value.startsWith("'") && value.endsWith("'"))
		) {
			value = value.slice(1, -1);
		}
		values[key] = value;
	}

	return values;
}

if (!existsSync(devVarsPath)) {
	writeFileSync(
		devVarsPath,
		"# Intentionally present so Wrangler does not expose config-only .env values to the Worker runtime.\n",
	);
}

const fileEnv = existsSync(envPath) ? parseEnv(readFileSync(envPath, "utf8")) : {};
const databaseId = (process.env.D1_DATABASE_ID ?? fileEnv.D1_DATABASE_ID)?.trim();

if (!databaseId) {
	throw new Error(
		"D1_DATABASE_ID가 없습니다. `.env.example`을 `.env`로 복사하고 자신의 D1 database_id를 입력하세요.",
	);
}

if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu.test(databaseId)) {
	throw new Error("D1_DATABASE_ID는 Cloudflare가 발급한 UUID 형식이어야 합니다.");
}

const template = readFileSync(templatePath, "utf8");
const occurrences = template.split(placeholder).length - 1;
if (occurrences !== 1) {
	throw new Error(`wrangler.jsonc에는 ${placeholder}가 정확히 한 번 있어야 합니다.`);
}

const generatedConfig = template.replace(placeholder, databaseId);
const temporaryPath = `${outputPath}.tmp`;
mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(temporaryPath, generatedConfig);
renameSync(temporaryPath, outputPath);
console.log("Generated wrangler.generated.jsonc from local environment settings.");
