export interface RollingNote {
	id: string;
	nickname: string;
	message: string;
	keyword: string;
	createdAt: string;
	imageUrl: string;
}

export interface CreateNotePayload {
	nickname: string;
	message: string;
	website: string;
	startedAt: number;
}

export interface NotesResponse {
	notes: RollingNote[];
}

export interface CreateNoteResponse {
	note: RollingNote;
}

export interface ApiErrorResponse {
	error: string;
	retryAfter?: number;
}
