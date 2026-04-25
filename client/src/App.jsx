import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import TutorProfile from './pages/TutorProfile';
import Jobs from './pages/Jobs';
import JobDetail from './pages/JobDetail';
import Applications from './pages/Applications';
import Evaluations from './pages/Evaluations';
import EditProfile from './pages/EditProfile';
import PostJob from './pages/PostJob';
import MyJobs from './pages/MyJobs';
import ShareJob from './pages/ShareJob';
import ViewApplications from './pages/ViewApplications';
import VerifyEmail from './pages/VerifyEmail';
import ForgotPassword from './pages/ForgotPassword';
import TutorReviews from './pages/TutorReviews';
import WriteReview from './pages/WriteReview';
import PrivateRoute from './components/PrivateRoute';

function App() {
  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-email/:token?" element={<VerifyEmail />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/jobs/:id" element={<JobDetail />} />
        <Route path="/tutors/:tutorId" element={<TutorProfile />} />
        <Route path="/tutors/:tutorId/reviews" element={<TutorReviews />} />
        
        <Route path="/dashboard" element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        } />
        <Route path="/profile/edit" element={
          <PrivateRoute>
            <EditProfile />
          </PrivateRoute>
        } />
        <Route path="/jobs/post" element={
          <PrivateRoute>
            <PostJob />
          </PrivateRoute>
        } />
        <Route path="/jobs/my-jobs" element={
          <PrivateRoute>
            <MyJobs />
          </PrivateRoute>
        } />
        <Route path="/jobs/:id/share" element={
          <PrivateRoute>
            <ShareJob />
          </PrivateRoute>
        } />
        <Route path="/jobs/:jobId/applications" element={
          <PrivateRoute>
            <ViewApplications />
          </PrivateRoute>
        } />
        <Route path="/applications" element={
          <PrivateRoute>
            <Applications />
          </PrivateRoute>
        } />
        <Route path="/evaluations" element={
          <PrivateRoute>
            <Evaluations />
          </PrivateRoute>
        } />
        <Route path="/tutors/:tutorId/review" element={
          <PrivateRoute>
            <WriteReview />
          </PrivateRoute>
        } />
      </Routes>
    </div>
  );
}

export default App;
