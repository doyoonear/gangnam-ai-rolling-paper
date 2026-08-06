import type {
	ApiErrorResponse,
	CreateNotePayload,
	CreateNoteResponse,
	NotesResponse,
	RollingNote,
} from "../shared/note";

const VISITOR_ID_KEY = "gangnam-rolling-paper-visitor";

export async function fetchNotes(): Promise<RollingNote[]> {
	const response = await fetch("/api/notes", {
		headers: { Accept: "application/json" },
	});
	const body = await parseResponse<NotesResponse>(response);
	return body.notes;
}

export async function createNote(payload: CreateNotePayload): Promise<RollingNote> {
	const response = await fetch("/api/notes", {
		method: "POST",
		headers: {
			Accept: "application/json",
			"Content-Type": "application/json",
			"X-Visitor-Id": getVisitorId(),
		},
		body: JSON.stringify(payload),
	});
	const body = await parseResponse<CreateNoteResponse>(response);
	return body.note;
}

async function parseResponse<T>(response: Response): Promise<T> {
	const body = (await response.json().catch(() => null)) as T | ApiErrorResponse | null;

	if (!response.ok) {
		const message =
			body && typeof body === "object" && "error" in body
				? body.error
				: "연결이 잠시 불안정해요. 다시 시도해 주세요.";
		throw new Error(message);
	}

	if (!body) throw new Error("서버의 응답을 읽지 못했어요.");
	return body as T;
}

function getVisitorId(): string {
	try {
		const saved = localStorage.getItem(VISITOR_ID_KEY);
		if (saved) return saved;

		const created = crypto.randomUUID();
		localStorage.setItem(VISITOR_ID_KEY, created);
		return created;
	} catch {
		return crypto.randomUUID();
	}
}
