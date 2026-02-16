import type { ParsedSpec, SpecSection } from "./types.js";

const bulletPattern = /^\s*(?:[-*]|\d+\.)\s+(.+)$/;
const headingPattern = /^\s*#{2,6}\s+(.+)$/;
const h1Pattern = /^\s*#\s+(.+)$/;

const sentenceToBullets = (body: string[]): string[] => {
  const joined = body.join(" ").trim();
  if (!joined) {
    return [];
  }

  return joined
    .split(/[.!?]\s+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, 4);
};

export const parseSpec = (markdown: string): ParsedSpec => {
  const lines = markdown.split(/\r?\n/);
  const sections: SpecSection[] = [];

  let title = "Untitled Spec";
  let currentSection: SpecSection | null = null;

  for (const line of lines) {
    const h1Match = line.match(h1Pattern);
    if (h1Match) {
      title = h1Match[1].trim();
      continue;
    }

    const headingMatch = line.match(headingPattern);
    if (headingMatch) {
      if (currentSection) {
        sections.push(currentSection);
      }

      currentSection = {
        title: headingMatch[1].trim(),
        bullets: [],
        body: []
      };
      continue;
    }

    const bulletMatch = line.match(bulletPattern);
    if (bulletMatch) {
      if (!currentSection) {
        currentSection = {
          title: "General",
          bullets: [],
          body: []
        };
      }

      currentSection.bullets.push(bulletMatch[1].trim());
      continue;
    }

    const trimmed = line.trim();
    if (!trimmed) {
      continue;
    }

    if (!currentSection) {
      currentSection = {
        title: "General",
        bullets: [],
        body: []
      };
    }

    currentSection.body.push(trimmed);
  }

  if (currentSection) {
    sections.push(currentSection);
  }

  const normalizedSections = sections.map((section) => ({
    ...section,
    bullets: section.bullets.length > 0 ? section.bullets : sentenceToBullets(section.body)
  }));

  return {
    title,
    sections: normalizedSections
  };
};
