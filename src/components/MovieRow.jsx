import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import './MovieRow.css';

const MovieRow = ({ title, movies, isLarge, showProgress }) => {
    const containerRef = useRef(null);
    const [showLeftArrow, setShowLeftArrow] = useState(false);
    const [showRightArrow, setShowRightArrow] = useState(true);

    const scroll = (direction) => {
        if (containerRef.current) {
            const { scrollLeft, clientWidth } = containerRef.current;
            const scrollAmount = clientWidth * 0.8;
            containerRef.current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth'
            });
        }
    };

    const handleScroll = () => {
        if (containerRef.current) {
            const { scrollLeft, scrollWidth, clientWidth } = containerRef.current;
            setShowLeftArrow(scrollLeft > 0);
            setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10);
        }
    };

    return (
        <div className="movie-row">
            <h2 className="row-title">{title}</h2>
            <div className="row-container">
                {showLeftArrow && (
                    <button
                        className="row-nav-btn left"
                        onClick={() => scroll('left')}
                    >
                        <ChevronLeft size={24} />
                    </button>
                )}

                <div
                    ref={containerRef}
                    className="movies-container"
                    onScroll={handleScroll}
                >
                    {movies.map((movie, idx) => (
                        <motion.div
                            key={movie.id || idx}
                            className={`movie-item ${isLarge ? 'large' : ''}`}
                            whileHover={{ scale: 1.05 }}
                            transition={{ type: 'spring', stiffness: 300 }}
                        >
                            <div className="movie-poster">
                                <img src={movie.image} alt={movie.title} />
                                <div className="movie-overlay">
                                    <button className="play-btn">▶</button>
                                </div>
                            </div>
                            <div className="movie-info">
                                <h3>{movie.title}</h3>
                                <p className="year">{movie.year}</p>
                                {showProgress && movie.progress && (
                                    <div className="progress-bar">
                                        <div
                                            className="progress-fill"
                                            style={{ width: `${movie.progress}%` }}
                                        ></div>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </div>

                {showRightArrow && (
                    <button
                        className="row-nav-btn right"
                        onClick={() => scroll('right')}
                    >
                        <ChevronRight size={24} />
                    </button>
                )}
            </div>
        </div>
    );
};

export default MovieRow;
