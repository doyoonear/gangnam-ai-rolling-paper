import { describe, expect, it } from "vitest";
import {
	buildImagePrompt,
	findKnownImageConcept,
	getFallbackVisualSubject,
	normalizeVisualSubject,
} from "../src/worker/ai-stamp";
import {
	NoteValidationError,
	createFallbackStamp,
	extractFallbackKeyword,
	normalizeAiKeyword,
	validateNotePayload,
} from "../src/worker/note-domain";

describe("validateNotePayload", () => {
	it("normalizes a valid note", () => {
		const now = 10_000;
		expect(
			validateNotePayload(
				{
					nickname: "  여름   이야기 ",
					message: "감사합니다!\r\n많이 배웠어요.",
					website: "",
					startedAt: 8_000,
				},
				now,
			),
		).toEqual({
			nickname: "여름 이야기",
			message: "감사합니다!\n많이 배웠어요.",
		});
	});

	it("rejects the honeypot and instant submissions", () => {
		expect(() =>
			validateNotePayload(
				{ nickname: "봇", message: "메시지", website: "spam", startedAt: 0 },
				2_000,
			),
		).toThrow(NoteValidationError);

		expect(() =>
			validateNotePayload(
				{ nickname: "봇", message: "메시지", website: "", startedAt: 1_500 },
				2_000,
			),
		).toThrow("잠시 후");
	});
});

describe("image generation prompt", () => {
	it("requires a silhouette-following die-cut sticker", () => {
		const prompt = buildImagePrompt("yellow rubber duck");
		expect(prompt).toContain("die-cut sticker");
		expect(prompt).toContain("original hand-drawn sticker illustration");
		expect(prompt).toContain("never use, render, trace, copy, or paste a Unicode emoji");
		expect(prompt).toContain("no photorealism");
		expect(prompt).toContain("outermost silhouette");
		expect(prompt).toContain("20-to-30-pixel opaque white contour border");
		expect(prompt).toContain("no square card");
		expect(prompt).toContain("pure flat white background");
	});
});

describe("keyword fallbacks", () => {
	it("prioritizes concrete concepts found in the full message", () => {
		expect(findKnownImageConcept("짬뽕 먹어야지")).toMatchObject({
			keyword: "짬뽕",
		});
		expect(findKnownImageConcept("졸리다 고생하셨어요")).toMatchObject({
			keyword: "졸리",
		});
	});

	it("maps 최고 and 졸립니다 to different literal subjects", () => {
		const best = getFallbackVisualSubject("최고");
		const sleepy = getFallbackVisualSubject("졸립니다");
		expect(best).toContain("molded-plastic cartoon thumbs-up");
		expect(sleepy).toContain("sleepy emoji face");
		expect(`${best} ${sleepy}`).not.toMatch(/\b(person|baby|human)\b/i);
		expect(best).not.toBe(sleepy);
		expect(getFallbackVisualSubject("개발하셨나요")).toContain("laptop icon");
		expect(getFallbackVisualSubject("처음 보는 표현")).not.toContain("gift box");
	});

	it("rejects model subjects that could produce an unknown person", () => {
		expect(normalizeVisualSubject("a cheerful developer waving")).toBeNull();
		expect(normalizeVisualSubject("a colorful laptop icon with a gear")).toContain(
			"laptop icon",
		);
	});

	it("keeps one useful keyword from model output", () => {
		expect(normalizeAiKeyword('키워드: "따뜻한 성장"')).toBe("성장");
	});

	it("finds a known positive concept", () => {
		expect(extractFallbackKeyword("함께 도전할 용기를 주셔서 감사해요")).toBe("감사");
	});

	it("creates a safe SVG data payload", () => {
		const stamp = createFallbackStamp("<성장>");
		const svg = Buffer.from(stamp.imageData, "base64").toString("utf8");
		expect(stamp.imageMime).toBe("image/svg+xml");
		expect(svg).toContain("&lt;성장&gt;");
		expect(svg).toContain('stroke="#fff"');
		expect(svg).toContain("🌱");
		expect(svg).not.toContain("<rect");
		expect(svg).not.toContain("><성장><");
	});

	it("uses a meaningful emoji instead of a random badge for an unknown keyword", () => {
		const stamp = createFallbackStamp("반짝반짝한");
		const svg = Buffer.from(stamp.imageData, "base64").toString("utf8");
		expect(svg).toContain("✨");
	});
});
