import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import * as topojson from 'topojson-client';
import prefectureCentroidsData from '../data/japan.json';
import { useLanguage } from '../contexts/LanguageContext';

export default function JapanMap({ authors, onAuthorSelect, selectedAuthor }) {
  const { language } = useLanguage();
  const svgRef = useRef(null);
  const containerRef = useRef(null);
  const zoomRef = useRef(null);
  const simulationRef = useRef(null);
  const nodesRef = useRef([]);
  const [dimensions, setDimensions] = useState({ width: 800, height: 700 });
  const [currentZoom, setCurrentZoom] = useState(1);
  const [japanGeoData, setJapanGeoData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  // マーカーの基本サイズ（SP: 24×24, PC: 28×28）
  const MARKER_RADIUS = isMobile ? 12 : 14;
  const MARKER_IMAGE_SIZE = MARKER_RADIUS * 2 - (isMobile ? 2 : 4);

  // Load Japan map data from online source
  useEffect(() => {
    const loadMapData = async () => {
      try {
        setIsLoading(true);
        
        // Try multiple sources for Japan map data
        const sources = [
          {
            name: 'world-atlas countries (TopoJSON)',
            url: 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json',
            isTopojson: true,
            filter: (features) => features.filter(f => f.properties.name === 'Japan')
          },
          {
            name: 'world-atlas countries detailed (TopoJSON)',
            url: 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json',
            isTopojson: true,
            filter: (features) => features.filter(f => f.properties.name === 'Japan')
          },
          {
            name: 'dataofjapan land (GeoJSON)',
            url: 'https://raw.githubusercontent.com/dataofjapan/land/master/japan.geojson',
            isTopojson: false
          }
        ];
        
        for (const source of sources) {
          try {
            console.log(`Trying to load map from: ${source.name}`);
            const response = await fetch(source.url);
            
            if (response.ok) {
              const data = await response.json();
              let geoData;
              
              if (source.isTopojson) {
                // Convert TopoJSON to GeoJSON
                const objectKey = Object.keys(data.objects)[0];
                geoData = topojson.feature(data, data.objects[objectKey]);
                
                // Apply filter if provided
                if (source.filter) {
                  geoData.features = source.filter(geoData.features);
                }
              } else {
                geoData = data;
              }
              
              // Verify we have valid data
              if (geoData && geoData.features && geoData.features.length > 0) {
                console.log(`Successfully loaded map from: ${source.name}`, geoData);
                setJapanGeoData(geoData);
                setIsLoading(false);
                return;
              }
            }
          } catch (error) {
            console.warn(`Failed to load from ${source.name}:`, error);
          }
        }
        
        // If all sources fail
        console.error('All map data sources failed');
        setIsLoading(false);
        
      } catch (error) {
        console.error('Error loading Japan map data:', error);
        setIsLoading(false);
      }
    };
    
    loadMapData();
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const { width } = containerRef.current.getBoundingClientRect();
        const mobile = width < 480;
        setIsMobile(mobile);
        const minWidth = mobile ? width : 600;
        const aspectRatio = mobile ? 1.2 : 0.875;
        setDimensions({ 
          width: Math.max(minWidth, width), 
          height: Math.max(mobile ? 350 : 500, width * aspectRatio) 
        });
      }
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!svgRef.current || !japanGeoData) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const { width, height } = dimensions;
    
    // Create projection for Japan
    const projection = d3.geoMercator()
      .center([137, 38])
      .scale(width * 2.8)
      .translate([width / 2, height / 2]);

    const pathGenerator = d3.geoPath().projection(projection);

    // Create main group for zoom transformation
    const mainGroup = svg.append('g').attr('class', 'main-group');

    // Draw prefecture boundaries
    const mapGroup = mainGroup.append('g').attr('class', 'map-group');
    
    mapGroup.selectAll('path')
      .data(japanGeoData.features)
      .join('path')
      .attr('d', pathGenerator)
      .attr('fill', '#f8f4f0')
      .attr('stroke', '#ccc')
      .attr('stroke-width', 0.5)
      .attr('class', 'prefecture');

    // Create markers group
    const markersGroup = mainGroup.append('g').attr('class', 'markers-group');

    // Create nodes with fixed positions
    const nodes = authors.map(author => {
      const centroid = prefectureCentroidsData.prefectureCentroids[author.prefecture];
      if (!centroid) return null;
      
      const [baseLng, baseLat] = centroid;
      const basePos = projection([baseLng, baseLat]);
      
      return {
        author,
        // Use fixed position (no random offset for cleaner appearance)
        x: basePos[0],
        y: basePos[1],
        radius: MARKER_RADIUS + 2 // Add padding for collision
      };
    }).filter(Boolean);

    nodesRef.current = nodes;

    // Stop any existing simulation
    if (simulationRef.current) {
      simulationRef.current.stop();
    }

    // Create minimal force simulation only for collision avoidance
    // This runs very briefly to separate overlapping markers
    const simulation = d3.forceSimulation(nodes)
      .force('collision', d3.forceCollide()
        .radius(d => d.radius)
        .strength(0.3)
        .iterations(1)
      )
      .alphaDecay(0.3) // Faster decay for quick settling
      .velocityDecay(0.7); // Higher decay for less bouncing

    simulationRef.current = simulation;

    // Create marker groups for each author with fade-in animation
    const markerGroups = markersGroup.selectAll('g.author-marker')
      .data(nodes)
      .join('g')
      .attr('class', 'author-marker')
      .style('cursor', 'pointer')
      .style('opacity', 0) // Start invisible
      .attr('transform', d => `translate(${d.x}, ${d.y})`); // Set initial position

    // Add clip paths
    nodes.forEach(node => {
      const clipId = `clip-${node.author.id}`;
      svg.append('defs')
        .append('clipPath')
        .attr('id', clipId)
        .append('circle')
        .attr('r', MARKER_IMAGE_SIZE / 2)
        .attr('cx', 0)
        .attr('cy', 0);
    });

    // Add marker elements
    markerGroups.each(function(d) {
      const group = d3.select(this);
      const author = d.author;
      const clipId = `clip-${author.id}`;
      const isSelected = selectedAuthor?.id === author.id;
      const bgRadius = isSelected ? MARKER_RADIUS + 2 : MARKER_RADIUS;
      
      // Background circle
      group.append('circle')
        .attr('class', 'marker-bg')
        .attr('r', bgRadius)
        .attr('fill', 'white')
        .attr('stroke', author.category === 'アニメ監督' ? '#e74c3c' : '#3498db')
        .attr('stroke-width', isSelected ? 3 : 2)
        .attr('filter', 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))');

      // Author image or placeholder
      const imgSize = MARKER_IMAGE_SIZE;
      const localImageUrl = `/images/${author.id}.jpg`;
      
      group.append('image')
        .attr('x', -imgSize / 2)
        .attr('y', -imgSize / 2)
        .attr('width', imgSize)
        .attr('height', imgSize)
        .attr('clip-path', `url(#${clipId})`)
        .attr('preserveAspectRatio', 'xMidYMid slice')
        .attr('href', localImageUrl)
        .on('error', function() {
          // Try PNG if JPG fails
          const pngUrl = `/images/${author.id}.png`;
          d3.select(this).attr('href', pngUrl)
            .on('error', function() {
              // Try SVG if PNG fails
              const svgUrl = `/images/${author.id}.svg`;
              d3.select(this).attr('href', svgUrl)
                .on('error', function() {
                  // Finally try external URL
                  if (author.imageUrl) {
                    d3.select(this).attr('href', author.imageUrl)
                      .on('error', function() {
                        // Show text fallback
                        d3.select(this).remove();
                        group.append('text')
                          .attr('text-anchor', 'middle')
                          .attr('dominant-baseline', 'central')
                          .attr('font-size', '9px')
                          .attr('font-weight', 'bold')
                          .attr('fill', '#333')
                          .text(author.name.substring(0, 2));
                      });
                  } else {
                    // Show text fallback
                    d3.select(this).remove();
                    group.append('text')
                      .attr('text-anchor', 'middle')
                      .attr('dominant-baseline', 'central')
                      .attr('font-size', '9px')
                      .attr('font-weight', 'bold')
                      .attr('fill', '#333')
                      .text(author.name.substring(0, 2));
                  }
                });
            });
        });

      // Tooltip
      const tooltip = group.append('g')
        .attr('class', 'tooltip')
        .style('opacity', 0)
        .attr('transform', `translate(0, ${-MARKER_RADIUS - 20})`);

      const displayName = language === 'en' ? author.nameEn : author.name;
      const tooltipText = tooltip.append('text')
        .attr('text-anchor', 'middle')
        .attr('font-size', '11px')
        .attr('font-weight', 'bold')
        .attr('fill', '#333')
        .text(displayName);

      const bbox = tooltipText.node().getBBox();
      
      tooltip.insert('rect', 'text')
        .attr('x', bbox.x - 6)
        .attr('y', bbox.y - 3)
        .attr('width', bbox.width + 12)
        .attr('height', bbox.height + 6)
        .attr('fill', 'white')
        .attr('rx', 3)
        .attr('filter', 'drop-shadow(0 1px 2px rgba(0,0,0,0.2))');
    });

    // Track touch events to prevent accidental clicks during pan/zoom
    const touchData = new Map(); // Store touch data per marker
    const TOUCH_MOVE_THRESHOLD = 10; // pixels
    const TOUCH_TIME_THRESHOLD = 300; // ms

    // Add event handlers
    markerGroups
      .on('click', (event, d) => {
        // Only handle click on desktop (not from touch events)
        if (event.pointerType === 'mouse' || (!event.touches && !event.changedTouches)) {
          event.stopPropagation();
          event.preventDefault();
          onAuthorSelect(d.author);
        }
      })
      .on('touchstart', function(event, d) {
        // Ignore if it's a multi-touch (pinch zoom)
        if (event.touches.length > 1) {
          return;
        }
        event.stopPropagation();
        const touch = event.touches[0];
        const touchId = touch.identifier;
        touchData.set(touchId, {
          startTime: Date.now(),
          startPos: { x: touch.clientX, y: touch.clientY },
          marker: d,
          hasMoved: false
        });
      })
      .on('touchmove', function(event, d) {
        // Track movement to detect drags
        if (event.touches.length > 1) {
          return;
        }
        const touch = event.touches[0];
        const touchId = touch.identifier;
        const data = touchData.get(touchId);
        if (data) {
          // Mark that touch has moved
          data.hasMoved = true;
        }
      })
      .on('touchend', function(event, d) {
        // Ignore if it's a multi-touch
        if (event.changedTouches.length > 1) {
          touchData.clear();
          return;
        }
        event.stopPropagation();
        const touch = event.changedTouches[0];
        const touchId = touch.identifier;
        const data = touchData.get(touchId);
        
        if (data && data.marker.id === d.author.id && !data.hasMoved) {
          const touchDuration = Date.now() - data.startTime;
          const endPos = { x: touch.clientX, y: touch.clientY };
          const dx = Math.abs(endPos.x - data.startPos.x);
          const dy = Math.abs(endPos.y - data.startPos.y);
          
          // Only trigger if it was a tap (not a drag) and quick enough
          if (dx < TOUCH_MOVE_THRESHOLD && dy < TOUCH_MOVE_THRESHOLD && touchDuration < TOUCH_TIME_THRESHOLD) {
            event.preventDefault();
            onAuthorSelect(d.author);
          }
        }
        touchData.delete(touchId);
      })
      .on('touchcancel', function(event, d) {
        // Clear touch data on cancel
        if (event.changedTouches) {
          event.changedTouches.forEach(touch => {
            touchData.delete(touch.identifier);
          });
        }
      })
      .on('mouseenter', function(event, d) {
        // Raise this marker to top
        d3.select(this).raise();
        
        d3.select(this).select('circle.marker-bg')
          .transition()
          .duration(200)
          .attr('r', MARKER_RADIUS + 6)
          .attr('stroke-width', 3);
        
        d3.select(this).select('.tooltip')
          .transition()
          .duration(200)
          .style('opacity', 1);
      })
      .on('mouseleave', function(event, d) {
        const isSelected = selectedAuthor?.id === d.author.id;
        d3.select(this).select('circle.marker-bg')
          .transition()
          .duration(200)
          .attr('r', isSelected ? MARKER_RADIUS + 2 : MARKER_RADIUS)
          .attr('stroke-width', isSelected ? 3 : 2);
        
        d3.select(this).select('.tooltip')
          .transition()
          .duration(200)
          .style('opacity', 0);
      });

    // Update positions on each tick (very minimal movement)
    simulation.on('tick', () => {
      markerGroups.attr('transform', d => `translate(${d.x}, ${d.y})`);
    });

    // Run simulation very briefly just to resolve collisions
    simulation.alpha(0.3).restart();
    setTimeout(() => {
      simulation.stop();
    }, 300); // Much shorter duration

    // Fade in markers with staggered timing for natural appearance
    markerGroups.each(function(d, i) {
      d3.select(this)
        .transition()
        .delay(i * 15) // Stagger by 15ms per marker
        .duration(400) // Smooth fade-in
        .style('opacity', 1);
    });

    // Setup zoom behavior - only with Ctrl/Cmd key or touch pinch
    const zoom = d3.zoom()
      .scaleExtent([0.5, 8])
      .filter((event) => {
        // Always allow programmatic zoom (from buttons)
        if (event.type === 'start' || event.type === 'zoom' || event.type === 'end') {
          return true;
        }
        
        // For wheel events, require Ctrl/Cmd key (standard for embedded maps)
        if (event.type === 'wheel') {
          if (event.ctrlKey || event.metaKey) {
            event.preventDefault();
            return true;
          }
          // Let page scroll normally without the modifier key
          return false;
        }
        
        // Allow double click to zoom
        if (event.type === 'dblclick') {
          return true;
        }
        
        // For touch events, allow two-finger pinch
        if (event.type === 'touchstart' || event.type === 'touchmove') {
          return event.touches && event.touches.length >= 2;
        }
        
        // Allow drag pan with mouse
        if (event.type === 'mousedown') {
          return event.button === 0;
        }
        
        return true;
      })
      .on('zoom', (event) => {
        mainGroup.attr('transform', event.transform);
        setCurrentZoom(event.transform.k);
      });

    svg.call(zoom);
    zoomRef.current = zoom;

    return () => {
      if (simulationRef.current) {
        simulationRef.current.stop();
      }
    };

  }, [authors, dimensions, onAuthorSelect, selectedAuthor, japanGeoData, MARKER_RADIUS, MARKER_IMAGE_SIZE, language]);

  const handleZoomIn = () => {
    if (svgRef.current && zoomRef.current) {
      const svg = d3.select(svgRef.current);
      svg.transition().duration(300).call(zoomRef.current.scaleBy, 1.5);
    }
  };

  const handleZoomOut = () => {
    if (svgRef.current && zoomRef.current) {
      const svg = d3.select(svgRef.current);
      svg.transition().duration(300).call(zoomRef.current.scaleBy, 0.67);
    }
  };

  const handleReset = () => {
    if (svgRef.current && zoomRef.current) {
      const svg = d3.select(svgRef.current);
      svg.transition().duration(500).call(zoomRef.current.transform, d3.zoomIdentity);
    }
  };

  if (isLoading) {
    return (
      <div ref={containerRef} className="japan-map-container loading">
        <div className="loading-message">
          <div className="spinner"></div>
          <p>地図を読み込んでいます...</p>
        </div>
      </div>
    );
  }

  if (!japanGeoData) {
    return (
      <div ref={containerRef} className="japan-map-container error">
        <div className="error-message">
          <p>地図データの読み込みに失敗しました</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef} 
      className="japan-map-container"
    >
      <div className="zoom-controls">
        <button onClick={handleZoomIn} title={language === 'en' ? 'Zoom In' : 'ズームイン'}>+</button>
        <span className="zoom-level">{Math.round(currentZoom * 100)}%</span>
        <button onClick={handleZoomOut} title={language === 'en' ? 'Zoom Out' : 'ズームアウト'}>−</button>
        <button onClick={handleReset} className="reset-btn" title={language === 'en' ? 'Reset' : 'リセット'}>↺</button>
      </div>
      
      <svg
        ref={svgRef}
        width={dimensions.width}
        height={dimensions.height}
        viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
      />
    </div>
  );
}
