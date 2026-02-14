import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import MovieRow from '../components/MovieRow';
import { motion } from 'framer-motion';
import tmdbService from '../services/tmdbService';
import './Browse.css';

const Series = () => {
    const [tvShows, setTvShows] = useState([]);
    const [trendingTV, setTrendingTV] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchShows = async () => {
            try {
                const [popular, trending] = await Promise.all([
                    tmdbService.getPopularTV(),
                    tmdbService.getTrendingTV()
                ]);
                setTvShows(popular);
                setTrendingTV(trending);
                setLoading(false);
            } catch (err) {
                console.error('Error fetching TV shows:', err);
                setLoading(false);
            }
        };
        fetchShows();
    }, []);

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="browse-page"
        >
            <Navbar />
            <div className="page-content">
                <h1>TV Shows</h1>
                {loading ? (
                    <div style={{color: '#00d4ff', fontSize: '16px'}}>Loading TV shows...</div>
                ) : (
                    <>
                        {trendingTV.length > 0 && <MovieRow title="Trending TV Shows" movies={trendingTV} />}
                        {tvShows.length > 0 && <MovieRow title="Popular TV Shows" movies={tvShows} />}
                    </>
                )}
            </div>
        </motion.div>
    );
};

export default Series;
