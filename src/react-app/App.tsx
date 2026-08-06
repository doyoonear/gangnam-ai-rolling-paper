import { useCallback, useEffect, useState } from "react";
import type { RollingNote } from "../shared/note";
import { GiftHero } from "./GiftHero";
import { NoteComposer } from "./NoteComposer";
import { NoteWall } from "./NoteWall";
import { ArrowIcon, ShareIcon } from "./icons";
import { fetchNotes } from "./notes-api";
import "./App.css";

export default function App() {
	const [notes, setNotes] = useState<RollingNote[]>([]);
	const [loading, setLoading] = useState(true);
	const [loadError, setLoadError] = useState<string | null>(null);
	const [composerOpenedAt, setComposerOpenedAt] = useState<number | null>(null);
	const [newNoteId, setNewNoteId] = useState<string | null>(null);
	const [shareLabel, setShareLabel] = useState("공유");

	const loadNotes = useCallback(async () => {
		setLoading(true);
		setLoadError(null);
		try {
			setNotes(await fetchNotes());
		} catch (error) {
			setLoadError(
				error instanceof Error ? error.message : "모인 마음을 불러오지 못했어요.",
			);
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		let isActive = true;

		fetchNotes()
			.then((loadedNotes) => {
				if (isActive) setNotes(loadedNotes);
			})
			.catch((error: unknown) => {
				if (!isActive) return;
				setLoadError(
					error instanceof Error ? error.message : "모인 마음을 불러오지 못했어요.",
				);
			})
			.finally(() => {
				if (isActive) setLoading(false);
			});

		return () => {
			isActive = false;
		};
	}, []);

	useEffect(() => {
		if (!newNoteId) return;
		const element = document.querySelector(`[data-note-id="${newNoteId}"]`);
		element?.scrollIntoView({ behavior: "smooth", block: "center" });
	}, [newNoteId]);

	function openComposer() {
		setComposerOpenedAt(Date.now());
	}

	function handleCreated(note: RollingNote) {
		setNotes((current) => [note, ...current]);
		setNewNoteId(note.id);
		setComposerOpenedAt(null);
	}

	function openWall() {
		document.getElementById("letters")?.scrollIntoView({
			behavior: "smooth",
			block: "start",
		});
	}

	async function sharePage() {
		const shareData = {
			title: "To all Agent Makers",
			text: "Gangnam AI Agent Bootcamp 강사님과 우리 모두에게 마음 한 장을 남겨 주세요.",
			url: window.location.href,
		};

		try {
			if (navigator.share) {
				await navigator.share(shareData);
			} else {
				await navigator.clipboard.writeText(window.location.href);
				setShareLabel("링크 복사됨");
				window.setTimeout(() => setShareLabel("공유"), 1_800);
			}
		} catch (error) {
			if (error instanceof DOMException && error.name === "AbortError") return;
			setShareLabel("복사 실패");
			window.setTimeout(() => setShareLabel("공유"), 1_800);
		}
	}

	return (
		<div className="app-shell">
			<header className="site-header">
				<a className="brand" href="#top" aria-label="페이지 맨 위로">
					<span className="brand-mark">G</span>
					<span>
						GANGNAM
						<br />
						AI AGENT
					</span>
				</a>
				<div className="header-meta">
					<span className="count-pill">{notes.length}개의 마음</span>
					<button className="share-button" type="button" onClick={sharePage}>
						<ShareIcon size={18} />
						<span>{shareLabel}</span>
					</button>
				</div>
			</header>

			<main id="top">
				<GiftHero
					noteCount={notes.length}
					onCompose={openComposer}
					onOpenWall={openWall}
				/>
				<NoteWall
					error={loadError}
					loading={loading}
					newNoteId={newNoteId}
					notes={notes}
					onCompose={openComposer}
					onRetry={() => void loadNotes()}
				/>
			</main>

			<button className="floating-compose" type="button" onClick={openComposer}>
				<span>마음 남기기</span>
				<span className="floating-arrow" aria-hidden="true">
					<ArrowIcon size={20} />
				</span>
			</button>

			<footer className="site-footer">
				<p>Made with gratitude, prompts, and a little bit of magic.</p>
				<p>Gangnam AI Agent Bootcamp · Final Day</p>
			</footer>

			{composerOpenedAt !== null ? (
				<NoteComposer
					openedAt={composerOpenedAt}
					onClose={() => setComposerOpenedAt(null)}
					onCreated={handleCreated}
				/>
			) : null}
		</div>
	);
}
