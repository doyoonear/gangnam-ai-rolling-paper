import type { CSSProperties } from "react";
import type { RollingNote } from "../shared/note";

interface NoteCardProps {
	note: RollingNote;
	index: number;
	isNew: boolean;
}

const tilts = ["-0.8deg", "0.65deg", "-0.35deg", "0.9deg", "0.2deg"];

export function NoteCard({ note, index, isNew }: NoteCardProps) {
	const style = {
		"--card-tilt": tilts[index % tilts.length],
		"--card-delay": `${Math.min(index, 8) * 45}ms`,
	} as CSSProperties;

	return (
		<article
			className={`note-card${isNew ? " is-new" : ""}`}
			data-note-id={note.id}
			style={style}
		>
			<div className="note-copy">
				<span className="note-number" aria-hidden="true">
					No. {String(index + 1).padStart(2, "0")}
				</span>
				<p className="note-message">{note.message}</p>
				<div className="note-signature">
					<span>from.</span>
					<strong>{note.nickname}</strong>
				</div>
			</div>

			<figure className="sticker">
				<img
					alt={`‘${note.keyword}’을 표현한 AI 생성 스티커`}
					loading={index < 4 ? "eager" : "lazy"}
					src={note.imageUrl}
				/>
				<figcaption className="visually-hidden">핵심 키워드: {note.keyword}</figcaption>
			</figure>

			<div className="paper-tape" aria-hidden="true" />
		</article>
	);
}
