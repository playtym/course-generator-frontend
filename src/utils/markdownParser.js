/**
 * Custom Markdown Parser for Course Content
 * Splits markdown into hierarchical sections based on ## and ### headers
 */

/**
 * Detects the type of section based on keywords in the title
 * @param {string} title - Section title
 * @returns {string} Section type
 */
function detectSectionType(title) {
  if (!title) return 'default';

  const lowerTitle = title.toLowerCase();

  // Practical/Actionable sections (amber)
  if (lowerTitle.match(/practical|strategy|steps|how to|guide|framework|approach/)) {
    return 'practical';
  }

  // Warning/Mistake sections (red)
  if (lowerTitle.match(/mistake|avoid|pitfall|warning|don't|error|problem|issue|caution/)) {
    return 'warning';
  }

  // Important/Key concept sections (green)
  if (lowerTitle.match(/key|important|critical|essential|fundamental|core|summary|takeaway|solution/)) {
    return 'important';
  }

  // Example/Exercise sections (blue)
  if (lowerTitle.match(/example|exercise|practice|demo|illustration|code/)) {
    return 'example';
  }

  // Case Study / Scenario (purple) - deep engagement
  if (lowerTitle.match(/case study|scenario|real world|story|context|situation/)) {
    return 'case_study';
  }

  // Reflection / Thought (teal) - metacognition
  if (lowerTitle.match(/reflect|think|consider|question|ask yourself|pause/)) {
    return 'reflection';
  }

  // Quiz / Check (indigo) - interactivity
  if (lowerTitle.match(/quiz|check|test|assess|knowledge|understanding|challenge/)) {
    return 'quiz';
  }

  // Tip / Pro-tip (cyan) - quick value
  if (lowerTitle.match(/tip|trick|hack|shortcut|hint|note/)) {
    return 'tip';
  }

  // Quote / Insight (gray/quote style) - authority
  if (lowerTitle.match(/quote|insight|wisdom|perspective|expert/)) {
    return 'quote';
  }

  return 'default';
}

/**
 * Parses markdown content into structured sections
 * @param {string} markdown - Raw markdown content
 * @returns {Array} Array of section objects with cards
 */
export function parseMarkdownIntoSections(markdown) {
  if (!markdown || typeof markdown !== 'string') {
    return [];
  }

  const lines = markdown.split('\n');
  const sections = [];
  let currentSection = null;
  let currentCard = null;
  let buffer = [];

  const flushBuffer = () => {
    if (buffer.length === 0) return '';
    const content = buffer.join('\n').trim();
    buffer = [];
    return content;
  };

  const flushCard = () => {
    if (currentCard) {
      currentCard.content = flushBuffer();
      if (currentSection) {
        currentSection.cards.push(currentCard);
      }
      currentCard = null;
    }
  };

  const flushSection = () => {
    flushCard();
    if (currentSection) {
      // Add any remaining content as intro
      const remaining = flushBuffer();
      if (remaining) {
        currentSection.intro = (currentSection.intro || '') + '\n' + remaining;
      }
      sections.push(currentSection);
      currentSection = null;
    }
  };

  lines.forEach((line, index) => {
    // Check for ## header (top-level section)
    if (line.match(/^##\s+(.+)$/)) {
      flushSection();
      const title = line.replace(/^##\s+/, '').trim();
      currentSection = {
        title,
        intro: '',
        cards: [],
        level: 2,
        type: detectSectionType(title)
      };
    }
    // Check for ### header (card within section)
    else if (line.match(/^###\s+(.+)$/)) {
      flushCard();
      // Flush buffer to section intro if no card exists yet
      if (currentSection && currentSection.cards.length === 0) {
        currentSection.intro = flushBuffer();
      }
      const title = line.replace(/^###\s+/, '').trim();
      currentCard = {
        title,
        content: '',
        level: 3,
        type: detectSectionType(title)
      };
    }
    // Regular content
    else {
      buffer.push(line);
    }
  });

  // Flush any remaining content
  flushSection();

  // Handle content before first ## header
  const finalBuffer = flushBuffer();
  if (finalBuffer && sections.length === 0) {
    // If no sections at all, create a default section
    sections.push({
      title: null,
      intro: finalBuffer,
      cards: [],
      level: 0,
      type: 'default'
    });
  }

  return sections;
}

/**
 * Validates and cleans parsed sections
 * @param {Array} sections - Parsed sections array
 * @returns {Array} Cleaned sections
 */
export function cleanSections(sections) {
  return sections.filter(section => {
    // Keep sections that have either a title, intro content, or cards
    return section.title || section.intro?.trim() || section.cards.length > 0;
  }).map(section => ({
    ...section,
    intro: section.intro?.trim() || '',
    cards: section.cards.filter(card => card.content?.trim())
  }));
}
