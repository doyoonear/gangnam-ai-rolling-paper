import { describe, expect, it } from "vitest";
import { buildInstructorNoteTemplate, insertTemplateSection } from "../src/react-app/note-template";

describe("instructor note templates", () => {
	it("builds a structured note template with signature, message, and resolve sections", () => {
		const template = buildInstructorNoteTemplate();

		expect(template).toContain("강사님 시그니쳐");
		expect(template).toContain("강사님께 한마디");
		expect(template).toContain("앞으로의 각오");
	});

	it("appends a selected section to existing content", () => {
		const updated = insertTemplateSection("기존 메모", "signature");

		expect(updated).toContain("기존 메모");
		expect(updated).toContain("강사님 시그니쳐");
	});
});
