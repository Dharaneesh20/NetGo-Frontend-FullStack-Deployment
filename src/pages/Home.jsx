import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import MovieRow from '../components/MovieRow';
import { motion } from 'framer-motion';
import tmdbService from '../services/tmdbService';
import './Home.css';

const Home = () => {
    const [movies, setMovies] = useState([]);
    const [trendingMovies, setTrendingMovies] = useState([]);
    const [popularMovies, setPopularMovies] = useState([]);
    const [topRatedMovies, setTopRatedMovies] = useState([]);
    const [trendingTV, setTrendingTV] = useState([]);
    const [tamilMovies, setTamilMovies] = useState([]);
    const [teluguMovies, setTeluguMovies] = useState([]);
    const [malayalamMovies, setMalayalamMovies] = useState([]);
    const [hindiMovies, setHindiMovies] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [trending, popular, topRated, trendingTv, tamil, telugu, malayalam, hindi] = await Promise.all([
                    tmdbService.getTrendingMovies(),
                    tmdbService.getPopularMovies(),
                    tmdbService.getTopRatedMovies(),
                    tmdbService.getTrendingTV(),
                    tmdbService.getTamilMovies(),
                    tmdbService.getTeluguMovies(),
                    tmdbService.getMalayalamMovies(),
                    tmdbService.getHindiMovies()
                ]);

                setMovies(trending);
                setTrendingMovies(trending);
                setPopularMovies(popular);
                setTopRatedMovies(topRated);
                setTrendingTV(trendingTv);
                setTamilMovies(tamil);
                setTeluguMovies(telugu);
                setMalayalamMovies(malayalam);
                setHindiMovies(hindi);
                setLoading(false);
            } catch (err) {
                console.error('Error fetching data:', err);
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const categories = ['Action', 'Drama', 'Comedy', 'Thriller', 'Horror'];

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className='home-page'
        >
            <Navbar />
            {loading ? (
                <div style={{minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#00d4ff'}}>
                    <div style={{fontSize: '18px', fontWeight: '500'}}>Loading content...</div>
                </div>
            ) : (
                <>
                    <Hero movies={trendingMovies} />
                    <div className='home-content'>
                        {trendingMovies.length > 0 && <MovieRow title="Trending This Week" movies={trendingMovies} />}
                        {hindiMovies.length > 0 && <MovieRow title="🎬 Hindi Cinema" movies={hindiMovies} />}
                        {tamilMovies.length > 0 && <MovieRow title="🎭 Tamil Movies" movies={tamilMovies} />}
                        {teluguMovies.length > 0 && <MovieRow title="🎪 Telugu Movies" movies={teluguMovies} />}
                        {malayalamMovies.length > 0 && <MovieRow title="🎨 Malayalam Cinema" movies={malayalamMovies} />}
                        {popularMovies.length > 0 && <MovieRow title="Popular Movies" movies={popularMovies} />}
                        {topRatedMovies.length > 0 && <MovieRow title="Top Rated" movies={topRatedMovies} />}
                        {trendingTV.length > 0 && <MovieRow title="Trending TV Shows" movies={trendingTV} />}
                    </div>
                </>
            )}
        </motion.div>
    );
};

export default Home;
