// TMDB Configuration
const TMDB_TOKEN = 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJjZDE2ODM3MjE1MWExNDIyODQ0ZjcyMDRiMThiNjljYSIsIm5iZiI6MTc2ODMxMTU1My4wOSwic3ViIjoiNjk2NjRiMDFkODUzNTNiMGVkOThjNDA4Iiwic2NvcGVzIjpbImFwaV9yZWFkIl0sInZlcnNpb24iOjF9.gTQYeHyT_-heoEcvz4pbf5pJdD21_A4S4grRLpGy5Uc';
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

// Helper function to fetch from TMDB with error handling
async function tmdbFetch(endpoint) {
    try {
        const url = `${TMDB_BASE_URL}${endpoint}`;
        console.log('TMDB Request:', url);

        const response = await fetch(url, {
            headers: {
                'Authorization': `Bearer ${TMDB_TOKEN}`,
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            console.error('TMDB Error:', response.status, response.statusText);
            throw new Error(`TMDB API error: ${response.status}`);
        }

        const data = await response.json();
        return data;
    } catch (err) {
        console.error('TMDB Fetch Error:', err.message);
        throw err;
    }
}

// Helper to get YouTube trailer URL
function getTrailerUrl(videos) {
    if (!videos?.results?.length) return null;
    const trailer = videos.results.find(v => v.type === 'Trailer' && v.site === 'YouTube' && v.official)
        || videos.results.find(v => v.type === 'Trailer' && v.site === 'YouTube')
        || videos.results.find(v => v.site === 'YouTube');
    return trailer ? `https://www.youtube.com/embed/${trailer.key}?autoplay=1&mute=1&controls=0&showinfo=0&rel=0&loop=1` : null;
}

// Search movies
export async function searchMovies(query) {
    if (!query) throw new Error('Query required');
    try {
        console.log('Searching movies for:', query);
        const data = await tmdbFetch(`/search/movie?query=${encodeURIComponent(query)}&include_adult=false`);
        console.log('Found', data.results?.length, 'movies');
        return data.results?.slice(0, 10) || [];
    } catch (err) {
        console.error('Search error:', err);
        throw err;
    }
}

// Search TV shows
export async function searchTVShows(query) {
    if (!query) throw new Error('Query required');
    try {
        console.log('Searching TV for:', query);
        const data = await tmdbFetch(`/search/tv?query=${encodeURIComponent(query)}&include_adult=false`);
        console.log('Found', data.results?.length, 'TV shows');
        return data.results?.slice(0, 10) || [];
    } catch (err) {
        console.error('Search error:', err);
        throw err;
    }
}

// Get movie details with trailer
export async function getMovieDetails(movieId) {
    try {
        console.log('Getting movie details for ID:', movieId);
        const [details, credits] = await Promise.all([
            tmdbFetch(`/movie/${movieId}?append_to_response=videos`),
            tmdbFetch(`/movie/${movieId}/credits`)
        ]);

        const trailerUrl = getTrailerUrl(details.videos);
        console.log('Trailer URL:', trailerUrl);

        // Determine audio and video quality based on movie attributes
        const releaseYear = details.release_date ? parseInt(details.release_date.split('-')[0]) : new Date().getFullYear();
        const isHighRated = details.vote_average >= 7.5;
        const isRecent = releaseYear >= 2020;
        const isVeryRecent = releaseYear >= 2023;
        
        // Smart audio format assignment
        const audioFormats = [];
        if (isVeryRecent && isHighRated) {
            audioFormats.push('Dolby Atmos', 'Dolby Digital', 'DTS');
        } else if (isRecent || isHighRated) {
            audioFormats.push('Dolby Digital', 'DTS');
        } else if (releaseYear >= 2015) {
            audioFormats.push('Dolby Digital', 'AAC');
        } else {
            audioFormats.push('AAC');
        }
        
        // Smart video quality assignment
        const videoQualities = [];
        if (isVeryRecent && isHighRated) {
            videoQualities.push('4K', 'HDR', 'Dolby Vision');
        } else if (isRecent) {
            videoQualities.push('4K', 'HDR');
        } else if (releaseYear >= 2015) {
            videoQualities.push('1080p', 'HDR');
        } else {
            videoQualities.push('1080p');
        }

        return {
            tmdbId: details.id,
            title: details.title,
            description: details.overview,
            backdropPath: details.backdrop_path ? `${TMDB_IMAGE_BASE}/original${details.backdrop_path}` : null,
            posterPath: details.poster_path ? `${TMDB_IMAGE_BASE}/w500${details.poster_path}` : null,
            thumbnailPath: details.backdrop_path ? `${TMDB_IMAGE_BASE}/w780${details.backdrop_path}` : null,
            releaseYear,
            duration: details.runtime ? `${Math.floor(details.runtime / 60)}h ${details.runtime % 60}m` : null,
            rating: details.vote_average,
            voteCount: details.vote_count,
            originalLanguage: details.original_language,
            languages: details.spoken_languages?.map(l => l.english_name) || [],
            genres: details.genres?.map(g => g.name) || [],
            category: details.genres?.[0]?.name || 'Uncategorized',
            tagline: details.tagline,
            trailerUrl,
            audioFormats,
            videoQualities,
            cast: credits.cast?.slice(0, 10).map(c => ({
                id: c.id,
                name: c.name,
                character: c.character,
                profilePath: c.profile_path ? `${TMDB_IMAGE_BASE}/w185${c.profile_path}` : null
            })) || [],
            crew: credits.crew?.filter(c => ['Director', 'Producer', 'Writer'].includes(c.job)).map(c => ({
                id: c.id,
                name: c.name,
                job: c.job,
                profilePath: c.profile_path ? `${TMDB_IMAGE_BASE}/w185${c.profile_path}` : null
            })) || [],
            type: 'movie'
        };
    } catch (err) {
        console.error('Movie details error:', err);
        throw err;
    }
}

// Get TV show details with trailer
export async function getTVDetails(tvId) {
    try {
        console.log('Getting TV details for ID:', tvId);
        const [details, credits] = await Promise.all([
            tmdbFetch(`/tv/${tvId}?append_to_response=videos`),
            tmdbFetch(`/tv/${tvId}/credits`)
        ]);

        const trailerUrl = getTrailerUrl(details.videos);

        // Determine audio and video quality for TV shows
        const releaseYear = details.first_air_date ? parseInt(details.first_air_date.split('-')[0]) : new Date().getFullYear();
        const isHighRated = details.vote_average >= 7.5;
        const isRecent = releaseYear >= 2020;
        const isVeryRecent = releaseYear >= 2023;
        
        // Smart audio format assignment for TV
        const audioFormats = [];
        if (isVeryRecent && isHighRated) {
            audioFormats.push('Dolby Atmos', 'Dolby Digital', 'DTS');
        } else if (isRecent || isHighRated) {
            audioFormats.push('Dolby Digital', 'DTS');
        } else if (releaseYear >= 2015) {
            audioFormats.push('Dolby Digital', 'AAC');
        } else {
            audioFormats.push('AAC');
        }
        
        // Smart video quality assignment for TV
        const videoQualities = [];
        if (isVeryRecent && isHighRated) {
            videoQualities.push('4K', 'HDR', 'Dolby Vision');
        } else if (isRecent) {
            videoQualities.push('4K', 'HDR');
        } else if (releaseYear >= 2015) {
            videoQualities.push('1080p', 'HDR');
        } else {
            videoQualities.push('1080p');
        }

        return {
            tmdbId: details.id,
            title: details.name,
            description: details.overview,
            backdropPath: details.backdrop_path ? `${TMDB_IMAGE_BASE}/original${details.backdrop_path}` : null,
            posterPath: details.poster_path ? `${TMDB_IMAGE_BASE}/w500${details.poster_path}` : null,
            thumbnailPath: details.backdrop_path ? `${TMDB_IMAGE_BASE}/w780${details.backdrop_path}` : null,
            releaseYear,
            duration: details.episode_run_time?.[0] ? `${details.episode_run_time[0]}m/ep` : null,
            rating: details.vote_average,
            voteCount: details.vote_count,
            originalLanguage: details.original_language,
            languages: details.spoken_languages?.map(l => l.english_name) || [],
            genres: details.genres?.map(g => g.name) || [],
            category: details.genres?.[0]?.name || 'Uncategorized',
            tagline: details.tagline,
            trailerUrl,
            audioFormats,
            videoQualities,
            numberOfSeasons: details.number_of_seasons || 0,
            numberOfEpisodes: details.number_of_episodes || 0,
            cast: credits.cast?.slice(0, 10).map(c => ({
                id: c.id,
                name: c.name,
                character: c.character,
                profilePath: c.profile_path ? `${TMDB_IMAGE_BASE}/w185${c.profile_path}` : null
            })) || [],
            crew: credits.crew?.filter(c => ['Director', 'Producer', 'Writer', 'Creator'].includes(c.job)).map(c => ({
                id: c.id,
                name: c.name,
                job: c.job,
                profilePath: c.profile_path ? `${TMDB_IMAGE_BASE}/w185${c.profile_path}` : null
            })) || [],
            type: 'series'
        };
    } catch (err) {
        console.error('TV details error:', err);
        throw err;
    }
}

// Get movies by language (for regional content)
export async function getMoviesByLanguage(languageCode, region = '') {
    try {
        const url = region 
            ? `/discover/movie?language=${languageCode}&region=${region}&sort_by=popularity.desc`
            : `/discover/movie?language=${languageCode}&sort_by=popularity.desc`;
        const data = await tmdbFetch(url);
        return data.results.map(item => ({
            id: item.id,
            tmdbId: item.id,
            title: item.title,
            description: item.overview,
            posterPath: item.poster_path ? `${TMDB_IMAGE_BASE}/w500${item.poster_path}` : null,
            backdropPath: item.backdrop_path ? `${TMDB_IMAGE_BASE}/original${item.backdrop_path}` : null,
            image: item.poster_path ? `${TMDB_IMAGE_BASE}/w500${item.poster_path}` : null,
            rating: item.vote_average,
            releaseYear: item.release_date?.split('-')[0],
            year: item.release_date?.split('-')[0],
            type: 'movie'
        })).slice(0, 20);
    } catch (err) {
        console.error('Language filter error:', err);
        throw err;
    }
}

// Get Tamil movies
export async function getTamilMovies() {
    return getMoviesByLanguage('ta', 'IN');
}

// Get Telugu movies
export async function getTeluguMovies() {
    return getMoviesByLanguage('te', 'IN');
}

// Get Malayalam movies
export async function getMalayalamMovies() {
    return getMoviesByLanguage('ml', 'IN');
}

// Get Hindi movies
export async function getHindiMovies() {
    return getMoviesByLanguage('hi', 'IN');
}

// Get trending movies
export async function getTrendingMovies() {
    try {
        const data = await tmdbFetch(`/trending/movie/week`);
        return data.results.map(item => ({
            id: item.id,
            tmdbId: item.id,
            title: item.title,
            description: item.overview,
            posterPath: item.poster_path ? `${TMDB_IMAGE_BASE}/w500${item.poster_path}` : null,
            backdropPath: item.backdrop_path ? `${TMDB_IMAGE_BASE}/original${item.backdrop_path}` : null,
            image: item.poster_path ? `${TMDB_IMAGE_BASE}/w500${item.poster_path}` : null,
            rating: item.vote_average,
            releaseYear: item.release_date?.split('-')[0],
            year: item.release_date?.split('-')[0],
            category: 'Trending',
            type: 'movie'
        })).slice(0, 20);
    } catch (err) {
        console.error('Trending movies error:', err);
        throw err;
    }
}

// Get trending TV shows
export async function getTrendingTV() {
    try {
        const data = await tmdbFetch(`/trending/tv/week`);
        return data.results.map(item => ({
            id: item.id,
            tmdbId: item.id,
            title: item.name,
            description: item.overview,
            posterPath: item.poster_path ? `${TMDB_IMAGE_BASE}/w500${item.poster_path}` : null,
            backdropPath: item.backdrop_path ? `${TMDB_IMAGE_BASE}/original${item.backdrop_path}` : null,
            image: item.poster_path ? `${TMDB_IMAGE_BASE}/w500${item.poster_path}` : null,
            rating: item.vote_average,
            releaseYear: item.first_air_date?.split('-')[0],
            year: item.first_air_date?.split('-')[0],
            category: 'Trending',
            type: 'series'
        })).slice(0, 20);
    } catch (err) {
        console.error('Trending TV error:', err);
        throw err;
    }
}

// Get popular movies
export async function getPopularMovies() {
    try {
        const data = await tmdbFetch(`/movie/popular?page=1`);
        return data.results.map(item => ({
            id: item.id,
            tmdbId: item.id,
            title: item.title,
            description: item.overview,
            posterPath: item.poster_path ? `${TMDB_IMAGE_BASE}/w500${item.poster_path}` : null,
            backdropPath: item.backdrop_path ? `${TMDB_IMAGE_BASE}/original${item.backdrop_path}` : null,
            image: item.poster_path ? `${TMDB_IMAGE_BASE}/w500${item.poster_path}` : null,
            rating: item.vote_average,
            releaseYear: item.release_date?.split('-')[0],
            year: item.release_date?.split('-')[0],
            category: 'Popular',
            type: 'movie'
        })).slice(0, 20);
    } catch (err) {
        console.error('Popular movies error:', err);
        throw err;
    }
}

// Get popular TV shows
export async function getPopularTV() {
    try {
        const data = await tmdbFetch(`/tv/popular?page=1`);
        return data.results.map(item => ({
            id: item.id,
            tmdbId: item.id,
            title: item.name,
            description: item.overview,
            posterPath: item.poster_path ? `${TMDB_IMAGE_BASE}/w500${item.poster_path}` : null,
            backdropPath: item.backdrop_path ? `${TMDB_IMAGE_BASE}/original${item.backdrop_path}` : null,
            image: item.poster_path ? `${TMDB_IMAGE_BASE}/w500${item.poster_path}` : null,
            rating: item.vote_average,
            releaseYear: item.first_air_date?.split('-')[0],
            year: item.first_air_date?.split('-')[0],
            category: 'Popular',
            type: 'series'
        })).slice(0, 20);
    } catch (err) {
        console.error('Popular TV error:', err);
        throw err;
    }
}

// Get top rated movies
export async function getTopRatedMovies() {
    try {
        const data = await tmdbFetch(`/movie/top_rated?page=1`);
        return data.results.map(item => ({
            id: item.id,
            tmdbId: item.id,
            title: item.title,
            description: item.overview,
            posterPath: item.poster_path ? `${TMDB_IMAGE_BASE}/w500${item.poster_path}` : null,
            backdropPath: item.backdrop_path ? `${TMDB_IMAGE_BASE}/original${item.backdrop_path}` : null,
            image: item.poster_path ? `${TMDB_IMAGE_BASE}/w500${item.poster_path}` : null,
            rating: item.vote_average,
            releaseYear: item.release_date?.split('-')[0],
            year: item.release_date?.split('-')[0],
            category: 'Top Rated',
            type: 'movie'
        })).slice(0, 20);
    } catch (err) {
        console.error('Top rated movies error:', err);
        throw err;
    }
}

export default {
    searchMovies,
    searchTVShows,
    getMovieDetails,
    getTVDetails,
    getTrendingMovies,
    getTrendingTV,
    getPopularMovies,
    getPopularTV,
    getTopRatedMovies,
    getMoviesByLanguage,
    getTamilMovies,
    getTeluguMovies,
    getMalayalamMovies,
    getHindiMovies
};
