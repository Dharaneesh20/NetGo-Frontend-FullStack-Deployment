import Navbar from '../components/Navbar';
import './MyList.css';

const MyList = () => (
    <div className="mylist-page">
        <Navbar />
        <div className="page-content">
            <h1>My List</h1>
            <p>Your personal watchlist</p>
        </div>
    </div>
);

export default MyList;
