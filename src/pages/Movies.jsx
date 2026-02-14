import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import MovieRow from '../components/MovieRow';
import { motion } from 'framer-motion';
import tmdbService from '../services/tmdbService';
import './Movies.css';

const Movies = () => {
    const [movies, setMovies] = useState([]);
    const [tamilMovies, setTamilMovies] = useState([]);
    const [teluguMovies, setTeluguMovies] = useState([]);
    const [malayalamMovies, setMalayalamMovies] = useState([]);
    const [hindiMovies, setHindiMovies] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMovies = async () => {
            try {
                const [popular, tamil, telugu, malayalam, hindi] = await Promise.all([
                    tmdbService.getPopularMovies(),
                    tmdbService.getTamilMovies(),
                    tmdbService.getTeluguMovies(),
                    tmdbService.getMalayalamMovies(),
                    tmdbService.getHindiMovies()
                ]);
                setMovies(popular);
                setTamilMovies(tamil);
                setTeluguMovies(telugu);
                setMalayalamMovies(malayalam);
                setHindiMovies(hindi);
                setLoading(false);
            } catch (err) {
                console.error('Error fetching movies:', err);
                setLoading(false);
            }
        };
        fetchMovies();
    }, []);

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="movies-page"
        >
            <Navbar />
            <div className="page-content">
                <h1>All Movies</h1>
                {loading ? (
                    <div style={{color: '#00d4ff', fontSize: '16px'}}>Loading movies...</div>
                ) : (
                    <>
                        {movies.length > 0 && <MovieRow title="Popular Movies" movies={movies} isLarge={false} />}
                        {hindiMovies.length > 0 && <MovieRow title="🎬 Hindi Cinema" movies={hindiMovies} />}
                        {tamilMovies.length > 0 && <MovieRow title="🎭 Tamil Movies" movies={tamilMovies} />}
                        {teluguMovies.length > 0 && <MovieRow title="🎪 Telugu Movies" movies={teluguMovies} />}
                        {malayalamMovies.length > 0 && <MovieRow title="🎨 Malayalam Cinema" movies={malayalamMovies} />}
                    </>
                )}
            </div>
        </motion.div>
    );
};

export default Movies;
