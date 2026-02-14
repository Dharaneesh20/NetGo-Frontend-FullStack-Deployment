import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import AdminPanel from './pages/AdminPanel';
import Watch from './pages/Watch';
import Movies from './pages/Movies';
import Series from './pages/Series';
import Profile from './pages/Profile';
import MyList from './pages/MyList';
import Account from './pages/Account';
import Search from './pages/Search';
import { AuthProvider, useAuth } from './context/AuthContext';
import './App.css';

const Start = () => {
  return (
    <AuthProvider>
      <App />
    </AuthProvider>
  )
}

const ProtectedRoute = ({ role }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-container"><div className="loader"></div></div>;
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/" />;
  return <Outlet />;
};

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Home />} />
          <Route path="/watch" element={<Watch />} />
          <Route path="/movies" element={<Movies />} />
          <Route path="/series" element={<Series />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/mylist" element={<MyList />} />
          <Route path="/account" element={<Account />} />
          <Route path="/search" element={<Search />} />
        </Route>

        <Route element={<ProtectedRoute role="admin" />}>
          <Route path="/admin" element={<AdminPanel />} />
        </Route>

      </Routes>
    </Router>
  );
};

export default Start;
