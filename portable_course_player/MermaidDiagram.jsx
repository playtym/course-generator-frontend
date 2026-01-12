import React, { useEffect, useRef, useState, memo } from 'react';
import mermaid from 'mermaid';

// Initialize mermaid with proper configuration
// Text wrapping enabled to prevent cutoff
mermaid.initialize({
    startOnLoad: false,
    theme: 'base',
    securityLevel: 'loose',
    fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
    flowchart: {
        htmlLabels: true,
        curve: 'basis',
        wrap: true, // Enable text wrapping to prevent cutoff
        useMaxWidth: true,
        padding: 15,
    },
    themeVariables: {
        // Light backgrounds for all node types
        primaryColor: '#dbeafe',
        primaryBorderColor: '#2563eb',
        secondaryColor: '#fef3c7',
        tertiaryColor: '#e0e7ff',

        // Force dark text everywhere
        primaryTextColor: '#1f2937',
        secondaryTextColor: '#1f2937',
        tertiaryTextColor: '#1f2937',
        textColor: '#1f2937',
        nodeTextColor: '#1f2937',
        labelTextColor: '#1f2937',
        actorTextColor: '#1f2937',

        // Line colors
        lineColor: '#6b7280',

        // Node styling
        nodeBorder: '#2563eb',

        // Backgrounds
        background: '#ffffff',
        mainBkg: '#dbeafe',
        secondBkg: '#fef3c7',
        tertiaryBkg: '#e0e7ff',

        // Cluster/subgraph
        clusterBkg: '#f8fafc',
        clusterBorder: '#94a3b8',

        // Edge labels
        edgeLabelBackground: '#ffffff',

        // Font
        fontSize: '14px',
    }
});

// Counter for unique IDs across component instances
let idCounter = 0;

/**
 * Post-process the SVG to ensure all text is dark and readable
 */
function postProcessSvg(svgString) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgString, 'image/svg+xml');
    const svg = doc.documentElement;

    // Set a light background on the SVG itself
    svg.style.backgroundColor = '#ffffff';

    // 1. Fix ALL text elements
    const textSelectors = [
        'text',
        'tspan',
        '.nodeLabel',
        '.edgeLabel',
        '.label',
        '.labelText',
        '.cluster-label',
        '.actor',
        '.messageText',
        '.loopText',
        '.noteText',
        '[class*="label"]',
        '[class*="text"]',
        '[class*="Text"]',
        'foreignObject span',
        'foreignObject div',
        'foreignObject p',
    ].join(', ');

    const textElements = doc.querySelectorAll(textSelectors);
    textElements.forEach(el => {
        el.setAttribute('fill', '#1f2937');
        el.setAttribute('color', '#1f2937');
        el.style.setProperty('fill', '#1f2937', 'important');
        el.style.setProperty('color', '#1f2937', 'important');
        el.style.setProperty('opacity', '1', 'important');
        el.style.setProperty('font-weight', '500', 'important');
    });

    // 2. Fix foreignObject elements
    const foreignObjects = doc.querySelectorAll('foreignObject');
    foreignObjects.forEach(fo => {
        const allElements = fo.querySelectorAll('*');
        allElements.forEach(el => {
            el.style.setProperty('color', '#1f2937', 'important');
            el.style.setProperty('fill', '#1f2937', 'important');
        });
    });

    // 3. Fix node shapes - ensure light backgrounds
    const shapeSelectors = [
        '.node rect',
        '.node circle',
        '.node ellipse',
        '.node polygon',
        '.node path',
        'rect.basic',
        '.flowchart-label rect',
        '[class*="node"] rect',
        '[class*="node"] polygon',
    ].join(', ');

    const shapes = doc.querySelectorAll(shapeSelectors);
    shapes.forEach(shape => {
        const currentFill = shape.getAttribute('fill');
        if (isDarkColor(currentFill)) {
            shape.setAttribute('fill', '#dbeafe');
            shape.style.setProperty('fill', '#dbeafe', 'important');
        }
        if (!shape.getAttribute('stroke') || shape.getAttribute('stroke') === 'none') {
            shape.setAttribute('stroke', '#2563eb');
        }
    });

    // 4. Fix cluster/subgraph backgrounds
    const clusters = doc.querySelectorAll('.cluster rect, .cluster-bg, [class*="cluster"] rect');
    clusters.forEach(cluster => {
        const currentFill = cluster.getAttribute('fill');
        if (isDarkColor(currentFill)) {
            cluster.setAttribute('fill', '#f8fafc');
            cluster.style.setProperty('fill', '#f8fafc', 'important');
        }
    });

    // 5. Fix edge labels background
    const edgeLabelBgs = doc.querySelectorAll('.edgeLabel rect, .edgePath rect, [class*="edgeLabel"] rect');
    edgeLabelBgs.forEach(bg => {
        bg.setAttribute('fill', '#ffffff');
        bg.style.setProperty('fill', '#ffffff', 'important');
    });

    // 6. Fix any dark rectangles
    const allRects = doc.querySelectorAll('rect');
    allRects.forEach(rect => {
        const fill = rect.getAttribute('fill');
        if (fill === '#000' || fill === '#000000' || fill === 'black' || fill === 'rgb(0, 0, 0)') {
            rect.setAttribute('fill', '#dbeafe');
            rect.style.setProperty('fill', '#dbeafe', 'important');
        }
    });

    const serializer = new XMLSerializer();
    return serializer.serializeToString(doc);
}

/**
 * Check if a color is dark
 */
function isDarkColor(color) {
    if (!color || color === 'none' || color === 'transparent') {
        return false;
    }

    if (color.startsWith('#')) {
        const hex = color.slice(1);
        let r, g, b;

        if (hex.length === 3) {
            r = parseInt(hex[0] + hex[0], 16);
            g = parseInt(hex[1] + hex[1], 16);
            b = parseInt(hex[2] + hex[2], 16);
        } else if (hex.length === 6) {
            r = parseInt(hex.slice(0, 2), 16);
            g = parseInt(hex.slice(2, 4), 16);
            b = parseInt(hex.slice(4, 6), 16);
        } else {
            return false;
        }

        const luminance = (0.299 * r + 0.587 * g + 0.114 * b);
        return luminance < 128;
    }

    if (color.startsWith('rgb')) {
        const match = color.match(/\d+/g);
        if (match && match.length >= 3) {
            const r = parseInt(match[0]);
            const g = parseInt(match[1]);
            const b = parseInt(match[2]);
            const luminance = (0.299 * r + 0.587 * g + 0.114 * b);
            return luminance < 128;
        }
    }

    const darkColors = ['black', 'darkblue', 'darkgreen', 'darkred', 'navy', 'maroon', 'purple'];
    return darkColors.includes(color.toLowerCase());
}

/**
 * MermaidDiagram component - wrapped with React.memo to prevent unnecessary re-renders
 */
const MermaidDiagram = memo(function MermaidDiagram({ chart }) {
    const [svg, setSvg] = useState('');
    const [error, setError] = useState(null);
    const [isRendering, setIsRendering] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const [isHovered, setIsHovered] = useState(false);

    // Create a stable unique ID for this component instance
    const instanceId = useRef(`mermaid-${Date.now()}-${++idCounter}`);

    // Track the last successfully rendered chart
    const lastRenderedChart = useRef(null);

    useEffect(() => {
        // Skip if already rendered with same chart
        if (lastRenderedChart.current === chart && svg) {
            return;
        }

        if (!chart) {
            setSvg('');
            return;
        }

        // Prevent duplicate renders while one is in progress
        if (isRendering) {
            return;
        }

        const renderDiagram = async () => {
            setIsRendering(true);

            try {
                setError(null);

                // Generate a unique ID for each render to avoid mermaid caching issues
                const renderId = `${instanceId.current}-${Date.now()}`;

                // Render the mermaid diagram
                const { svg: renderedSvg } = await mermaid.render(renderId, chart);

                // Post-process to ensure proper colors
                const processedSvg = postProcessSvg(renderedSvg);

                lastRenderedChart.current = chart;
                setSvg(processedSvg);
            } catch (err) {
                console.error('Mermaid rendering error:', err);
                setError(err.message);
                setSvg('');
            } finally {
                setIsRendering(false);
            }
        };

        renderDiagram();
    }, [chart]); // Only depend on chart, not svg or isRendering

    // Close modal on Escape key
    useEffect(() => {
        const handleEscape = (e) => {
            if (e.key === 'Escape' && isExpanded) {
                setIsExpanded(false);
            }
        };

        if (isExpanded) {
            document.addEventListener('keydown', handleEscape);
            // Prevent body scroll when modal is open
            document.body.style.overflow = 'hidden';
        }

        return () => {
            document.removeEventListener('keydown', handleEscape);
            document.body.style.overflow = 'unset';
        };
    }, [isExpanded]);

    const handleExpand = () => {
        setIsExpanded(true);
    };

    const handleClose = () => {
        setIsExpanded(false);
    };

    if (error) {
        return (
            <div className="bg-red-50 border border-red-200 rounded p-4 my-4 font-mono text-sm text-red-600">
                Mermaid Diagram Error: {error}
                <pre className="mt-2 text-xs text-gray-500 whitespace-pre-wrap">{chart}</pre>
            </div>
        );
    }

    if (!svg) {
        return (
            <div className="flex justify-center items-center py-8 bg-gray-50 rounded border border-gray-100 animate-pulse">
                <span className="text-gray-400 text-sm">Rendering Diagram...</span>
            </div>
        );
    }

    return (
        <>
            <div 
                className="relative my-6 group"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
            >
                {/* Expand Button */}
                <button
                    onClick={handleExpand}
                    className={`absolute top-2 right-2 p-1.5 bg-white/90 backdrop-blur-sm border border-gray-200 rounded-lg shadow-sm text-gray-500 hover:text-blue-600 hover:border-blue-200 transition-all z-10 ${
                        isHovered ? 'opacity-100' : 'opacity-0'
                    }`}
                    title="Expand Diagram"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="15 3 21 3 21 9"></polyline>
                        <polyline points="9 21 3 21 3 15"></polyline>
                        <line x1="21" y1="3" x2="14" y2="10"></line>
                        <line x1="3" y1="21" x2="10" y2="14"></line>
                    </svg>
                </button>

                <div 
                    className="overflow-x-auto bg-white rounded-lg border border-gray-100 shadow-sm p-4 flex justify-center hover:shadow-md transition-all cursor-zoom-in"
                    onClick={handleExpand}
                    dangerouslySetInnerHTML={{ __html: svg }} 
                />
            </div>

            {/* Expanded Modal */}
            {isExpanded && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-white/95 backdrop-blur-sm p-8">
                    <button 
                        onClick={handleClose}
                        className="absolute top-6 right-6 p-2 bg-gray-100 hover:bg-gray-200 rounded-full text-gray-600 transition-colors z-50"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                    
                    <div 
                        className="max-w-full max-h-full overflow-auto p-4 flex justify-center items-center"
                        dangerouslySetInnerHTML={{ __html: svg }}
                        style={{ transform: 'scale(1.2)' }}
                    />
                </div>
            )}
        </>
    );
});

export default MermaidDiagram;
