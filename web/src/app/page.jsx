import LeftSidebar from "@/components/LeftSidebar";
import Header from "@/components/Header";
import DashboardOverview from "@/components/DashboardOverview";
import RecentNotes from "@/components/RecentNotes";
import UpcomingExams from "@/components/UpcomingExams";
import MentalHealthWidget from "@/components/MentalHealthWidget";
import useUser from "@/utils/useUser";

export default function HomePage() {
  const { data: user, loading } = useUser();

  if (loading) {
    return (
      <div className="flex min-h-screen bg-[#F7F9FC] dark:bg-[#121212] items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-[#30C4B5] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#6B7280] dark:text-[#9CA3AF] font-inter">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen bg-[#F7F9FC] dark:bg-[#121212] items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8">
          <h1 className="font-montserrat font-bold text-3xl text-[#001D2E] dark:text-white mb-4">
            Welcome to StudySync
          </h1>
          <p className="text-[#6B7280] dark:text-[#9CA3AF] font-inter mb-8">
            Your comprehensive study platform for collaborative learning
          </p>
          <div className="space-y-4">
            <a
              href="/account/signin"
              className="block w-full rounded-lg bg-[#30C4B5] hover:bg-[#29AF9F] px-6 py-3 text-white font-medium transition-colors duration-200 text-center"
            >
              Sign In
            </a>
            <a
              href="/account/signup"
              className="block w-full rounded-lg border border-[#30C4B5] text-[#30C4B5] hover:bg-[#30C4B5] hover:text-white px-6 py-3 font-medium transition-colors duration-200 text-center"
            >
              Sign Up
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F7F9FC] dark:bg-[#121212] transition-colors duration-200">
      {/* Left Sidebar - Fixed dark sidebar with navigation - hidden on mobile */}
      <LeftSidebar />

      {/* Main Content Area - Responsive with sidebar offset on desktop */}
      <div className="flex-1 md:ml-64">
        {/* Header - Top navigation bar with search and actions */}
        <Header />

        {/* Main Content Container - Scrollable main content with responsive padding */}
        <main className="p-4 md:p-6 space-y-6 md:space-y-8">
          {/* Dashboard Overview Section - 4 colored stat cards in responsive grid */}
          <DashboardOverview />

          {/* Mental Health Widget */}
          <MentalHealthWidget />

          {/* Recent Notes Section - Responsive grid of note cards */}
          <RecentNotes />

          {/* Upcoming Exams Section - Timeline of predicted exams */}
          <UpcomingExams />
        </main>
      </div>

      {/* Global styles and fonts */}
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@800&display=swap');
        
        .font-inter {
          font-family: 'Inter', sans-serif;
        }
        
        .font-montserrat {
          font-family: 'Montserrat', sans-serif;
        }
        
        .font-poppins {
          font-family: 'Poppins', sans-serif;
        }
        
        .font-onest {
          font-family: 'Onest', sans-serif;
        }
        
        .font-jetbrains-mono {
          font-family: 'JetBrains Mono', monospace;
        }
        
        .font-mono {
          font-family: 'Menlo', 'Monaco', 'Courier New', monospace;
        }
        
        .scale-102 {
          transform: scale(1.02);
        }
        
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        
        .bg-opacity-6 {
          background-color: rgba(0, 0, 0, 0.06);
        }
      `}</style>
    </div>
  );
}