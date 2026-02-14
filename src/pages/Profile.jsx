import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import './Profile.css';

const Profile = () => {
    const { user } = useAuth();

    return (
        <div className="profile-page">
            <Navbar />
            <div className="page-content profile-content">
                <h1>Profile</h1>
                <div className="profile-card">
                    <div className="profile-avatar-large">
                        {user?.profilePic ? (
                            <img src={user.profilePic} alt={user.username} />
                        ) : (
                            user?.username?.charAt(0).toUpperCase()
                        )}
                    </div>
                    <h2>{user?.username}</h2>
                    <p>{user?.email}</p>
                </div>
            </div>
        </div>
    );
};

export default Profile;
