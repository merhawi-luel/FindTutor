import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="bg-black text-white w-full overflow-x-hidden">
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 sm:mb-4">
            Connect with Expert Tutors
          </h1>
          <p className="text-base sm:text-lg md:text-xl mb-4 sm:mb-6 max-w-3xl mx-auto text-gray-300 px-4">
            FindTutor helps families find qualified tutors and enables tutors to showcase 
            their expertise. Professional agencies provide evaluation services to ensure quality.
          </p>
          <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-3 sm:gap-4 px-4">
            <Link
              to="/register"
              className="bg-white text-black px-6 sm:px-8 py-2.5 sm:py-3 rounded-lg text-sm sm:text-base font-semibold hover:bg-gray-200 transition text-center"
            >
              Get Started
            </Link>
            <Link
              to="/jobs"
              className="bg-transparent border-2 border-white px-6 sm:px-8 py-2.5 sm:py-3 rounded-lg text-sm sm:text-base font-semibold hover:bg-white hover:text-black transition text-center"
            >
              Browse Jobs
            </Link>
          </div>
        </div>
      </div>

      <div className="bg-gray-900 text-white py-8 sm:py-12 w-full">
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-center mb-6 sm:mb-8">How It Works</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
            <div className="text-center px-4">
              <div className="bg-gray-800 w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center mx-auto mb-3 border-2 border-white">
                <span className="text-lg sm:text-xl font-bold text-white">1</span>
              </div>
              <h3 className="text-base sm:text-lg font-semibold mb-2">For Families</h3>
              <p className="text-sm sm:text-base text-gray-400">Post your tutoring needs and review qualified applicants</p>
            </div>
            <div className="text-center px-4">
              <div className="bg-gray-800 w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center mx-auto mb-3 border-2 border-white">
                <span className="text-lg sm:text-xl font-bold text-white">2</span>
              </div>
              <h3 className="text-base sm:text-lg font-semibold mb-2">For Tutors</h3>
              <p className="text-sm sm:text-base text-gray-400">Create your profile, showcase achievements, and apply to jobs</p>
            </div>
            <div className="text-center px-4 sm:col-span-2 md:col-span-1">
              <div className="bg-gray-800 w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center mx-auto mb-3 border-2 border-white">
                <span className="text-lg sm:text-xl font-bold text-white">3</span>
              </div>
              <h3 className="text-base sm:text-lg font-semibold mb-2">For Agencies</h3>
              <p className="text-sm sm:text-base text-gray-400">Provide professional evaluations to help families make decisions</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
