interface IconProps {
	size?: number;
	className?: string;
}

export function ArrowIcon({ size = 20, className }: IconProps) {
	return (
		<svg
			aria-hidden="true"
			className={className}
			fill="none"
			height={size}
			viewBox="0 0 24 24"
			width={size}
		>
			<path
				d="M5 12h14M13 6l6 6-6 6"
				stroke="currentColor"
				strokeLinecap="round"
				strokeLinejoin="round"
				strokeWidth="1.8"
			/>
		</svg>
	);
}

export function CloseIcon({ size = 22, className }: IconProps) {
	return (
		<svg
			aria-hidden="true"
			className={className}
			fill="none"
			height={size}
			viewBox="0 0 24 24"
			width={size}
		>
			<path
				d="m6 6 12 12M18 6 6 18"
				stroke="currentColor"
				strokeLinecap="round"
				strokeWidth="1.8"
			/>
		</svg>
	);
}

export function ShareIcon({ size = 20, className }: IconProps) {
	return (
		<svg
			aria-hidden="true"
			className={className}
			fill="none"
			height={size}
			viewBox="0 0 24 24"
			width={size}
		>
			<path
				d="M12 15V3m0 0L7.5 7.5M12 3l4.5 4.5M5 13v5.5A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V13"
				stroke="currentColor"
				strokeLinecap="round"
				strokeLinejoin="round"
				strokeWidth="1.8"
			/>
		</svg>
	);
}

export function SparkIcon({ size = 22, className }: IconProps) {
	return (
		<svg
			aria-hidden="true"
			className={className}
			fill="none"
			height={size}
			viewBox="0 0 24 24"
			width={size}
		>
			<path
				d="M12 2.8c.6 5.2 2 6.6 7.2 7.2-5.2.6-6.6 2-7.2 7.2-.6-5.2-2-6.6-7.2-7.2 5.2-.6 6.6-2 7.2-7.2Z"
				fill="currentColor"
			/>
			<path
				d="M19.2 15.5c.25 2.1.8 2.65 2.9 2.9-2.1.25-2.65.8-2.9 2.9-.25-2.1-.8-2.65-2.9-2.9 2.1-.25 2.65-.8 2.9-2.9Z"
				fill="currentColor"
				opacity=".65"
			/>
		</svg>
	);
}
