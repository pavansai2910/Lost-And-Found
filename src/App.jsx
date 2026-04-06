import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './components/Login';
import Signup from './components/Signup';
import Home from './components/Home';
import AdminLogin from './components/AdminLogin';
import AdminHome from './components/AdminHome';
import ThemeToggle from './components/ThemeToggle';
import ItemForm from './components/ItemForm';
import ItemMatches from './components/ItemMatches';
import Messaging from './components/Messaging';


function App() {
  return (
    <Router>
      <ThemeToggle />
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/home" element={<Home />} />
        <Route path="/admin" element={<AdminLogin />} />
        <Route path="/admin-home" element={<AdminHome />} />
        <Route path="/report-item" element={<ItemForm />} />
        <Route path="/items/:id/matches" element={<ItemMatches />} />
        <Route path="/messages" element={<Messaging />} />
      </Routes>
    </Router>
  );
}

export default App;
