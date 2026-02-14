import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Search, Bell, LogOut, ChevronDown, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './Navbar.css';

const Navbar = () => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);
    const [searchActive, setSearchActive] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
        }
    };

    return (
        <nav className={`navbar ${isScrolled ? 'scrolled' : ''}`}>
            <div className="navbar-left">
                <Link to="/" className="logo">
                    <span>NetGo</span>
                </Link>

                <div className="nav-links">
                    <Link to="/" className={location.pathname === '/' ? 'active' : ''}>Home</Link>
                    <Link to="/movies" className={location.pathname === '/movies' ? 'active' : ''}>Movies</Link>
                    <Link to="/series" className={location.pathname === '/series' ? 'active' : ''}>TV Shows</Link>
                    <Link to="/mylist" className={location.pathname === '/mylist' ? 'active' : ''}>My List</Link>
                    {user?.role === 'admin' && (
                        <Link to="/admin" className={`admin-link ${location.pathname === '/admin' ? 'active' : ''}`}>
                            <Settings size={16} />
                            Admin
                        </Link>
                    )}
                </div>
            </div>

            <div className="navbar-right">
                <div className={`search-box ${searchActive ? 'active' : ''}`}>
                    <Search
                        className="search-icon"
                        size={20}
                        onClick={() => setSearchActive(!searchActive)}
                    />
                    <AnimatePresence>
                        {searchActive && (
                            <motion.form
                                initial={{ width: 0, opacity: 0 }}
                                animate={{ width: 250, opacity: 1 }}
                                exit={{ width: 0, opacity: 0 }}
                                onSubmit={handleSearch}
                            >
                                <input
                                    type="text"
                                    placeholder="Titles, people, genres"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    autoFocus
                                    onBlur={() => !searchQuery && setSearchActive(false)}
                                />
                            </motion.form>
                        )}
                    </AnimatePresence>
                </div>

                <Bell className="nav-icon" size={20} />

                <div
                    className="profile-menu"
                    onMouseEnter={() => setShowDropdown(true)}
                    onMouseLeave={() => setShowDropdown(false)}
                >
                    <div className="profile-avatar">
                        {user?.profilePic ? (
                            <img src={user.profilePic} alt={user.username} className="avatar-img" />
                        ) : (
                            user?.username?.charAt(0).toUpperCase()
                        )}
                    </div>
                    <ChevronDown size={16} className={`chevron ${showDropdown ? 'rotate' : ''}`} />

                    <AnimatePresence>
                        {showDropdown && (
                            <motion.div
                                className="dropdown-menu glass-card"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 10 }}
                            >
                                <div className="dropdown-header">
                                    <div className="profile-avatar large">
                                        {user?.profilePic ? (
                                            <img src={user.profilePic} alt={user.username} className="avatar-img" />
                                        ) : (
                                            user?.username?.charAt(0).toUpperCase()
                                        )}
                                    </div>
                                    <div>
                                        <p className="username">{user?.username}</p>
                                        <p className="role">{user?.role === 'admin' ? 'Administrator' : 'Member'}</p>
                                    </div>
                                </div>
                                <div className="dropdown-divider"></div>
                                <Link to="/profile" className="dropdown-item">Manage Profile</Link>
                                <Link to="/account" className="dropdown-item">Account</Link>
                                {user?.role === 'admin' && (
                                    <Link to="/admin" className="dropdown-item">Admin Panel</Link>
                                )}
                                <div className="dropdown-divider"></div>
                                <button className="dropdown-item logout" onClick={handleLogout}>
                                    <LogOut size={16} />
                                    Sign Out
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
