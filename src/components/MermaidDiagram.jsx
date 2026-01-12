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

    const handleBackdropClick = (e) => {
        // Only close if clicking the backdrop, not the content
        if (e.target === e.currentTarget) {
            handleClose();
        }
    };

    if (error) {
        return (
            <div className="my-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                <p className="font-medium">Error rendering diagram</p>
                <p className="text-sm mt-1">{error}</p>
            </div>
        );
    }

    // Only show loading if we have no SVG yet - keep showing old diagram during re-renders
    if (!svg && isRendering) {
        return (
            <div className="my-4 flex justify-center items-center h-32 bg-gray-50 rounded-lg">
                <div className="text-gray-500">Loading diagram...</div>
            </div>
        );
    }

    return (
        <>
            {/* Compact preview container */}
            <div
                className="my-4 relative group"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
            >
                <div
                    className="mermaid-preview-container bg-white rounded-lg p-4 border border-gray-200 cursor-zoom-in transition-all duration-200 hover:border-blue-400 hover:shadow-lg relative overflow-hidden flex justify-center"
                    onClick={handleExpand}
                    style={{
                        maxHeight: '600px'
                    }}
                >
                    {/* Native-size diagram (cropped by container) */}
                    <div
                        className="mermaid-native"
                        dangerouslySetInnerHTML={{ __html: svg }}
                    />

                    {/* Desktop: centered expand icon on hover only */}
                    {isHovered && (
                        <div className="hidden md:flex absolute inset-0 bg-blue-50 bg-opacity-30 rounded-lg items-center justify-center pointer-events-none">
                            <div className="bg-white rounded-full p-3 shadow-lg">
                                <svg
                                    className="w-6 h-6 text-blue-600"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"
                                    />
                                </svg>
                            </div>
                        </div>
                    )}

                    {/* Mobile: always-visible corner icon */}
                    <div className="md:hidden absolute top-2 right-2 bg-white rounded-full p-2 shadow-md">
                        <svg
                            className="w-4 h-4 text-gray-600"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"
                            />
                        </svg>
                    </div>
                </div>

                {/* Optional tooltip on desktop hover */}
                <div className="hidden md:block text-xs text-gray-500 text-center mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    Click to expand
                </div>
            </div>

            {/* Expanded modal */}
            {isExpanded && (
                <div
                    className="mermaid-modal-overlay fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8"
                    style={{
                        backgroundColor: 'rgba(0, 0, 0, 0.75)'
                    }}
                    onClick={handleBackdropClick}
                >
                    {/* Modal content */}
                    <div
                        className="mermaid-modal-content bg-white rounded-lg shadow-2xl relative w-full h-full md:w-11/12 md:h-5/6 md:max-w-6xl overflow-auto"
                        style={{
                            maxHeight: '90vh'
                        }}
                    >
                        {/* Close button */}
                        <button
                            className="sticky top-4 right-4 float-right z-10 bg-white rounded-full p-2 shadow-lg hover:bg-gray-100 transition-colors"
                            onClick={handleClose}
                            aria-label="Close"
                        >
                            <svg
                                className="w-6 h-6 text-gray-600"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M6 18L18 6M6 6l12 12"
                                />
                            </svg>
                        </button>

                        {/* Full-size diagram */}
                        <div
                            className="p-8 flex justify-center items-start"
                            dangerouslySetInnerHTML={{ __html: svg }}
                        />
                    </div>
                </div>
            )}
        </>
    );
});

export default MermaidDiagram;
