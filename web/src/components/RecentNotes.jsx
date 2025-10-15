import { useState, useEffect } from "react";
import { FileText, User, Star, Clock } from "lucide-react";

const notesData = [
  {
    id: 1,
    title: "Variables and Data Types - Easy Guide",
    module: "Programming Basics",
    type: "easy",
    uploadedBy: "Prof. Johnson",
    isFromTeacher: true,
    isFromTopper: false,
    uploadDate: "2 days ago",
    preview: "Variables are containers for storing data values. In most programming languages...",
  },
  {
    id: 2,
    title: "Advanced OOP Concepts - Exam Ready",
    module: "Object-Oriented Programming", 
    type: "exam_ready",
    uploadedBy: "Sarah Chen",
    isFromTeacher: false,
    isFromTopper: true,
    uploadDate: "1 week ago",
    preview: "Comprehensive guide covering inheritance, polymorphism, encapsulation...",
  },
  {
    id: 3,
    title: "Array Operations and Algorithms",
    module: "Data Structures",
    type: "easy",
    uploadedBy: "Mike Rodriguez",
    isFromTeacher: false,
    isFromTopper: false,
    uploadDate: "3 days ago",
    preview: "Basic array operations including insertion, deletion, searching...",
  },
  {
    id: 4,
    title: "Graph Theory - Complete Notes",
    module: "Advanced Algorithms",
    type: "exam_ready",
    uploadedBy: "Dr. Smith",
    isFromTeacher: true,
    isFromTopper: false,
    uploadDate: "5 days ago",
    preview: "Detailed coverage of graph algorithms, traversal methods, shortest paths...",
  },
];

function NoteCard({ note }) {
  const [isHovered, setIsHovered] = useState(false);

  const getTypeColor = (type) => {
    return type === "easy" 
      ? "bg-[#E8F5E8] text-[#2D5A2D] dark:bg-[#1A2E1A] dark:text-[#4ADE80]"
      : "bg-[#FFF4E6] text-[#8B4513] dark:bg-[#2D1B0A] dark:text-[#FB923C]";
  };

  const getBadgeIcon = () => {
    if (note.isFromTeacher) {
      return <User size={12} className="text-[#30C4B5]" />;
    }
    if (note.isFromTopper) {
      return <Star size={12} className="text-[#FFD700]" />;
    }
    return null;
  };

  const getBadgeText = () => {
    if (note.isFromTeacher) return "Teacher";
    if (note.isFromTopper) return "Topper";
    return "Student";
  };

  return (
    <div
      className={`
        bg-white dark:bg-[#1E1E1E] rounded-xl border border-[#E3E8F4] dark:border-[#2A2A2A] cursor-pointer
        transition-all duration-200 ease-out p-5
        ${isHovered ? "transform -translate-y-0.5 shadow-lg dark:shadow-2xl" : ""}
      `}
      style={{
        boxShadow: isHovered
          ? document.documentElement.classList.contains("dark")
            ? "0 8px 25px rgba(255, 255, 255, 0.05)"
            : "0 6px 20px rgba(32, 50, 89, 0.05)"
          : "none",
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <FileText size={16} className="text-[#30C4B5] flex-shrink-0" />
          <span className={`text-xs px-2 py-1 rounded-full font-medium ${getTypeColor(note.type)}`}>
            {note.type === "easy" ? "Easy to Understand" : "Exam Ready"}
          </span>
        </div>
        <div className="flex items-center gap-1 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
          <Clock size={12} />
          <span>{note.uploadDate}</span>
        </div>
      </div>

      {/* Title */}
      <h3 className="font-montserrat font-semibold text-base text-[#04111C] dark:text-[#E5E7EB] mb-2 leading-tight transition-colors duration-200">
        {note.title}
      </h3>

      {/* Module */}
      <p className="text-sm text-[#30C4B5] font-medium mb-3">
        {note.module}
      </p>

      {/* Preview */}
      <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mb-4 line-clamp-2">
        {note.preview}
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {getBadgeIcon()}
          <span className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
            by {note.uploadedBy}
          </span>
          <span className={`text-xs px-2 py-0.5 rounded-full ${
            note.isFromTeacher 
              ? "bg-[#E8F5E8] text-[#2D5A2D] dark:bg-[#1A2E1A] dark:text-[#4ADE80]"
              : note.isFromTopper
              ? "bg-[#FFF9E6] text-[#8B6914] dark:bg-[#2D2A0A] dark:text-[#FDE047]"
              : "bg-[#F3F4F6] text-[#6B7280] dark:bg-[#374151] dark:text-[#9CA3AF]"
          }`}>
            {getBadgeText()}
          </span>
        </div>
        <button className="text-[#30C4B5] hover:text-[#29AF9F] text-sm font-medium transition-colors duration-200">
          View
        </button>
      </div>
    </div>
  );
}

export default function RecentNotes() {
  return (
    <section className="w-full">
      {/* Container with background */}
      <div className="max-w-[1280px] mx-auto bg-white dark:bg-[#1E1E1E] border border-[#E7ECF3] dark:border-[#2A2A2A] rounded-xl p-6 md:p-8 transition-colors duration-200">
        {/* Header Row */}
        <div className="flex items-center justify-between mb-6">
          <h2
            className="font-montserrat text-xl font-bold text-[#04111C] dark:text-[#E5E7EB] transition-colors duration-200"
            role="heading"
            aria-level="2"
          >
            Recent Notes (24)
          </h2>
          <div className="flex items-center gap-3">
            <select className="px-3 py-2 rounded-lg border border-[#D1D5DB] dark:border-[#374151] bg-white dark:bg-[#262626] text-sm text-[#374151] dark:text-[#E5E7EB] focus:border-[#30C4B5] focus:ring-1 focus:ring-[#30C4B5] transition-colors duration-200">
              <option value="all">All Types</option>
              <option value="easy">Easy to Understand</option>
              <option value="exam_ready">Exam Ready</option>
            </select>
            <button
              className="
                px-4 py-2 rounded-lg text-sm font-inter font-medium
                bg-[#E4FAF1] bg-opacity-70 text-[#23B4A0]
                dark:bg-[#1A332B] dark:bg-opacity-80 dark:text-[#34D399]
                hover:bg-[#D6F5EC] hover:text-[#189A84]
                dark:hover:bg-[#1F3D33] dark:hover:text-[#22C55E]
                transition-all duration-200 ease-out
                focus:outline-none focus:ring-2 focus:ring-[#23B4A0] focus:ring-opacity-50
              "
            >
              View All
            </button>
          </div>
        </div>

        {/* Notes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6">
          {notesData.map((note) => (
            <NoteCard key={note.id} note={note} />
          ))}
        </div>
      </div>
    </section>
  );
}