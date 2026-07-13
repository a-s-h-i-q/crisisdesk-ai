import { Report, ReportCategory } from "../types.js";

/**
 * Calculates Jaccard similarity between two texts based on word tokens
 */
export function calculateTextSimilarity(text1: string, text2: string): number {
  if (!text1 || !text2) return 0;

  // Normalize and tokenize texts, removing common punctuation and filtering out very short words
  const tokenize = (text: string) => {
    return text
      .toLowerCase()
      .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"']/g, " ")
      .split(/\s+/)
      .filter(w => w.length > 1);
  };

  const words1 = tokenize(text1);
  const words2 = tokenize(text2);

  if (words1.length === 0 || words2.length === 0) return 0;

  const set1 = new Set(words1);
  const set2 = new Set(words2);

  const intersection = new Set([...set1].filter(x => set2.has(x)));
  const union = new Set([...set1, ...set2]);

  return intersection.size / union.size;
}

/**
 * Determines if two locations are highly similar or represent overlapping areas
 */
export function isLocationSimilar(loc1: string, loc2: string): boolean {
  const clean1 = loc1.toLowerCase().trim();
  const clean2 = loc2.toLowerCase().trim();

  if (clean1 === clean2) return true;
  if (clean1.includes(clean2) || clean2.includes(clean1)) return true;

  // Split into words and see if they share significant keywords (excluding common words)
  const words1 = clean1.split(/\s+/).filter(w => w.length > 2);
  const words2 = clean2.split(/\s+/).filter(w => w.length > 2);

  const common = words1.filter(w => words2.includes(w));
  return common.length >= 1; // share at least one keyword like "Bazar", "Road", "Bondor"
}

/**
 * Custom hybrid duplicate detection logic.
 * Compares new report data against a list of existing reports.
 */
export function findDuplicateReport(
  newLocation: string,
  newCategory: ReportCategory,
  newDescription: string,
  existingReports: Report[]
): { possibleDuplicate: boolean; matchedReportId: string | null } {
  // We only look at unresolved / pending / active reports to match duplicates
  for (const report of existingReports) {
    // If the category is different, they are probably not duplicates (e.g. fire vs utility)
    if (report.category !== newCategory) continue;

    // Check if the locations are similar
    const locationMatches = isLocationSimilar(newLocation, report.location);
    if (!locationMatches) continue;

    // Calculate description similarity
    const textSimilarity = calculateTextSimilarity(newDescription, report.description);

    // If locations match and text similarity is above threshold (e.g., 0.3 or 30% word overlap)
    if (textSimilarity >= 0.3) {
      return {
        possibleDuplicate: true,
        matchedReportId: report.id,
      };
    }
  }

  return {
    possibleDuplicate: false,
    matchedReportId: null,
  };
}
