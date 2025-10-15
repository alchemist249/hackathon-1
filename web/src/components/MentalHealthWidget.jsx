import { useState } from "react";
import { Brain, TrendingUp, AlertTriangle, Smile, Frown, Meh } from "lucide-react";

const mentalHealthData = {
  currentStressLevel: 6,
  weeklyAverage: 5.2,
  trend: "increasing",
  lastLoggedDate: "2024-10-14",
  studyHoursToday: 4,
  sleepHours: 6,
  mood: "okay",
  burnoutRisk: "medium"
};

const moodIcons = {
  excellent: { icon: Smile, color: "text-[#10B981]", bg: "bg-[#D1FAE5]" },
  good: { icon: Smile, color: "text-[#059669]", bg: "bg-[#ECFDF5]" },
  okay: { icon: Meh, color: "text-[#F59E0B]", bg: "bg-[#FEF3C7]" },
  stressed: { icon: Frown, color: "text-[#EF4444]", bg: "bg-[#FEE2E2]" },
  overwhelmed: { icon: Frown, color: "text-[#DC2626]", bg: "bg-[#FECACA]" }
};

function StressLevelIndicator({ level }) {
  const getColor = (level) => {
    if (level <= 3) return "bg-[#10B981]";
    if (level <= 6) return "bg-[#F59E0B]";
    return "bg-[#EF4444]";
  };

  const getTextColor = (level) => {
    if (level <= 3) return "text-[#10B981]";
    if (level <= 6) return "text-[#F59E0B]";
    return "text-[#EF4444]";
  };

  return (
    <div className="flex items-center gap-3">
      <div className="flex gap-1">
        {[...Array(10)].map((_, i) => (
          <div
            key={i}
            className={`w-2 h-6 rounded-sm ${
              i < level ? getColor(level) : "bg-[#E5E7EB] dark:bg-[#374151]"
            } transition-colors duration-200`}
          />
        ))}
      </div>
      <span className={`text-2xl font-bold ${getTextColor(level)}`}>
        {level}/10
      </span>
    </div>
  );
}

function QuickLogModal({ isOpen, onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    stressLevel: 5,
    mood: "okay",
    studyHours: 0,
    sleepHours: 8,
    notes: ""
  });

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-[#1E1E1E] rounded-xl p-6 w-full max-w-md border border-[#E7ECF3] dark:border-[#2A2A2A]">
        <h3 className="font-montserrat font-bold text-lg text-[#04111C] dark:text-[#E5E7EB] mb-4">
          Quick Mental Health Check-in
        </h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#374151] dark:text-[#E5E7EB] mb-2">
              Stress Level (1-10)
            </label>
            <input
              type="range"
              min="1"
              max="10"
              value={formData.stressLevel}
              onChange={(e) => setFormData({...formData, stressLevel: parseInt(e.target.value)})}
              className="w-full h-2 bg-[#E5E7EB] dark:bg-[#374151] rounded-lg appearance-none cursor-pointer"
            />
            <div className="text-center mt-1 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
              {formData.stressLevel}/10
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#374151] dark:text-[#E5E7EB] mb-2">
              Current Mood
            </label>
            <select
              value={formData.mood}
              onChange={(e) => setFormData({...formData, mood: e.target.value})}
              className="w-full px-3 py-2 border border-[#D1D5DB] dark:border-[#374151] rounded-lg bg-white dark:bg-[#262626] text-[#374151] dark:text-[#E5E7EB] focus:border-[#30C4B5] focus:ring-1 focus:ring-[#30C4B5]"
            >
              <option value="excellent">Excellent</option>
              <option value="good">Good</option>
              <option value="okay">Okay</option>
              <option value="stressed">Stressed</option>
              <option value="overwhelmed">Overwhelmed</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#374151] dark:text-[#E5E7EB] mb-2">
                Study Hours Today
              </label>
              <input
                type="number"
                min="0"
                max="24"
                value={formData.studyHours}
                onChange={(e) => setFormData({...formData, studyHours: parseInt(e.target.value)})}
                className="w-full px-3 py-2 border border-[#D1D5DB] dark:border-[#374151] rounded-lg bg-white dark:bg-[#262626] text-[#374151] dark:text-[#E5E7EB] focus:border-[#30C4B5] focus:ring-1 focus:ring-[#30C4B5]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#374151] dark:text-[#E5E7EB] mb-2">
                Sleep Hours
              </label>
              <input
                type="number"
                min="0"
                max="24"
                value={formData.sleepHours}
                onChange={(e) => setFormData({...formData, sleepHours: parseInt(e.target.value)})}
                className="w-full px-3 py-2 border border-[#D1D5DB] dark:border-[#374151] rounded-lg bg-white dark:bg-[#262626] text-[#374151] dark:text-[#E5E7EB] focus:border-[#30C4B5] focus:ring-1 focus:ring-[#30C4B5]"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#374151] dark:text-[#E5E7EB] mb-2">
              Notes (optional)
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
              placeholder="How are you feeling today?"
              className="w-full px-3 py-2 border border-[#D1D5DB] dark:border-[#374151] rounded-lg bg-white dark:bg-[#262626] text-[#374151] dark:text-[#E5E7EB] focus:border-[#30C4B5] focus:ring-1 focus:ring-[#30C4B5] resize-none"
              rows="3"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-[#D1D5DB] dark:border-[#374151] text-[#374151] dark:text-[#E5E7EB] rounded-lg hover:bg-[#F9FAFB] dark:hover:bg-[#374151] transition-colors duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-[#30C4B5] hover:bg-[#29AF9F] text-white rounded-lg transition-colors duration-200"
            >
              Log Check-in
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function MentalHealthWidget() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const data = mentalHealthData;
  const MoodIcon = moodIcons[data.mood].icon;

  const getBurnoutRiskColor = (risk) => {
    switch (risk) {
      case "low":
        return "text-[#10B981] bg-[#D1FAE5] border-[#10B981]";
      case "medium":
        return "text-[#F59E0B] bg-[#FEF3C7] border-[#F59E0B]";
      case "high":
        return "text-[#EF4444] bg-[#FEE2E2] border-[#EF4444]";
      default:
        return "text-[#6B7280] bg-[#F3F4F6] border-[#6B7280]";
    }
  };

  const handleQuickLog = (formData) => {
    console.log("Logging mental health data:", formData);
    // Here you would typically send this data to your backend
  };

  return (
    <>
      <section className="w-full">
        <div className="max-w-[1280px] mx-auto bg-white dark:bg-[#1E1E1E] border border-[#E7ECF3] dark:border-[#2A2A2A] rounded-xl p-6 md:p-8 transition-colors duration-200">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Brain size={24} className="text-[#30C4B5]" />
              <h2 className="font-montserrat text-xl font-bold text-[#04111C] dark:text-[#E5E7EB]">
                Mental Health & Wellness
              </h2>
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-4 py-2 bg-[#30C4B5] hover:bg-[#29AF9F] text-white rounded-lg text-sm font-medium transition-colors duration-200"
            >
              Quick Check-in
            </button>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Current Stress Level */}
            <div className="bg-[#F8FFFE] dark:bg-[#1A2E2B] rounded-lg p-4 border border-[#E0F2F1] dark:border-[#2A4A42]">
              <h3 className="font-montserrat font-semibold text-sm text-[#374151] dark:text-[#E5E7EB] mb-3">
                Current Stress Level
              </h3>
              <StressLevelIndicator level={data.currentStressLevel} />
              <div className="mt-2 flex items-center gap-1 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                <TrendingUp size={12} />
                <span>Weekly avg: {data.weeklyAverage}</span>
              </div>
            </div>

            {/* Current Mood */}
            <div className="bg-[#F8FFFE] dark:bg-[#1A2E2B] rounded-lg p-4 border border-[#E0F2F1] dark:border-[#2A4A42]">
              <h3 className="font-montserrat font-semibold text-sm text-[#374151] dark:text-[#E5E7EB] mb-3">
                Current Mood
              </h3>
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-full ${moodIcons[data.mood].bg} flex items-center justify-center`}>
                  <MoodIcon size={24} className={moodIcons[data.mood].color} />
                </div>
                <div>
                  <div className="font-medium text-[#04111C] dark:text-[#E5E7EB] capitalize">
                    {data.mood}
                  </div>
                  <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                    Last logged: {data.lastLoggedDate}
                  </div>
                </div>
              </div>
            </div>

            {/* Study & Sleep Balance */}
            <div className="bg-[#F8FFFE] dark:bg-[#1A2E2B] rounded-lg p-4 border border-[#E0F2F1] dark:border-[#2A4A42]">
              <h3 className="font-montserrat font-semibold text-sm text-[#374151] dark:text-[#E5E7EB] mb-3">
                Today's Balance
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">Study Hours</span>
                  <span className="font-medium text-[#04111C] dark:text-[#E5E7EB]">{data.studyHoursToday}h</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">Sleep Hours</span>
                  <span className="font-medium text-[#04111C] dark:text-[#E5E7EB]">{data.sleepHours}h</span>
                </div>
              </div>
            </div>

            {/* Burnout Risk */}
            <div className="bg-[#F8FFFE] dark:bg-[#1A2E2B] rounded-lg p-4 border border-[#E0F2F1] dark:border-[#2A4A42]">
              <h3 className="font-montserrat font-semibold text-sm text-[#374151] dark:text-[#E5E7EB] mb-3">
                Burnout Risk
              </h3>
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle size={16} className="text-[#F59E0B]" />
                <span className={`text-xs px-2 py-1 rounded-full border font-medium capitalize ${getBurnoutRiskColor(data.burnoutRisk)}`}>
                  {data.burnoutRisk} Risk
                </span>
              </div>
              <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                {data.burnoutRisk === "medium" 
                  ? "Consider taking breaks and managing workload"
                  : data.burnoutRisk === "high"
                  ? "Take immediate action to reduce stress"
                  : "You're maintaining a healthy balance"
                }
              </p>
            </div>
          </div>

          {/* Recommendations */}
          <div className="mt-6 p-4 bg-[#F0F9FF] dark:bg-[#1E293B] border border-[#BAE6FD] dark:border-[#334155] rounded-lg">
            <h4 className="font-montserrat font-semibold text-[#0369A1] dark:text-[#60A5FA] mb-2">
              Wellness Recommendations
            </h4>
            <ul className="text-sm text-[#0369A1] dark:text-[#60A5FA] space-y-1">
              <li>• Take a 15-minute break every 2 hours of studying</li>
              <li>• Try meditation or deep breathing exercises</li>
              <li>• Aim for 7-8 hours of sleep tonight</li>
              <li>• Connect with friends or study groups for social support</li>
            </ul>
          </div>
        </div>
      </section>

      <QuickLogModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleQuickLog}
      />
    </>
  );
}