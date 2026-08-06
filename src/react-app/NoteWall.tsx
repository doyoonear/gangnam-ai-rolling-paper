import type { RollingNote } from "../shared/note";
import { ArrowIcon } from "./icons";
import { NoteCard } from "./NoteCard";

interface NoteWallProps {
	notes: RollingNote[];
	loading: boolean;
	error: string | null;
	newNoteId: string | null;
	onCompose: () => void;
	onRetry: () => void;
}

export function NoteWall({
	notes,
	loading,
	error,
	newNoteId,
	onCompose,
	onRetry,
}: NoteWallProps) {
	return (
		<section className="wall-section" id="letters" aria-labelledby="wall-title">
			<header className="wall-header">
				<div>
					<p className="eyebrow">OUR ROLLING PAPER</p>
					<h2 id="wall-title">강사님과 우리들에게 보내는 마음들</h2>
				</div>
				<p>
					우리 모두의 메시지에서 한 단어를 AI가 골라
					<br />
					작은 우표 한 장으로 간직했어요.
				</p>
			</header>

			{loading ? <LoadingWall /> : null}

			{!loading && error ? (
				<div className="wall-state" role="alert">
					<p>{error}</p>
					<button type="button" onClick={onRetry}>
						다시 불러오기
					</button>
				</div>
			) : null}

			{!loading && !error && notes.length === 0 ? (
				<div className="wall-state empty-state">
					<div className="empty-stamp" aria-hidden="true">
						01
					</div>
					<p>아직 첫 번째 편지를 기다리고 있어요.</p>
					<button className="secondary-button" type="button" onClick={onCompose}>
						첫 마음 남기기 <ArrowIcon size={18} />
					</button>
				</div>
			) : null}

			{!loading && !error && notes.length > 0 ? (
				<div className="note-grid">
					{notes.map((note, index) => (
						<NoteCard
							index={index}
							isNew={note.id === newNoteId}
							key={note.id}
							note={note}
						/>
					))}
				</div>
			) : null}
		</section>
	);
}

function LoadingWall() {
	return (
		<div className="loading-grid" aria-label="모인 마음을 불러오는 중" aria-live="polite">
			<div className="skeleton-card" />
			<div className="skeleton-card" />
			<div className="skeleton-card" />
		</div>
	);
}
