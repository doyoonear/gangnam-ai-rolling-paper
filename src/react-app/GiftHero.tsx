import { ArrowIcon, SparkIcon } from "./icons";

interface GiftHeroProps {
	noteCount: number;
	onCompose: () => void;
	onOpenWall: () => void;
}

export function GiftHero({ noteCount, onCompose, onOpenWall }: GiftHeroProps) {
	return (
		<section className="hero" aria-labelledby="hero-title">
			<div className="hero-copy">
				<p className="eyebrow">Gangnam AI Agent Bootcamp · Final Day</p>
				<h1 id="hero-title" className="hero-title">
					To all
					<span>Agent Makers</span>
				</h1>
				<p className="hero-description">
					강사님과 우리가 함께 만든 시간만큼, 고마운 마음도 오래 남도록.
					<br />한 줄의 마음이 세상에 하나뿐인 AI 우표가 됩니다.
				</p>
				<div className="hero-actions">
					<button className="primary-button" type="button" onClick={onCompose}>
						마음 한 장 보태기
						<ArrowIcon />
					</button>
					<button className="text-button" type="button" onClick={onOpenWall}>
						모인 마음 보기 <span aria-hidden="true">({noteCount})</span>
					</button>
				</div>
			</div>

			<div className="memory-pack" aria-hidden="true">
				<div className="pack-glass" />
				<div className="collage-sticker sticker-orbit">
					<svg viewBox="0 0 190 190" fill="none">
						<circle
							cx="95"
							cy="95"
							r="61"
							stroke="currentColor"
							strokeWidth="2"
							strokeDasharray="5 7"
						/>
						<circle cx="95" cy="95" r="17" fill="currentColor" />
						<circle cx="95" cy="25" r="11" fill="#e65d4a" />
						<circle cx="157" cy="126" r="11" fill="#e2a82f" />
						<circle cx="37" cy="136" r="11" fill="#5b8b7c" />
						<path
							d="M95 78V36M110 104l37 18M81 107l-36 23"
							stroke="currentColor"
							strokeWidth="4"
							strokeLinecap="round"
						/>
					</svg>
					<span>IDEAS CONNECT</span>
				</div>
				<div className="collage-sticker sticker-ticket">
					<span>THE FINAL</span>
					<strong>DAY</strong>
					<small>SEOUL · GANGNAM</small>
				</div>
				<div className="collage-sticker sticker-note">
					<SparkIcon size={28} />
					<p>
						From prompts
						<br />
						to possibilities
					</p>
				</div>
				<div className="tape tape-blue" />
				<div className="tape tape-lilac" />
				<div className="pack-caption">
					<span>{String(noteCount).padStart(2, "0")} NOTES INSIDE</span>
					<span>HANDLE WITH HEART</span>
				</div>
				<div className="peel-seal">
					<span>OPEN</span>
				</div>
			</div>
		</section>
	);
}
