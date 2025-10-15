import { useState } from "react";
import { Calendar, Clock, AlertTriangle, CheckCircle } from "lucide-react";

const examsData = [
  {
    id: 1,
    title: "Mid Term 1 - Computer Science",
    type: "mid1",
    predictedDate: "2024-11-15",
    actualDate: null,
    isConfirmed: false,
    syllabusCoverage: 40,
    daysUntil: 12,
    status: "upcoming",
    className: "Computer Science 101"
  },
  {
    id: 2,
    title: "Data Structures Quiz",
    type: "quiz",
    predictedDate: "2024-11-08",
    actualDate: "2024-11-08",
    isConfirmed: true,
    syllabusCoverage: 25,
    daysUntil: 5,
    status: "confirmed",
    className: "Data Structures"
  },
  {
    id: 3,
    title: "Mid Term 2 - Computer Science",
    type: "mid2",
    predictedDate: "2024-12-15",
    actualDate: null,
    isConfirmed: false,
    syllabusCoverage: 70,
    daysUntil: 42,
    status: "predicted",
    className: "Computer Science 101"
  },
  {
    id: 4,
    title: "Final Exam - Data Structures",
    type: "final",
    predictedDate: "2025-01-15",
    actualDate: null,
    isConfirmed: false,
    syllabusCoverage: 100,
    daysUntil: 73,
    status: "predicted",
    className: "Data Structures"
  },
];

function ExamCard({ exam }) {
  const getStatusColor = (status) => {
    switch (status) {
      case "confirmed":
        return "bg-[#E8F5E8] text-[#2D5A2D] border-[#4ADE80] dark:bg-[#1A2E1A] dark:text-[#4ADE80] dark:border-[#4ADE80]";
      case "upcoming":
        return "bg-[#FFF4E6] text-[#8B4513] border-[#FB923C] dark:bg-[#2D1B0A] dark:text-[#FB923C] dark:border-[#FB923C]";
      case "predicted":
        return "bg-[#F0F9FF] text-[#1E40AF] border-[#3B82F6] dark:bg-[#1E293B] dark:text-[#60A5FA] dark:border-[#60A5FA]";
      default:
        return "bg-[#F3F4F6] text-[#6B7280] border-[#9CA3AF] dark:bg-[#374151] dark:text-[#9CA3AF] dark:border-[#9CA3AF]";
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case "final":
        return <AlertTriangle size={16} className="text-[#EF4444]" />;
      case "mid1":
      case "mid2":
        return <Calendar size={16} className="text-[#F59E0B]" />;
      case "quiz":
        return <Clock size={16} className="text-[#10B981]" />;
      default:
        return <Calendar size={16} className="text-[#6B7280]" />;
    }
  };

  const getUrgencyLevel = (days) => {
    if (days <= 7) return "urgent";
    if (days <= 14) return "soon";
    return "normal";
  };

  const urgency = getUrgencyLevel(exam.daysUntil);

  return (
    <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-[#E3E8F4] dark:border-[#2A2A2A] p-5 transition-all duration-200 hover:shadow-lg dark:hover:shadow-2xl">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-2">
          {getTypeIcon(exam.type)}
          <span className={`text-xs px-2 py-1 rounded-full font-medium border ${getStatusColor(exam.status)}`}>
            {exam.isConfirmed ? "Confirmed" : "Predicted"}
          </span>
        </div>
        <div className={`text-right ${urgency === "urgent" ? "text-[#EF4444]" : urgency === "soon" ? "text-[#F59E0B]" : "text-[#6B7280] dark:text-[#9CA3AF]"}`}>
          <div className="text-lg font-bold">
            {exam.daysUntil}
          </div>
          <div className="text-xs">
            days left
          </div>
        </div>
      </div>

      {/* Title and Class */}
      <h3 className="font-montserrat font-semibold text-base text-[#04111C] dark:text-[#E5E7EB] mb-1 leading-tight">
        {exam.title}
      </h3>
      <p className="text-sm text-[#30C4B5] font-medium mb-3">
        {exam.className}
      </p>

      {/* Date */}
      <div className="flex items-center gap-2 mb-3">
        <Calendar size={14} className="text-[#6B7280] dark:text-[#9CA3AF]" />
        <span className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">
          {new Date(exam.predictedDate).toLocaleDateString('en-US', { 
            weekday: 'short', 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
          })}
        </span>
      </div>

      {/* Syllabus Coverage */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">Syllabus Coverage</span>
          <span className="text-sm font-medium text-[#04111C] dark:text-[#E5E7EB]">{exam.syllabusCoverage}%</span>
        </div>
        <div className="w-full h-2 bg-[#E5F5F2] dark:bg-[#374151] rounded-full overflow-hidden">
          <div 
            className="h-full bg-[#30C4B5] rounded-full transition-all duration-300"
            style={{ width: `${exam.syllabusCoverage}%` }}
          />
        </div>
      </div>

      {/* Action Button */}
      <button className="w-full py-2 px-4 bg-[#F8FFFE] dark:bg-[#1A2E2B] border border-[#30C4B5] text-[#30C4B5] rounded-lg hover:bg-[#30C4B5] hover:text-white transition-colors duration-200 text-sm font-medium">
        {exam.isConfirmed ? "View Details" : "Update Date"}
      </button>
    </div>
  );
}

export default function UpcomingExams() {
  const [filter, setFilter] = useState("all");

  const filteredExams = examsData.filter(exam => {
    if (filter === "all") return true;
    if (filter === "confirmed") return exam.isConfirmed;
    if (filter === "predicted") return !exam.isConfirmed;
    return true;
  });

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
            Academic Calendar
          </h2>
          <div className="flex items-center gap-3">
            <select 
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#D1D5DB] dark:border-[#374151] bg-white dark:bg-[#262626] text-sm text-[#374151] dark:text-[#E5E7EB] focus:border-[#30C4B5] focus:ring-1 focus:ring-[#30C4B5] transition-colors duration-200"
            >
              <option value="all">All Exams</option>
              <option value="confirmed">Confirmed</option>
              <option value="predicted">Predicted</option>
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
              Add Exam
            </button>
          </div>
        </div>

        {/* Exams Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6">
          {filteredExams.map((exam) => (
            <ExamCard key={exam.id} exam={exam} />
          ))}
        </div>

        {/* Study Recommendation */}
        <div className="mt-8 p-4 bg-[#FFF9E6] dark:bg-[#2D2A0A] border border-[#FDE047] dark:border-[#FDE047] rounded-lg">
          <div className="flex items-start gap-3">
            <AlertTriangle size={20} className="text-[#F59E0B] flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-montserrat font-semibold text-[#92400E] dark:text-[#FDE047] mb-1">
                Study Recommendation
              </h4>
              <p className="text-sm text-[#92400E] dark:text-[#FDE047]">
                You have 2 exams in the next 2 weeks. Consider starting intensive study sessions for Computer Science Mid Term 1. 
                Based on your current progress, you should focus on completing 60% more of the syllabus.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}