import type { RollingNote } from "../shared/note";

export interface StoredNote {
	id: string;
	nickname: string;
	message: string;
	keyword: string;
	imageData: string;
	imageMime: string;
	createdAt: string;
}

interface NoteRow {
	id: string;
	nickname: string;
	message: string;
	keyword: string;
	created_at: string;
}

interface StampRow {
	image_data: string;
	image_mime: string;
}

const RATE_LIMIT_SECONDS = 15;

export async function listNotes(db: D1Database): Promise<RollingNote[]> {
	const result = await db
		.prepare(
			`SELECT id, nickname, message, keyword, created_at
       FROM notes
       ORDER BY created_at DESC
       LIMIT 200`,
		)
		.all<NoteRow>();

	return result.results.map(rowToRollingNote);
}

export async function findStamp(db: D1Database, id: string): Promise<StampRow | null> {
	return db
		.prepare("SELECT image_data, image_mime FROM notes WHERE id = ?")
		.bind(id)
		.first<StampRow>();
}

export async function insertNote(db: D1Database, note: StoredNote): Promise<void> {
	await db
		.prepare(
			`INSERT INTO notes (
        id, nickname, message, keyword, image_data, image_mime, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
		)
		.bind(
			note.id,
			note.nickname,
			note.message,
			note.keyword,
			note.imageData,
			note.imageMime,
			note.createdAt,
		)
		.run();
}

export async function reserveSubmission(
	db: D1Database,
	identifier: string,
	nowSeconds: number,
): Promise<number | null> {
	const previous = await db
		.prepare("SELECT submitted_at FROM submission_limits WHERE identifier = ?")
		.bind(identifier)
		.first<{ submitted_at: number }>();

	if (previous) {
		const retryAfter = RATE_LIMIT_SECONDS - (nowSeconds - previous.submitted_at);
		if (retryAfter > 0) return retryAfter;
	}

	await db
		.prepare(
			`INSERT INTO submission_limits (identifier, submitted_at)
       VALUES (?, ?)
       ON CONFLICT(identifier) DO UPDATE SET submitted_at = excluded.submitted_at`,
		)
		.bind(identifier, nowSeconds)
		.run();

	return null;
}

export async function removeExpiredSubmissionLimits(
	db: D1Database,
	nowSeconds: number,
): Promise<void> {
	await db
		.prepare("DELETE FROM submission_limits WHERE submitted_at < ?")
		.bind(nowSeconds - 86_400)
		.run();
}

export function toRollingNote(
	note: Omit<StoredNote, "imageData" | "imageMime">,
): RollingNote {
	return {
		id: note.id,
		nickname: note.nickname,
		message: note.message,
		keyword: note.keyword,
		createdAt: note.createdAt,
		imageUrl: `/api/notes/${note.id}/stamp`,
	};
}

export async function createRateLimitIdentifier(
	ipAddress: string,
	visitorId: string,
): Promise<string> {
	const source = new TextEncoder().encode(
		`gangnam-ai-rolling-paper-v1|${ipAddress}|${visitorId}`,
	);
	const digest = await crypto.subtle.digest("SHA-256", source);
	return Array.from(new Uint8Array(digest), (byte) =>
		byte.toString(16).padStart(2, "0"),
	).join("");
}

function rowToRollingNote(row: NoteRow): RollingNote {
	return {
		id: row.id,
		nickname: row.nickname,
		message: row.message,
		keyword: row.keyword,
		createdAt: row.created_at,
		imageUrl: `/api/notes/${row.id}/stamp`,
	};
}
