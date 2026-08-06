export type InstructorNoteTemplateSection = "signature" | "message" | "resolve";

const templateSections: Record<InstructorNoteTemplateSection, string> = {
	signature: "강사님 시그니쳐\n- ",
	message: "강사님께 한마디\n- ",
	resolve: "앞으로의 각오\n- ",
};

export function buildInstructorNoteTemplate(): string {
	return [
		templateSections.signature,
		"",
		templateSections.message,
		"",
		templateSections.resolve,
	].join("\n");
}

export function insertTemplateSection(
	currentValue: string,
	section: InstructorNoteTemplateSection,
): string {
	const sectionText = templateSections[section];
	const trimmedValue = currentValue.trim();

	if (!trimmedValue) {
		return sectionText;
	}

	return `${trimmedValue}\n\n${sectionText}`;
}
