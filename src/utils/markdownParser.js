/**
 * Custom Markdown Parser for Course Content
 * Splits markdown into hierarchical sections based on ## and ### headers
 */

/**
 * Strips redundant header information from markdown content
 * Removes patterns like:
 * - First H1 that matches the sub-block title
 * - "Block X, Sub-block Y" labels
 * - Horizontal rules at the start
 * - Duplicate H1s after the header block
 * @param {string} markdown - Raw markdown content
 * @returns {string} Cleaned markdown
 */
function stripRedundantHeaders(markdown) {
  if (!markdown || typeof markdown !== 'string') return markdown;
  
  let lines = markdown.split('\n');
  let cleanedLines = [];
  let inHeaderBlock = true; // Track if we're still in the initial header block
  let seenFirstH1 = false;
  let skipNextHorizontalRule = false;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmedLine = line.trim();
    
    // Skip "Block X, Sub-block Y" patterns (bold or plain)
    if (/^\*{0,2}Block\s+\d+,?\s*Sub-?block\s*\d+\*{0,2}$/i.test(trimmedLine)) {
      continue;
    }
    
    // Skip horizontal rules at the start (before real content)
    if (inHeaderBlock && /^-{3,}$|^_{3,}$|^\*{3,}$/.test(trimmedLine)) {
      continue;
    }
    
    // Handle H1 headers
    if (trimmedLine.startsWith('# ')) {
      if (!seenFirstH1) {
        // Skip the first H1 (it's the title, which is already shown in the UI)
        seenFirstH1 = true;
        continue;
      } else if (inHeaderBlock) {
        // Skip duplicate H1s in the header block
        continue;
      }
    }
    
    // Once we hit real content (not headers, not metadata), we're out of the header block
    if (trimmedLine.length > 0 && !trimmedLine.startsWith('#') && !/^-{3,}$|^_{3,}$|^\*{3,}$/.test(trimmedLine)) {
      inHeaderBlock = false;
    }
    
    cleanedLines.push(line);
  }
  
  return cleanedLines.join('\n').trim();
}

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
  if (lowerTitle.match(/example|exercise|practice|demo|illustration/)) {
    return 'example';
  }

  // Diagram / Architecture (new)
  if (lowerTitle.match(/diagram|architecture|blueprint|flowchart|schema|system/)) {
    return 'diagram';
  }

  // Code / Implementation (new)
  if (lowerTitle.match(/implementation|code|function|snippet|algorithm|script/)) {
    return 'code';
  }

  // Visual / Process / Animation (new)
  if (lowerTitle.match(/process|flow|animation|visual|walkthrough/)) {
    return 'process'; 
  }

  // Core Concept / Structure (Split layout)
  if (lowerTitle.match(/concept|theory|principle|model|how it works|background|context|economics|strategy|analysis/)) {
      return 'concept';
  }

  // Case Study / Scenario (purple) - deep engagement
  if (lowerTitle.match(/case study|scenario|real world|story|situation/)) {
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
 * Computes content metrics for adaptive layout selection
 * @param {string} content - Card content
 * @returns {Object} Content metrics
 */
function computeContentMetrics(content) {
  if (!content) return { wordCount: 0, hasImage: false, hasCodeBlock: false, listCount: 0, blockquoteCount: 0, hasMermaid: false, rawContent: '' };
  
  const wordCount = content.split(/\s+/).filter(w => w.length > 0).length;
  const hasImage = /!\[.*?\]\(.*?\)|\.(png|jpg|jpeg|gif|svg|webp)/i.test(content);
  const hasCodeBlock = /```[\s\S]*?```/.test(content);
  const hasMermaid = /```mermaid/.test(content);
  
  // Count list items (both ordered and unordered)
  const listMatches = content.match(/^\s*[-*+]\s|^\s*\d+\.\s/gm);
  const listCount = listMatches ? listMatches.length : 0;
  
  // Count blockquotes
  const blockquoteMatches = content.match(/^\s*>/gm);
  const blockquoteCount = blockquoteMatches ? blockquoteMatches.length : 0;

  // New Detection Patterns
  const hasBigNumberPattern = /(\d+(?:\.\d+)?%|\$\d+(?:\.\d+)?(?:k|m|b)?|\d+(?:,\d+)*\+)/i.test(content);
  const hasProsConsPattern = /Pros:|Cons:|Advantages:|Disadvantages:|Strenths:|Weaknesses:/i.test(content);
  const hasDialoguePattern = /\*\*(.*?)\*\*:\s/g.test(content); // e.g., "**Alice**: Hello"
  const hasLinkListPattern = (content.match(/\[.*?\]\(.*?\)/g) || []).length >= 3 && listCount >= 3; 
  const hasPhasePattern = /^\s*[-*+]\s*\**\s*(Phase \d+|Step \d+|20\d\d|19\d\d)\s*\**/im.test(content);
  // A -> B -> C pattern (must have at least 2 arrows)
  const hasFlowPattern = (content.match(/\s(-{1,2}>|={1,2}>|→)\s/g) || []).length >= 2;
  // Check for horizontal rule separators for slideshows (at least one ---)
  const hasSlideshowSeparator = (content.match(/\n---\n/g) || []).length >= 1;

  return { wordCount, hasImage, hasCodeBlock, listCount, blockquoteCount, hasMermaid, hasBigNumberPattern, hasProsConsPattern, hasDialoguePattern, hasLinkListPattern, hasPhasePattern, hasFlowPattern, hasSlideshowSeparator, rawContent: content };
}

/**
 * Determines density layout based on content metrics
 * @param {Object} metrics - Content metrics
 * @param {string} baseType - Base section type from title detection
 * @returns {string} Density layout type
 */
function determineDensityLayout(metrics, baseType) {
  const { wordCount, hasImage, hasCodeBlock, listCount, blockquoteCount, hasMermaid, hasBigNumberPattern, hasProsConsPattern, hasDialoguePattern, hasLinkListPattern, hasPhasePattern, hasFlowPattern, hasSlideshowSeparator } = metrics;
  
  /* --- HIGH PRIORITY OVERRIDES --- */
  
  // 1. TERMINAL LAYOUT (Highest Priority for Code)
  // Any card containing a code block MUST use the empty 'terminal' layout to avoid "Box in Box" rendering issues.
  // This takes precedence over everything except maybe slideshows? No, even in slideshows, code needs care.
  if (hasCodeBlock) {
     return 'terminal';
  }

  // -1. Slideshow (Explicit Separator)
  if (hasSlideshowSeparator) return 'slideshow';

  // 0. Process Flow (Visual Sequence)
  if (hasFlowPattern) return 'process-flow';

  // 1. Comparison Layout (Pros/Cons)
  if (hasProsConsPattern && listCount >= 2) return 'comparison';

  // 2. Resource Grid (Many links)
  if (hasLinkListPattern && !hasCodeBlock) return 'resource';

  // 3. Conversation (Dialogue)
  if (hasDialoguePattern && listCount >= 2) return 'conversation';

  // 4. Timeline (Dates/Phases)
  if (hasPhasePattern && listCount >= 3) return 'timeline';

  // 5. Stat Card (Short text with Big Number)
  if (hasBigNumberPattern && wordCount < 60 && !hasImage && !hasCodeBlock) return 'stat';


  /* --- STANDARD DENSITY RULES --- */
  
  // Mermaid diagrams get special treatment
  if (hasMermaid) return 'diagram';


  // Micro: Very short content (tips, single facts)
  if (wordCount < 50 && !hasImage && !hasCodeBlock) return 'micro';
  
  // Media-Focus: Image-heavy with short text
  if (hasImage && wordCount < 150) return 'media-focus';
  
  // Pullquote: Blockquote-dominant content
  if (blockquoteCount >= 1 && wordCount < 100) return 'pullquote';
  
  // Checklist: Step-by-step content
  if (listCount >= 3 && wordCount < 300 && !hasCodeBlock) return 'checklist';
  
  // Longform: Substantial text content
  if (wordCount > 400) return 'longform';
  
  // Default to base type layout
  return null;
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

  // Strip redundant headers before parsing
  const cleanedMarkdown = stripRedundantHeaders(markdown);

  const lines = cleanedMarkdown.split('\n');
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
      
      // Compute content metrics for adaptive layout
      const metrics = computeContentMetrics(currentCard.content);
      currentCard.metrics = metrics;
      
      // Determine density layout based on metrics
      const densityLayout = determineDensityLayout(metrics, currentCard.type);
      if (densityLayout) {
        currentCard.densityLayout = densityLayout;
      }
      
      // Smart Type Refinement based on Content
      // If content contains a Mermaid diagram, force type to 'diagram'
      if (currentCard.content.includes('```mermaid')) {
        currentCard.type = 'diagram';
      }
      
      // If content is primarily a code block, upgrade to 'code' (Terminal) layout
      // Look for code blocks that are not just small inline snippets
      else if ((currentCard.type === 'example' || currentCard.type === 'default') && 
               currentCard.content.match(/```(python|js|javascript|java|cpp|c\+\+|ts|typescript|go|rust|bash|sh|sql)/) &&
               currentCard.content.length < 800) { 
          currentCard.type = 'code';
      }
      
      // If content has an image but is just 'default', we might want to keep it default to show the inline image style,
      // OR upgrade to 'process' if it looks like a GIF/Animation.
      else if ((currentCard.type === 'default' || currentCard.type === 'concept') && 
               currentCard.content.match(/\.gif/i)) {
          currentCard.type = 'process';
      }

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
  }).map(section => {
    let cleanedIntro = section.intro?.trim() || '';
    const cleanedCards = section.cards.filter(card => card.content?.trim());
    let sectionType = section.type;

    // Content-Based Type Upgrading for Sections (Top-Level)
    // If a section has no specific type (or is just 'example'), but typically contains
    // rich media in the intro, let's upgrade the WHOLE section to a specialized card.
    if (cleanedIntro) {
        if (cleanedIntro.includes('```mermaid')) {
            sectionType = 'diagram';
        } else if (cleanedIntro.match(/```(python|js|javascript|java|cpp|c\+\+|ts|typescript|go|rust|bash|sh|sql)/)) {
            sectionType = 'code';
        } else if (cleanedIntro.match(/\.gif/i)) {
            sectionType = 'process';
        } 
        // Text-Based Semantic Upgrading for Variety
        else if (section.title) { 
             const lower = section.title.toLowerCase();
             if (lower.match(/history|story|background|context|perspective|overview|concept|theory|principle|definition/)) {
                 sectionType = 'editorial';
             } else if (lower.match(/note|memo|scratchpad|observation|field note|takeaway|summary|key point/)) {
                 sectionType = 'notebook'; // Monospace "Field Notes" style
             } else if (lower.match(/tip|hint|trick|clue/)) {
                 sectionType = 'tip'; // Compact layout with blue side strip
             } else if (lower.match(/warning|caution|watch out|alert/)) {
                 sectionType = 'warning'; // Compact layout with red/orange
             }
        }
    }

    // Auto-Promotion Logic:
    // If a section has content (intro) but NO cards, and the section itself has a specific type (e.g., 'diagram'),
    // we convert the intro into a Card so it gets the specialized layout.
    // Modified to include checks for 'code' and 'diagram' even if originally 'example'.
    if (cleanedIntro && cleanedCards.length === 0 && ['diagram', 'code', 'process', 'case_study', 'concept', 'editorial', 'notebook', 'tip', 'warning'].includes(sectionType)) {
       const promotedCard = {
           title: null, // Let the layout decide (usually Card Component uses partial title or nothing)
           content: cleanedIntro,
           type: sectionType,
           level: 3
       };
       return {
           ...section,
           type: sectionType, // Ensure the container knows the new type
           intro: '', 
           cards: [promotedCard]
       };
    }

    return {
      ...section,
      type: sectionType,
      intro: cleanedIntro,
      cards: cleanedCards
    };
  });
}
