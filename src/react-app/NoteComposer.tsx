import { useEffect, useRef, useState, type FormEvent } from "react";
import type { RollingNote } from "../shared/note";
import { createNote } from "./notes-api";
import { ArrowIcon, CloseIcon, SparkIcon } from "./icons";

interface NoteComposerProps {
	openedAt: number;
	onClose: () => void;
	onCreated: (note: RollingNote) => void;
}

const NICKNAME_MAX_LENGTH = 24;
const MESSAGE_MAX_LENGTH = 360;
const progressMessages = [
	"메시지의 중심을 읽는 중…",
	"한 단어를 고르는 중…",
	"세상에 하나뿐인 우표를 인쇄하는 중…",
];

export function NoteComposer({ openedAt, onClose, onCreated }: NoteComposerProps) {
	const [nickname, setNickname] = useState("");
	const [message, setMessage] = useState("");
	const [website, setWebsite] = useState("");
	const [submitting, setSubmitting] = useState(false);
	const [progressIndex, setProgressIndex] = useState(0);
	const [error, setError] = useState<string | null>(null);
	const composerRef = useRef<HTMLElement>(null);
	const nicknameRef = useRef<HTMLInputElement>(null);

	useEffect(() => {
		nicknameRef.current?.focus();
		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";

		return () => {
			document.body.style.overflow = previousOverflow;
		};
	}, []);

	useEffect(() => {
		function handleKeyDown(event: KeyboardEvent) {
			if (event.key === "Escape" && !submitting) {
				onClose();
				return;
			}
			if (event.key !== "Tab") return;

			const focusable = Array.from(
				composerRef.current?.querySelectorAll<HTMLElement>(
					'button:not(:disabled), input:not([tabindex="-1"]), textarea',
				) ?? [],
			);
			const first = focusable[0];
			const last = focusable[focusable.length - 1];
			if (!first || !last) return;

			if (event.shiftKey && document.activeElement === first) {
				event.preventDefault();
				last.focus();
			} else if (!event.shiftKey && document.activeElement === last) {
				event.preventDefault();
				first.focus();
			}
		}

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [onClose, submitting]);

	useEffect(() => {
		if (!submitting) return;

		const intervalId = window.setInterval(() => {
			setProgressIndex((current) => Math.min(current + 1, progressMessages.length - 1));
		}, 2_600);

		return () => window.clearInterval(intervalId);
	}, [submitting]);

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (submitting) return;

		setProgressIndex(0);
		setSubmitting(true);
		setError(null);

		try {
			const note = await createNote({ nickname, message, website, startedAt: openedAt });
			onCreated(note);
		} catch (caughtError) {
			setError(
				caughtError instanceof Error
					? caughtError.message
					: "마음을 붙이지 못했어요. 다시 시도해 주세요.",
			);
			setSubmitting(false);
		}
	}

	const nicknameLength = Array.from(nickname).length;
	const messageLength = Array.from(message).length;
	const canSubmit =
		nickname.trim().length > 0 &&
		message.trim().length > 0 &&
		nicknameLength <= NICKNAME_MAX_LENGTH &&
		messageLength <= MESSAGE_MAX_LENGTH;

	return (
		<div
			className="composer-backdrop"
			role="presentation"
			onMouseDown={(event) => {
				if (event.currentTarget === event.target && !submitting) onClose();
			}}
		>
			<section
				ref={composerRef}
				aria-labelledby="composer-title"
				aria-modal="true"
				className="composer"
				role="dialog"
			>
				<button
					aria-label="작성 창 닫기"
					className="icon-button composer-close"
					disabled={submitting}
					type="button"
					onClick={onClose}
				>
					<CloseIcon />
				</button>

				<div className="composer-heading">
					<p className="eyebrow">ADD YOUR NOTE</p>
					<h2 id="composer-title">어떤 마음을 남길까요?</h2>
					<p>메시지에서 한 단어를 골라 AI 우표로 만들어 드려요.</p>
				</div>

				<div className="composer-layout">
					<form className="note-form" onSubmit={handleSubmit}>
						<div className="form-field">
							<div className="field-heading">
								<label htmlFor="nickname">닉네임</label>
								<span>
									{nicknameLength}/{NICKNAME_MAX_LENGTH}
								</span>
							</div>
							<input
								ref={nicknameRef}
								autoComplete="nickname"
								id="nickname"
								maxLength={NICKNAME_MAX_LENGTH}
								placeholder="함께한 사람들이 알아볼 이름"
								value={nickname}
								onChange={(event) => setNickname(event.target.value)}
							/>
						</div>

						<div className="form-field">
							<div className="field-heading">
								<label htmlFor="message">하고 싶은 말</label>
								<span>
									{messageLength}/{MESSAGE_MAX_LENGTH}
								</span>
							</div>
							<textarea
								id="message"
								maxLength={MESSAGE_MAX_LENGTH}
								placeholder="함께한 순간, 서로에게 전하고 싶은 감사와 응원의 말을 자유롭게 적어 주세요."
								rows={7}
								value={message}
								onChange={(event) => setMessage(event.target.value)}
							/>
						</div>

						<div className="website-field" aria-hidden="true">
							<label htmlFor="website">Website</label>
							<input
								autoComplete="off"
								id="website"
								tabIndex={-1}
								value={website}
								onChange={(event) => setWebsite(event.target.value)}
							/>
						</div>

						{error ? (
							<p className="form-error" role="alert">
								{error}
							</p>
						) : null}

						<button
							className="primary-button submit-button"
							disabled={!canSubmit || submitting}
							type="submit"
						>
							{submitting ? (
								<>
									<span className="button-spinner" aria-hidden="true" />
									{progressMessages[progressIndex]}
								</>
							) : (
								<>
									AI 우표와 함께 붙이기 <ArrowIcon />
								</>
							)}
						</button>
						<p className="form-footnote">
							등록하면 이 페이지를 방문한 모두에게 바로 공개됩니다.
						</p>
					</form>

					<div className="composer-preview" aria-hidden="true">
						<div className="preview-card">
							<span className="preview-label">PREVIEW</span>
							<p>{message || "마음을 적으면 이곳에 편지처럼 담겨요."}</p>
							<strong>from. {nickname || "당신의 닉네임"}</strong>
							<div className="preview-stamp">
								<SparkIcon size={82} />
							</div>
							<div className="preview-tape" />
						</div>
					</div>
				</div>
			</section>
		</div>
	);
}
