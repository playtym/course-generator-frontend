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
        useMaxWidth: false, // Changed to false to allow natural width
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
        background: 'transparent',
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

    // Set transparent background on the SVG itself to match page background
    svg.style.backgroundColor = 'transparent';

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
 * @param {string} chart - The mermaid diagram definition string
 * @param {boolean} raw - If true, renders ONLY the SVG without container/modal/zoom (for external control)
 */
const MermaidDiagram = memo(function MermaidDiagram({ chart, raw = false }) {
    const [svg, setSvg] = useState('');
    const [error, setError] = useState(null);
    const [isRendering, setIsRendering] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const [zoomLevel, setZoomLevel] = useState(0.45); // Lower default to ensure full diagram visibility

    // Helper for whitespace management
    const contentRef = useRef(null);
    const [containerHeight, setContainerHeight] = useState('500px'); // Fixed initial height to prevent jump
    const [containerWidth, setContainerWidth] = useState('auto');

    useEffect(() => {
        if (contentRef.current) {
            // Measure the unscaled height/width of the content
            const unscaledHeight = contentRef.current.offsetHeight;
            const unscaledWidth = contentRef.current.offsetWidth;
            
            if (unscaledHeight > 0) {
                // Set the container size to match the scaled visual size
                setContainerHeight(`${Math.round(unscaledHeight * zoomLevel)}px`);
                // Width should be constrained to 100% of parent for centering, but can grow if needed for scroll
                setContainerWidth(`${Math.round(unscaledWidth * zoomLevel)}px`);
            }
        }
    }, [svg, zoomLevel]);

    // Create a stable unique ID for this component instance
    const instanceId = useRef(`mermaid-${Date.now()}-${++idCounter}`);

    // Track the last successfully rendered chart
    const lastRenderedChart = useRef(null);

    // Zoom controls
    const handleZoomIn = (e) => {
        e.stopPropagation(); // Prevent expand modal
        setZoomLevel(prev => Math.min(prev + 0.1, 2.0)); // Max 200% for detailed view
    };

    const handleZoomOut = (e) => {
        e.stopPropagation(); // Prevent expand modal
        setZoomLevel(prev => Math.max(prev - 0.1, 0.2)); // Min 20% for full overview
    };

    const handleZoomReset = (e) => {
        e.stopPropagation(); // Prevent expand modal
        setZoomLevel(0.45); // Reset to default
    };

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

                console.log('Rendering Mermaid diagram with ID:', renderId);
                console.log('Chart content:', chart);

                // Render the mermaid diagram
                const { svg: renderedSvg } = await mermaid.render(renderId, chart);

                console.log('Mermaid rendered successfully, SVG length:', renderedSvg?.length);

                // Post-process to ensure proper colors
                const processedSvg = postProcessSvg(renderedSvg);

                lastRenderedChart.current = chart;
                setSvg(processedSvg);
                console.log('SVG state updated');
            } catch (err) {
                console.error('Mermaid rendering error:', err);
                console.error('Failed chart:', chart);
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
        // If raw, return simple error text
        if (raw) return <div className="text-red-500 text-sm font-mono p-4 border border-red-200 bg-red-50 rounded">Mermaid Error: {error}</div>;
        
        return (
            <div className="my-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                <p className="font-medium">Error rendering diagram</p>
                <p className="text-sm mt-1">{error}</p>
            </div>
        );
    }

    // Only show loading if we have no SVG yet - keep showing old diagram during re-renders
    if (!svg && isRendering) {
         // If raw, just return a simple placeholder or null to avoid layout shift
        if (raw) return <div className="animate-pulse h-32 bg-gray-100 rounded-lg opacity-50" />;
        
        return (
            <div className="my-4 flex justify-center items-center h-32 bg-gray-50 rounded-lg">
                <div className="text-gray-500">Loading diagram...</div>
            </div>
        );
    }

    // RAW MODE: Return SVG with constrained box, scroll on container, and expand option
    if (raw) {
        return (
            <>
                <div 
                    className="mermaid-raw-container relative rounded-lg border border-gray-200 dark:border-gray-700 cursor-pointer group bg-white dark:bg-gray-900 inline-block"
                    onClick={handleExpand}
                    style={{ 
                        maxHeight: '400px',
                        maxWidth: '100%',
                        overflow: 'auto', // Always allow scrolling to prevent cutoff
                        scrollbarWidth: 'thin',
                        scrollbarColor: '#d1d5db transparent'
                    }}
                >
                    <style>{`
                        .mermaid-raw-container::-webkit-scrollbar {
                            width: 8px;
                            height: 8px;
                        }
                        .mermaid-raw-container::-webkit-scrollbar-track {
                            background: #f9fafb;
                        }
                        .mermaid-raw-container::-webkit-scrollbar-thumb {
                            background-color: #d1d5db;
                            border-radius: 4px;
                        }
                        .mermaid-raw-container::-webkit-scrollbar-thumb:hover {
                            background-color: #9ca3af;
                        }
                        .mermaid-raw-container::-webkit-scrollbar-corner {
                            background: #f9fafb;
                        }
                        .mermaid-expanded-container::-webkit-scrollbar {
                            width: 8px;
                            height: 8px;
                        }
                        .mermaid-expanded-container::-webkit-scrollbar-track {
                            background: #f1f5f9;
                        }
                        .mermaid-expanded-container::-webkit-scrollbar-thumb {
                            background-color: #94a3b8;
                            border-radius: 4px;
                        }
                        .mermaid-expanded-container::-webkit-scrollbar-thumb:hover {
                            background-color: #64748b;
                        }
                    `}</style>
                    <div className="p-4">
                        <div 
                            className="inline-block"
                            style={{
                                transform: `scale(${zoomLevel})`,
                                transformOrigin: 'top left'
                            }}
                            dangerouslySetInnerHTML={{ __html: svg }} 
                        />
                    </div>
                    
                    {/* Zoom controls */}
                    <div className="absolute bottom-2 left-2 flex gap-1 bg-white/90 dark:bg-gray-800/90 rounded-lg shadow-md p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                            onClick={handleZoomOut}
                            className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                            title="Zoom out"
                            aria-label="Zoom out"
                        >
                            <svg className="w-4 h-4 text-gray-600 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM13 10H7" />
                            </svg>
                        </button>
                        <button
                            onClick={handleZoomReset}
                            className="px-2 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors text-xs font-medium text-gray-600 dark:text-gray-300"
                            title="Reset zoom"
                            aria-label="Reset zoom"
                        >
                            {Math.round(zoomLevel * 100)}%
                        </button>
                        <button
                            onClick={handleZoomIn}
                            className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                            title="Zoom in"
                            aria-label="Zoom in"
                        >
                            <svg className="w-4 h-4 text-gray-600 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7" />
                            </svg>
                        </button>
                    </div>
                    
                    {/* Expand hint */}
                    <div className="absolute top-2 right-2 bg-white/90 dark:bg-gray-800/90 rounded-full p-1.5 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                        </svg>
                    </div>
                </div>
                
                {/* Expanded modal */}
                {isExpanded && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8"
                        style={{ backgroundColor: 'rgba(0, 0, 0, 0.75)' }}
                        onClick={handleBackdropClick}
                    >
                        <div
                            className="mermaid-expanded-container bg-white dark:bg-gray-900 rounded-lg shadow-2xl relative overflow-auto"
                            style={{ 
                                maxWidth: '95vw',
                                maxHeight: '90vh',
                                scrollbarWidth: 'thin',
                                scrollbarColor: '#94a3b8 #f1f5f9'
                            }}
                        >
                            <button
                                className="sticky top-4 right-4 float-right z-10 bg-white dark:bg-gray-800 rounded-full p-2 shadow-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                onClick={handleClose}
                                aria-label="Close"
                            >
                                <svg className="w-6 h-6 text-gray-600 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                            <div className="p-8 inline-block min-w-max" dangerouslySetInnerHTML={{ __html: svg }} />
                        </div>
                    </div>
                )}
            </>
        );
    }

    // LEGACY 'bare' MODE support (if used elsewhere)
    if (typeof bare !== 'undefined' && bare) {
         return (
            <div 
                className="border border-gray-200 rounded-lg bg-white inline-block"
                style={{ 
                    maxHeight: '400px',
                    maxWidth: '100%',
                    overflow: 'auto', 
                    scrollbarWidth: 'thin',
                    scrollbarColor: '#d1d5db #f9fafb'
                }}
            >
                <div className="p-4">
                    <div 
                        className="inline-block"
                        style={{
                            transform: `scale(${zoomLevel})`,
                            transformOrigin: 'top left'
                        }}
                        dangerouslySetInnerHTML={{ __html: svg }} 
                    />
                </div>
            </div>
         );
    }


    return (
        <div className="my-6 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden bg-white dark:bg-gray-900 shadow-sm block w-full">
            {/* Compact preview container */}
            <div
                className="mermaid-preview-container relative cursor-zoom-in group"
                onClick={handleExpand}
                style={{
                    maxHeight: '500px',
                    width: '100%',
                    overflow: 'auto', // Always allow scrolling to prevent cutoff
                    scrollbarWidth: 'thin',
                    scrollbarColor: 'rgba(203, 213, 225, 0.5) transparent'
                }}
            >
                <style>{`
                    .mermaid-preview-container::-webkit-scrollbar {
                        width: 6px;
                        height: 6px;
                    }
                    .mermaid-preview-container::-webkit-scrollbar-track {
                        background: transparent;
                    }
                    .mermaid-preview-container::-webkit-scrollbar-thumb {
                        background-color: rgba(203, 213, 225, 0.5);
                        border-radius: 10px;
                    }
                    .mermaid-preview-container:hover::-webkit-scrollbar-thumb {
                        background-color: rgba(148, 163, 184, 0.8);
                    }
                    .mermaid-preview-container::-webkit-scrollbar-thumb:hover {
                        background-color: rgba(100, 116, 139, 1);
                    }
                `}</style>
                
                {/* Native-size diagram scaled down for overview - Centered */}
                <div className="p-6 min-h-[150px] flex items-start justify-center w-fit min-w-full mx-auto">
                        {/* Wrapper to clip whitespace from transform scale */}
                    <div style={{ 
                        height: containerHeight, 
                        width: containerWidth, 
                        minHeight: '50px', 
                        transition: 'all 0.2s ease-out',
                        overflow: 'hidden' // Clip invisible overflow from scaled element
                    }}>
                        <div
                            ref={contentRef}
                            className="inline-block origin-top-left"
                            style={{
                                transform: `scale(${zoomLevel})`,
                                // transformOrigin is handled by tailwind class
                            }}
                            dangerouslySetInnerHTML={{ __html: svg }}
                        />
                    </div>
                </div>

                {/* Hover overlay for quick expand */}
                <div className="absolute inset-0 bg-blue-50/0 group-hover:bg-blue-50/5 transition-colors pointer-events-none" />
            </div>

            {/* Toolbar - Sticky Bottom */}
            <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-t border-gray-100 dark:bg-gray-800/50 dark:border-gray-700">
                <div className="flex items-center gap-1">
                     <span className="text-xs font-medium text-gray-500 uppercase tracking-wider mr-2">Zoom</span>
                    <button
                        onClick={handleZoomOut}
                        className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-white rounded-md shadow-sm border border-transparent hover:border-gray-200 transition-all"
                        title="Zoom out"
                        aria-label="Zoom out"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                        </svg>
                    </button>
                    <span className="px-2 text-xs font-mono font-medium text-gray-600 min-w-[3rem] text-center">
                        {Math.round(zoomLevel * 100)}%
                    </span>
                    <button
                        onClick={handleZoomIn}
                        className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-white rounded-md shadow-sm border border-transparent hover:border-gray-200 transition-all"
                        title="Zoom in"
                        aria-label="Zoom in"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                    </button>
                    <button
                        onClick={handleZoomReset}
                        className="ml-1 px-2 py-1 text-xs font-medium text-gray-500 hover:text-gray-700 hover:bg-white rounded-md shadow-sm border border-transparent hover:border-gray-200 transition-all"
                        title="Reset to default"
                    >
                        Reset
                    </button>
                </div>
                
                <button
                    onClick={handleExpand}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                    </svg>
                    Fullscreen
                </button>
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
                        className="mermaid-modal-content bg-white rounded-lg shadow-2xl relative overflow-auto"
                        style={{
                            maxWidth: '95vw',
                            maxHeight: '90vh',
                            scrollbarWidth: 'thin',
                            scrollbarColor: '#94a3b8 #f1f5f9'
                        }}
                    >
                        <style>{`
                            .mermaid-modal-content::-webkit-scrollbar {
                                width: 8px;
                                height: 8px;
                            }
                            .mermaid-modal-content::-webkit-scrollbar-track {
                                background: #f1f5f9;
                            }
                            .mermaid-modal-content::-webkit-scrollbar-thumb {
                                background-color: #94a3b8;
                                border-radius: 4px;
                            }
                            .mermaid-modal-content::-webkit-scrollbar-thumb:hover {
                                background-color: #64748b;
                            }
                        `}</style>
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

                        {/* Full-size diagram - inline-block ensures it takes natural width/height */}
                        <div
                            className="p-8 inline-block min-w-max"
                            dangerouslySetInnerHTML={{ __html: svg }}
                        />
                    </div>
                </div>
            )}
        </div>
    );
});

export default MermaidDiagram;
