import type { CreateNotePayload } from "../shared/note";

export const NICKNAME_MAX_LENGTH = 24;
export const MESSAGE_MAX_LENGTH = 360;

export interface ValidatedNoteInput {
	nickname: string;
	message: string;
}

export class NoteValidationError extends Error {}

const fallbackConcepts = [
	"감사",
	"성장",
	"용기",
	"영감",
	"배움",
	"도전",
	"응원",
	"열정",
	"기회",
	"추억",
	"에이전트",
	"미래",
	"동료",
	"함께",
	"행복",
	"시작",
] as const;

const stopWords = new Set([
	"강사님",
	"선생님",
	"정말",
	"너무",
	"많이",
	"항상",
	"동안",
	"덕분에",
	"그리고",
	"하지만",
	"저희",
	"제가",
	"우리",
	"이번",
]);

export function validateNotePayload(
	payload: Partial<CreateNotePayload>,
	now = Date.now(),
): ValidatedNoteInput {
	if (payload.website) {
		throw new NoteValidationError("요청을 처리할 수 없습니다.");
	}

	if (typeof payload.startedAt !== "number") {
		throw new NoteValidationError("작성 화면을 다시 열어 주세요.");
	}

	const elapsed = now - payload.startedAt;
	if (elapsed < 1_000 || elapsed > 24 * 60 * 60 * 1_000) {
		throw new NoteValidationError("잠시 후 다시 작성해 주세요.");
	}

	const nickname = normalizeSingleLine(payload.nickname);
	const message = normalizeMessage(payload.message);

	if (!nickname) {
		throw new NoteValidationError("닉네임을 입력해 주세요.");
	}
	if (Array.from(nickname).length > NICKNAME_MAX_LENGTH) {
		throw new NoteValidationError(
			`닉네임은 ${NICKNAME_MAX_LENGTH}자 이하로 적어 주세요.`,
		);
	}
	if (!message) {
		throw new NoteValidationError("함께한 모두에게 전할 말을 적어 주세요.");
	}
	if (Array.from(message).length > MESSAGE_MAX_LENGTH) {
		throw new NoteValidationError(`메시지는 ${MESSAGE_MAX_LENGTH}자 이하로 적어 주세요.`);
	}

	return { nickname, message };
}

export function normalizeAiKeyword(raw: string | undefined): string | null {
	if (!raw) return null;

	const candidate = raw
		.replace(/```(?:json)?|```/gi, "")
		.trim()
		.replace(/^(키워드|keyword)\s*[-=:]?\s*/i, "")
		.replace(/^[\s"'`([{<]+|[\s"'`\])}>.,!?;:]+$/g, "")
		.split(/[\n,/:|]/)[0]
		?.replace(/[^\p{L}\p{N}\s-]/gu, "")
		.trim();

	if (!candidate) return null;

	const compact = candidate.split(/\s+/).slice(0, 2).join(" ");
	if (/^(한국어)?키워드$/i.test(compact)) return null;
	const knownConcept = fallbackConcepts.find((concept) => compact.includes(concept));
	return knownConcept ?? (Array.from(compact).slice(0, 16).join("") || null);
}

export function extractFallbackKeyword(message: string): string {
	const matchedConcept = fallbackConcepts.find((concept) => message.includes(concept));
	if (matchedConcept) return matchedConcept;

	const candidates = message
		.match(/[\p{L}\p{N}]{2,}/gu)
		?.map((word) => word.replace(/(드립니다|습니다|했어요|해요|세요|이에요|예요)$/u, ""))
		.filter((word) => word.length >= 2 && !stopWords.has(word));

	const longest = candidates?.sort(
		(left, right) => Array.from(right).length - Array.from(left).length,
	)[0];

	return Array.from(longest ?? "마음")
		.slice(0, 12)
		.join("");
}

export function createFallbackStamp(keyword: string): {
	imageData: string;
	imageMime: "image/svg+xml";
} {
	const escapedKeyword = escapeXml(keyword);
	const emoji = getFallbackEmoji(keyword);
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="${escapedKeyword}">
  <defs>
    <filter id="shadow" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="12" stdDeviation="9" flood-color="#40372c" flood-opacity=".22"/></filter>
  </defs>
  <text x="256" y="370" text-anchor="middle" font-family="Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif" font-size="330" fill="#f6c744" stroke="#fff" stroke-width="24" paint-order="stroke fill" filter="url(#shadow)">${emoji}</text>
</svg>`;

	return {
		imageData: bytesToBase64(new TextEncoder().encode(svg)),
		imageMime: "image/svg+xml",
	};
}

function normalizeSingleLine(value: unknown): string {
	if (typeof value !== "string") return "";
	return replaceControlCharacters(value, " ", false).replace(/\s+/g, " ").trim();
}

function normalizeMessage(value: unknown): string {
	if (typeof value !== "string") return "";
	return replaceControlCharacters(value.replace(/\r\n?/g, "\n"), "", true)
		.replace(/[ \t]+/g, " ")
		.replace(/\n{3,}/g, "\n\n")
		.trim();
}

function replaceControlCharacters(
	value: string,
	replacement: string,
	preserveLineBreaks: boolean,
): string {
	return Array.from(value, (character) => {
		const codePoint = character.codePointAt(0) ?? 0;
		if (preserveLineBreaks && codePoint === 10) return character;
		return codePoint <= 31 || codePoint === 127 ? replacement : character;
	}).join("");
}

function getFallbackEmoji(keyword: string): string {
	if (/(짬뽕|라면|먹)/u.test(keyword)) return "🍜";
	if (keyword.includes("커피")) return "☕";
	if (/(최고|응원)/u.test(keyword)) return keyword.includes("응원") ? "📣" : "👍";
	if (/(졸립|졸리|졸음|피곤)/u.test(keyword)) return "😴";
	if (/(수료|졸업)/u.test(keyword)) return "🎓";
	if (/(성공|도전)/u.test(keyword)) return "🏆";
	if (/(감사|고마|고생|수고)/u.test(keyword)) return "💐";
	if (/(성장|시작)/u.test(keyword)) return "🌱";
	if (/(사랑|행복|함께|동료)/u.test(keyword)) return "❤️";
	if (/(배움|영감)/u.test(keyword)) return "📚";
	if (keyword.includes("열정")) return "🔥";
	if (keyword.includes("미래")) return "🔭";

	const genericEmoji = ["💌", "✈️", "🏅", "💬"] as const;
	const index = Array.from(keyword).reduce(
		(total, character) => total + (character.codePointAt(0) ?? 0),
		0,
	);
	return genericEmoji[index % genericEmoji.length] ?? genericEmoji[0];
}

function escapeXml(value: string): string {
	return value.replace(/[<>&"']/g, (character) => {
		const entities: Record<string, string> = {
			"<": "&lt;",
			">": "&gt;",
			"&": "&amp;",
			'"': "&quot;",
			"'": "&apos;",
		};
		return entities[character] ?? character;
	});
}

function bytesToBase64(bytes: Uint8Array): string {
	let binary = "";
	for (const byte of bytes) binary += String.fromCharCode(byte);
	return btoa(binary);
}
