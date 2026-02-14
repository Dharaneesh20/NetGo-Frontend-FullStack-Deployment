import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import MovieRow from '../components/MovieRow';
import { motion } from 'framer-motion';
import tmdbService from '../services/tmdbService';
import './Browse.css';

const Search = () => {
    const [searchParams] = useSearchParams();
    const query = searchParams.get('q');
    const [movies, setMovies] = useState([]);
    const [tvShows, setTvShows] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const performSearch = async () => {
            if (!query) {
                setLoading(false);
                return;
            }

            try {
                const [movieResults, tvResults] = await Promise.all([
                    tmdbService.searchMovies(query),
                    tmdbService.searchTVShows(query)
                ]);
                
                // Transform search results to match movie format
                const formattedMovies = movieResults.slice(0, 20).map(item => ({
                    id: item.id,
                    title: item.title,
                    image: item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : null,
                    year: item.release_date?.split('-')[0],
                    rating: item.vote_average,
                    type: 'movie'
                })).filter(m => m.image);

                const formattedTV = tvResults.slice(0, 20).map(item => ({
                    id: item.id,
                    title: item.name,
                    image: item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : null,
                    year: item.first_air_date?.split('-')[0],
                    rating: item.vote_average,
                    type: 'tv'
                })).filter(m => m.image);

                setMovies(formattedMovies);
                setTvShows(formattedTV);
                setLoading(false);
            } catch (err) {
                console.error('Search error:', err);
                setLoading(false);
            }
        };
        performSearch();
    }, [query]);

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="browse-page"
        >
            <Navbar />
            <div className="page-content">
                <h1>Search Results for "{query}"</h1>
                {loading ? (
                    <div style={{color: '#00d4ff', fontSize: '16px'}}>Searching...</div>
                ) : (
                    <>
                        {movies.length > 0 && <MovieRow title="Movies" movies={movies} />}
                        {tvShows.length > 0 && <MovieRow title="TV Shows" movies={tvShows} />}
                        {movies.length === 0 && tvShows.length === 0 && (
                            <div style={{color: '#999', fontSize: '16px'}}>No results found for "{query}"</div>
                        )}
                    </>
                )}
            </div>
        </motion.div>
    );
};

export default Search;
