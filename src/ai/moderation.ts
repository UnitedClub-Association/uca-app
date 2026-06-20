/**
 * Local AI — ultra-lightweight client-side content moderation pipeline.
 *
 * Runs a deterministic rules engine over text/payload input to detect
 * prohibited, illicit, or offensive content.  Designed to stay fast on
 * older processors — no TensorFlow runtime required.
 */

// ─── Blocklist definitions ───────────────────────────────────────────────────

/**
 * Profanity / explicit-language patterns (case-insensitive).
 * Keep this list compact to avoid bloating the bundle.
 */
const PROFANITY_PATTERNS: RegExp[] = [
  /\b(fuck|fck|f\*ck|f\*\*k)\b/i,
  /\b(sh?it|sh1t|sh!t)\b/i,
  /\b(asshole|a\$\$hole|a%%hole)\b/i,
  /\b(bitch|b!tch|b1tch)\b/i,
  /\b(damn|d@mn|d4mn)\b/i,
  /\b(crap|cr@p)\b/i,
  /\b(dick|d!ck)\b/i,
  /\b(piss|p!ss)\b/i,
  /\b(cunt|c\*nt)\b/i,
  /\b(fag|f@g|f4g)\b/i,
  /\b(nigga|n1gga|nigger|n!gger)\b/i,
  /\b(retard|r3tard|r\*tard)\b/i,
  /\b(whore|wh0re)\b/i,
  /\b(slut|sl\*t|slu7)\b/i,
  /\b(motherfucker|mthrfkr|m0th3rfck3r)\b/i,
];

/**
 * Illicit / illegal activity keywords.
 */
const ILLICIT_PATTERNS: RegExp[] = [
  /\b(buy\s*weed|sell\s*cocaine|cannabis\s*for\s*sale)\b/i,
  /\b(fentanyl|heroin|methamphetamine|crack\s*cocaine)\b/i,
  /\b(hacking\s*service|ddos\s*attack|malware\s*download)\b/i,
  /\b(stolen\s*credit\s*card|ccv\s*dump|carding)\b/i,
  /\b(terrorist\s*recruitment|bomb\s*making|explosives\s*guide)\b/i,
  /\b(child\s*abuse|underage\s*content|cp\s*link)\b/i,
  /\b(weapons\s*trafficking|gun\s*without\s*license)\b/i,
  /\b(pirated\s*content|cracked\s*software|illegal\s*stream)\b/i,
  /\b(animal\s*cruelty|dog\s*fighting)\b/i,
  /\b(human\s*trafficking|people\s*smuggling)\b/i,
];

/**
 * Harassment / hate-speech patterns.
 */
const HARASSMENT_PATTERNS: RegExp[] = [
  /\b(kill\s*yourself|end\s*your\s*life|go\s*die)\b/i,
  /\b(rape|sexual\s*assault|molestation)\b/i,
  /\b(death\s*threat|i\s*will\s*kill\s*you)\b/i,
  /\b(you\s*should\s*be\s*dead|hope\s*you\s*die)\b/i,
  /\b(fat\s*shame|body\s*shame|ugly\s*as\s*fuck)\b/i,
  /\b(racial\s*slur|ethnic\s*cleansing|white\s*supremacy)\b/i,
  /\b(misogyny|misandry|gender\s*hate)\b/i,
  /\b(transphobic|homophobic|queer\s*hate)\b/i,
];

// ─── Category map ────────────────────────────────────────────────────────────

interface RuleSet {
  patterns: RegExp[];
  categoryName: string;
}

const RULE_SETS: RuleSet[] = [
  { patterns: PROFANITY_PATTERNS, categoryName: 'profanity' },
  { patterns: ILLICIT_PATTERNS,   categoryName: 'illicit_content' },
  { patterns: HARASSMENT_PATTERNS, categoryName: 'harassment' },
];

// ─── Result type ─────────────────────────────────────────────────────────────

export interface ModerationResult {
  flagMessage: boolean;
  cleanedText: string;
  violationCategories: string[];
}

// ─── Censorship helpers ──────────────────────────────────────────────────────

/** Single-char replacement used to obscure matched tokens. */
const CENSOR_CHAR = '*';

/**
 * Replace every character inside the match (except leading/trailing whitespace)
 * with the censor character while preserving the original length.
 */
function censorMatch(match: string): string {
  const trimmed = match.trim();
  const leading = match.length - match.trimStart().length;
  const trailing = match.length - match.trimEnd().length;
  const censored = CENSOR_CHAR.repeat(trimmed.length);
  return ' '.repeat(leading) + censored + ' '.repeat(trailing);
}

/**
 * Apply all active rule-sets against the input text.
 * Returns a cleaned copy with matches replaced and a list of violation categories.
 */
function screenText(text: string): { cleaned: string; categories: string[] } {
  let cleaned = text;
  const categories = new Set<string>();

  for (const { patterns, categoryName } of RULE_SETS) {
    let matched = false;
    for (const pattern of patterns) {
      if (pattern.test(cleaned)) {
        matched = true;
        cleaned = cleaned.replace(pattern, (m) => censorMatch(m));
      }
    }
    if (matched) {
      categories.add(categoryName);
    }
  }

  return { cleaned, categories: Array.from(categories) };
}

// ─── Public API ──────────────────────────────────────────────────────────────

/**
 * Analyse a string of text and return a moderation verdict.
 *
 * @param text - The raw user-generated content to screen.
 * @returns A {@link ModerationResult} containing the flag status, cleaned
 *          version of the input, and the list of categories that were violated.
 */
export async function moderateTextContent(
  text: string,
): Promise<ModerationResult> {
  // Normalise whitespace before scanning
  const normalised = text.trim().replace(/\s+/g, ' ');

  if (normalised.length === 0) {
    return {
      flagMessage: false,
      cleanedText: '',
      violationCategories: [],
    };
  }

  const { cleaned, categories } = screenText(normalised);

  return {
    flagMessage: categories.length > 0,
    cleanedText: cleaned,
    violationCategories: categories,
  };
}