import { Hono } from "hono";
import type { CreateNotePayload } from "../shared/note";
import { createAiStamp } from "./ai-stamp";
import { NoteValidationError, validateNotePayload } from "./note-domain";
import {
	createRateLimitIdentifier,
	findStamp,
	insertNote,
	listNotes,
	removeExpiredSubmissionLimits,
	reserveSubmission,
	toRollingNote,
	type StoredNote,
} from "./note-repository";

const app = new Hono<{ Bindings: Env }>();
const MAX_REQUEST_BYTES = 8_192;
const VISITOR_ID_PATTERN = /^[a-f\d]{8}-[a-f\d-]{27,36}$/i;

app.get("/api/notes", async (context) => {
	const notes = await listNotes(context.env.DB);
	return context.json({ notes }, 200, { "Cache-Control": "no-store" });
});

app.get("/api/notes/:id/stamp", async (context) => {
	const id = context.req.param("id");
	if (!isUuid(id)) return context.json({ error: "우표를 찾을 수 없습니다." }, 404);

	const stamp = await findStamp(context.env.DB, id);
	if (!stamp) return context.json({ error: "우표를 찾을 수 없습니다." }, 404);

	const bytes = base64ToBytes(stamp.image_data);
	return new Response(bytes, {
		headers: {
			"Content-Type": stamp.image_mime,
			"Cache-Control": "public, max-age=31536000, immutable",
			"Content-Length": String(bytes.byteLength),
			"X-Content-Type-Options": "nosniff",
		},
	});
});

app.post("/api/notes", async (context) => {
	const contentLength = Number(context.req.header("content-length") ?? 0);
	if (contentLength > MAX_REQUEST_BYTES) {
		return context.json({ error: "메시지가 너무 깁니다." }, 413);
	}

	let payload: Partial<CreateNotePayload>;
	try {
		payload = await context.req.json<CreateNotePayload>();
	} catch {
		return context.json({ error: "작성 내용을 확인해 주세요." }, 400);
	}

	let input;
	try {
		input = validateNotePayload(payload);
	} catch (error) {
		if (error instanceof NoteValidationError) {
			return context.json({ error: error.message }, 400);
		}
		throw error;
	}

	const visitorId = context.req.header("x-visitor-id") ?? "";
	if (!VISITOR_ID_PATTERN.test(visitorId)) {
		return context.json({ error: "브라우저를 새로고침한 뒤 다시 시도해 주세요." }, 400);
	}

	const ipAddress = context.req.header("cf-connecting-ip") ?? "local";
	const identifier = await createRateLimitIdentifier(ipAddress, visitorId);
	const nowSeconds = Math.floor(Date.now() / 1_000);
	const retryAfter = await reserveSubmission(context.env.DB, identifier, nowSeconds);
	if (retryAfter !== null) {
		return context.json(
			{
				error: `${retryAfter}초 뒤에 다음 마음을 남길 수 있어요.`,
				retryAfter,
			},
			429,
			{ "Retry-After": String(retryAfter) },
		);
	}

	context.executionCtx.waitUntil(
		removeExpiredSubmissionLimits(context.env.DB, nowSeconds),
	);

	const stamp = await createAiStamp(context.env.AI, context.env.IMAGES, input.message);
	const storedNote: StoredNote = {
		id: crypto.randomUUID(),
		nickname: input.nickname,
		message: input.message,
		keyword: stamp.keyword,
		imageData: stamp.imageData,
		imageMime: stamp.imageMime,
		createdAt: new Date().toISOString(),
	};

	await insertNote(context.env.DB, storedNote);

	return context.json({ note: toRollingNote(storedNote) }, 201);
});

app.all("/api/*", (context) =>
	context.json({ error: "요청한 기능을 찾을 수 없습니다." }, 404),
);

app.onError((error, context) => {
	console.error("Unhandled API error", error);
	return context.json(
		{ error: "마음을 붙이지 못했어요. 잠시 후 다시 시도해 주세요." },
		500,
	);
});

export default app;

function isUuid(value: string): boolean {
	return /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(value);
}

function base64ToBytes(value: string): Uint8Array {
	const binary = atob(value);
	return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}
