import Navbar from '../components/Navbar';
import './Account.css';

const Account = () => (
    <div className="account-page">
        <Navbar />
        <div className="page-content">
            <h1>Account Settings</h1>
            <p>Manage your account preferences</p>
        </div>
    </div>
);

export default Account;
