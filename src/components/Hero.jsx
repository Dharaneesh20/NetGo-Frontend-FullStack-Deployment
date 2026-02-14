import React, { useState, useEffect, useRef } from 'react';
import { Play, Info, VolumeX, Volume2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import './Hero.css';

const Hero = ({ movies }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [muted, setMuted] = useState(true);
    const [showInfo, setShowInfo] = useState(false);
    const navigate = useNavigate();
    const currentMovie = movies[currentIndex] || movies[0];

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % movies.length);
        }, 8000);
        return () => clearInterval(interval);
    }, [movies.length]);

    const goToNext = () => {
        setCurrentIndex((prev) => (prev + 1) % movies.length);
    };

    const goToPrevious = () => {
        setCurrentIndex((prev) => (prev === 0 ? movies.length - 1 : prev - 1));
    };

    if (!currentMovie) return null;

    return (
        <div className="hero">
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentMovie.id}
                    className="hero-content"
                    style={{
                        backgroundImage: `url(${currentMovie.backdropPath || currentMovie.image})`,
                    }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <div className="hero-gradient"></div>
                    
                    <div className="hero-info">
                        <motion.h1
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.2 }}
                        >
                            {currentMovie.title}
                        </motion.h1>

                        <motion.p
                            className="hero-description"
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.4 }}
                        >
                            {currentMovie.category} • {currentMovie.year}
                        </motion.p>

                        <motion.div
                            className="hero-buttons"
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.6 }}
                        >
                            <button className="btn btn-play">
                                <Play size={20} fill="white" />
                                Play
                            </button>
                            <button className="btn btn-info">
                                <Info size={20} />
                                More Info
                            </button>
                        </motion.div>
                    </div>

                    {/* Volume Control */}
                    <button
                        className="volume-btn"
                        onClick={() => setMuted(!muted)}
                    >
                        {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                    </button>

                    {/* Navigation Arrows */}
                    <button className="nav-btn prev" onClick={goToPrevious}>
                        <ChevronLeft size={32} />
                    </button>
                    <button className="nav-btn next" onClick={goToNext}>
                        <ChevronRight size={32} />
                    </button>

                    {/* Indicators */}
                    <div className="hero-indicators">
                        {movies.map((_, idx) => (
                            <button
                                key={idx}
                                className={`indicator ${idx === currentIndex ? 'active' : ''}`}
                                onClick={() => setCurrentIndex(idx)}
                            ></button>
                        ))}
                    </div>
                </motion.div>
            </AnimatePresence>
        </div>
    );
};

export default Hero;
