import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import './AdminPanel.css';

const AdminPanel = () => {
    const { user } = useAuth();

    if (user?.role !== 'admin') {
        return <div>Access Denied</div>;
    }

    return (
        <div className="admin-page">
            <Navbar />
            <div className="page-content admin-content">
                <h1>Admin Panel</h1>
                <p>Manage platform content and settings</p>
            </div>
        </div>
    );
};

export default AdminPanel;
