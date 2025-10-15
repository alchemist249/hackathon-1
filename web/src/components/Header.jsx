import {
  Menu,
  Search,
  Bell,
  Plus,
  X,
} from "lucide-react";
import { useState } from "react";

export default function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-10 bg-white dark:bg-[#1E1E1E] border-b border-[#E9EDF3] dark:border-[#2A2A2A] h-14 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-6 h-full">
          <div className="flex items-center justify-between h-full">
            {/* Left Utility Group - Hamburger */}
            <div className="flex items-center">
              <button
                onClick={toggleMobileMenu}
                className="md:hidden w-10 h-10 flex items-center justify-center rounded hover:bg-[#ECF9F7] dark:hover:bg-[#30C4B5] dark:hover:bg-opacity-10 transition-colors focus:outline-none focus:ring-2 focus:ring-[#30C4B5] focus:ring-opacity-40"
              >
                <Menu
                  size={22}
                  className="text-[#001D2E] dark:text-white hover:text-[#30C4B5] transition-colors"
                />
              </button>

              {/* Brand name on mobile */}
              <h1 className="font-montserrat font-bold text-lg text-[#001D2E] dark:text-white ml-3 md:hidden">
                StudySync
              </h1>
            </div>

            {/* Search Module - Hidden on mobile */}
            <div className="hidden md:flex flex-1 max-w-[480px] min-w-[280px] mx-4">
              <div className="flex items-center h-10 border border-[#D7DBE3] dark:border-[#374151] rounded-lg overflow-hidden focus-within:border-[#30C4B5] transition-colors bg-white dark:bg-[#262626] w-full">
                {/* Search Icon Section */}
                <div className="w-12 flex items-center justify-center">
                  <Search
                    size={20}
                    className="text-[#505B6B] dark:text-[#9CA3AF]"
                  />
                </div>

                {/* Search Input */}
                <input
                  type="text"
                  placeholder="Search notes, classes, or study groups..."
                  className="flex-1 h-full px-0 py-0 border-0 outline-none font-inter text-sm text-[#505B6B] dark:text-[#E5E7EB] placeholder-[#8B93A3] dark:placeholder-[#6B7280] focus:placeholder-[#707888] dark:focus:placeholder-[#9CA3AF] bg-transparent"
                />
              </div>
            </div>

            {/* Action Cluster */}
            <div className="flex items-center space-x-3 md:space-x-6">
              {/* Search icon for mobile */}
              <button className="md:hidden w-10 h-10 flex items-center justify-center rounded hover:bg-[#ECF9F7] dark:hover:bg-[#30C4B5] dark:hover:bg-opacity-10 transition-colors focus:outline-none focus:ring-2 focus:ring-[#30C4B5] focus:ring-opacity-40">
                <Search
                  size={20}
                  className="text-[#505B6B] dark:text-[#9CA3AF]"
                />
              </button>

              {/* Vertical Divider - hidden on mobile */}
              <div className="w-px h-6 bg-[#E1E4E8] dark:bg-[#374151] hidden md:block"></div>

              {/* Notification Bell */}
              <button className="relative w-10 h-10 flex items-center justify-center rounded hover:bg-[#ECF9F7] dark:hover:bg-[#30C4B5] dark:hover:bg-opacity-10 transition-colors focus:outline-none focus:ring-2 focus:ring-[#30C4B5] focus:ring-opacity-40">
                <Bell
                  size={20}
                  className="text-[#8B93A3] dark:text-[#9CA3AF]"
                />
                {/* Notification Dot */}
                <div className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-[#FF4E5C] rounded-full"></div>
              </button>

              {/* Primary CTA */}
              <button className="flex items-center h-10 px-3 md:px-6 bg-[#30C4B5] hover:bg-[#29AF9F] active:bg-[#239E8F] text-white rounded-lg font-jetbrains-mono font-extrabold text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-[#30C4B5] focus:ring-opacity-40">
                <span className="hidden sm:inline">Create Class</span>
                <Plus size={18} className="sm:ml-2" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
            onClick={closeMobileMenu}
          ></div>

          {/* Mobile Menu Panel */}
          <div className="fixed left-0 top-0 h-full w-80 max-w-[85vw] bg-[#001D2E] dark:bg-[#0D1117] text-white flex flex-col transition-colors duration-200 transform">
            {/* Mobile Menu Header */}
            <div className="flex items-center justify-between p-6 border-b border-[#0B3144] dark:border-[#1F2937]">
              <h1 className="font-montserrat font-bold text-lg text-white">
                StudySync
              </h1>
              <button
                onClick={closeMobileMenu}
                className="w-8 h-8 flex items-center justify-center rounded hover:bg-white hover:bg-opacity-10 transition-colors"
              >
                <X size={20} className="text-white" />
              </button>
            </div>

            {/* Mobile Menu Content - Same as LeftSidebar but mobile optimized */}
            <div className="flex-1 p-6 overflow-y-auto">
              {/* Profile Section */}
              <div className="flex items-center mb-7 cursor-pointer hover:bg-white hover:bg-opacity-5 dark:hover:bg-white dark:hover:bg-opacity-10 rounded-lg p-2 -m-2 transition-colors duration-200">
                <div className="w-10 h-10 rounded-full bg-[#30C4B5] flex items-center justify-center mr-3">
                  <span className="font-montserrat font-bold text-sm text-white">U</span>
                </div>
                <div className="flex-1">
                  <div className="font-onest font-semibold text-[13px] text-white">
                    User Name
                  </div>
                  <div className="font-onest font-normal text-[11px] text-white opacity-50">
                    user@email.com
                  </div>
                </div>
              </div>

              {/* Main Menu Section */}
              <div className="mb-9">
                <h2 className="font-onest font-semibold text-[11px] text-white mb-3 opacity-60">
                  Main Menu
                </h2>
                <div className="space-y-3">
                  <a href="/" className="flex items-center bg-[#38C5B0] dark:bg-[#30C4B5] rounded-md px-4 py-3 transition-colors duration-150">
                    <span className="font-onest font-medium text-[13px] text-white">Dashboard</span>
                  </a>
                  <a href="/notes" className="flex items-center px-4 py-3 rounded-md transition-colors duration-150 hover:bg-white hover:bg-opacity-10">
                    <span className="font-onest font-normal text-[13px] text-white opacity-60">Notes & Study</span>
                  </a>
                  <a href="/groups" className="flex items-center px-4 py-3 rounded-md transition-colors duration-150 hover:bg-white hover:bg-opacity-10">
                    <span className="font-onest font-normal text-[13px] text-white opacity-60">Study Groups</span>
                  </a>
                  <a href="/calendar" className="flex items-center px-4 py-3 rounded-md transition-colors duration-150 hover:bg-white hover:bg-opacity-10">
                    <span className="font-onest font-normal text-[13px] text-white opacity-60">Academic Calendar</span>
                  </a>
                  <a href="/mental-health" className="flex items-center px-4 py-3 rounded-md transition-colors duration-150 hover:bg-white hover:bg-opacity-10">
                    <span className="font-onest font-normal text-[13px] text-white opacity-60">Mental Health</span>
                  </a>
                  <a href="/playlists" className="flex items-center px-4 py-3 rounded-md transition-colors duration-150 hover:bg-white hover:bg-opacity-10">
                    <span className="font-onest font-normal text-[13px] text-white opacity-60">Study Playlists</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}