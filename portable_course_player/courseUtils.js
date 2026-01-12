// courseUtils.js
// Utility functions for parsing markdown content and detecting lesson themes.

/**
 * Detects the type of section/slide based on its title keywords.
 * Maps meaningful keywords to theme types (quiz, reflection, warning, etc.)
 */
export const detectSectionType = (title) => {
    if (!title) return 'default';
    const t = title.toLowerCase();
    
    // Interactive
    if (t.match(/quiz|check|test|assess/)) return 'quiz';
    if (t.match(/reflection|think|pause|ask yourself/)) return 'reflection';
    if (t.match(/case study|scenario|simulation/)) return 'simulation';
    
    // Content Types
    if (t.match(/practical|steps|how to|guide/)) return 'practical';
    if (t.match(/warning|mistake|avoid|pitfall/)) return 'warning';
    if (t.match(/important|key|summary|takeaway/)) return 'important';
    if (t.match(/quote|insight|wisdom/)) return 'quote';
    
    return 'default';
};

/**
 * Returns a theme configuration (Icon + Color) for a given section type.
 */
export const getTheme = (type) => {
    switch(type) {
        case 'practical': return { icon: '🛠️', color: 'amber' };
        case 'warning': return { icon: '⚠️', color: 'red' };
        case 'important': return { icon: '⭐', color: 'green' };
        case 'quiz': return { icon: '❓', color: 'indigo' };
        case 'reflection': return { icon: '🤔', color: 'teal' };
        case 'simulation': return { icon: '🎓', color: 'violet' };
        case 'quote': return { icon: '💬', color: 'slate' };
        case 'completion': return { icon: '🎉', color: 'blue' };
        default: return { icon: '📄', color: 'slate' };
    }
};

/**
 * Parses raw Markdown text into a structured Array of Slide objects.
 * Handles:
 * - ## Section Headers (creates a cover slide)
 * - ### Sub-headers (creates detailed content slides)
 * - Introduction text (appended to section cover)
 */
export function parseMarkdownIntoSlides(markdown) {
    if (!markdown) return [];

    const lines = markdown.split('\n');
    const sections = [];
    let currentSection = null;
    let currentCard = null;
    let buffer = [];

    const flushCard = () => {
        if (currentCard) {
            currentCard.content = buffer.join('\n').trim();
            if (currentSection) currentSection.cards.push(currentCard);
            currentCard = null;
            buffer = [];
        }
    };
    
    const flushSection = () => {
        flushCard();
        if (currentSection) {
            sections.push(currentSection);
            currentSection = null;
        }
    }

    lines.forEach(line => {
        if (line.startsWith('## ')) {
            // New Section Found
            flushSection();
            const title = line.replace('## ', '').trim();
            currentSection = {
                title,
                type: detectSectionType(title),
                intro: '', // Will capture text before first ###
                cards: []
            };
            // Create implicit "Cover Card" for this section
            currentCard = {
                title: title,
                content: '',
                isIntro: true
            };
        } else if (line.startsWith('### ')) {
            // New Card/Slide Found within Section
            flushCard();
            const title = line.replace('### ', '').trim();
            currentCard = {
                title, 
                content: ''
            };
            // Handle orphan ### if no ## existed yet
            if (!currentSection) {
                 currentSection = { title: 'Introduction', type: 'default', cards: [] };
            }
        } else {
            buffer.push(line);
        }
    });
    flushSection();

    // Flatten hierarchial sections into a linear Slide Deck
    const slides = [];
    sections.forEach((sec, sIdx) => {
        sec.cards.forEach((card, cIdx) => {
            // Skip empty intro cards unless it's the *only* card in the section
            // (Prevents blank "Introduction" slides if there's no intro text)
            if (card.isIntro && !card.content && sec.cards.length > 1) return;
            
            slides.push({
                id: `s-${sIdx}-${cIdx}`,
                title: card.title,
                content: card.content,
                sectionType: sec.type,
                theme: getTheme(sec.type)
            });
        });
    });

    // Append Completion Slide
    if (slides.length > 0) {
        slides.push({
            id: 'complete',
            type: 'completion',
            title: 'Session Complete',
            content: 'You have finished this module.',
            theme: getTheme('completion'),
            sectionType: 'completion'
        });
    }

    return slides;
}
