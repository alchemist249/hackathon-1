import { useState, useEffect } from "react";
import { Music, ThumbsUp, ThumbsDown, Plus, ExternalLink, Users } from "lucide-react";
import LeftSidebar from "@/components/LeftSidebar";
import Header from "@/components/Header";
import useUser from "@/utils/useUser";

export default function PlaylistsPage() {
  const { data: user } = useUser();
  const [playlists, setPlaylists] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedClass, setSelectedClass] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    spotifyUrl: '',
    classId: ''
  });

  useEffect(() => {
    if (user) {
      fetchClasses();
      fetchPlaylists();
    }
  }, [user]);

  const fetchClasses = async () => {
    try {
      const response = await fetch('/api/classes');
      if (response.ok) {
        const data = await response.json();
        setClasses(data.classes || []);
      }
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const fetchPlaylists = async () => {
    try {
      const url = selectedClass ? `/api/playlists?classId=${selectedClass}` : '/api/playlists';
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        setPlaylists(data.playlists || []);
      }
    } catch (error) {
      console.error('Error fetching playlists:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchPlaylists();
    }
  }, [selectedClass, user]);

  const handleVote = async (playlistId, voteType) => {
    try {
      const response = await fetch('/api/playlists/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playlistId, voteType })
      });

      if (response.ok) {
        fetchPlaylists();
      }
    } catch (error) {
      console.error('Error voting:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/playlists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        setFormData({ title: '', description: '', spotifyUrl: '', classId: '' });
        setShowCreateForm(false);
        fetchPlaylists();
      }
    } catch (error) {
      console.error('Error creating playlist:', error);
    }
  };

  if (!user) {
    return (
      <div className="flex min-h-screen bg-[#F7F9FC] dark:bg-[#121212] items-center justify-center">
        <div className="text-center">
          <p className="text-[#6B7280] dark:text-[#9CA3AF] font-inter">Please sign in to view playlists</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F7F9FC] dark:bg-[#121212] transition-colors duration-200">
      <LeftSidebar />
      <div className="flex-1 md:ml-64">
        <Header />
        <main className="p-4 md:p-6 space-y-6">
          {/* Header Section */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="font-montserrat font-bold text-2xl text-[#001D2E] dark:text-white">
                Study Playlists
              </h1>
              <p className="text-[#6B7280] dark:text-[#9CA3AF] font-inter mt-1">
                Discover and share music for focused studying
              </p>
            </div>
            <button
              onClick={() => setShowCreateForm(true)}
              className="flex items-center px-4 py-2 bg-[#30C4B5] hover:bg-[#29AF9F] text-white rounded-lg font-inter font-medium transition-colors duration-200"
            >
              <Plus size={20} className="mr-2" />
              Add Playlist
            </button>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-4">
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="px-4 py-2 border border-[#D1D5DB] dark:border-[#374151] rounded-lg bg-white dark:bg-[#262626] text-[#111827] dark:text-[#E5E7EB] font-inter"
            >
              <option value="">All Classes</option>
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name}
                </option>
              ))}
            </select>
          </div>

          {/* Create Form Modal */}
          {showCreateForm && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white dark:bg-[#1E1E1E] rounded-lg p-6 w-full max-w-md">
                <h3 className="font-montserrat font-bold text-lg text-[#001D2E] dark:text-white mb-4">
                  Share a Study Playlist
                </h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-[#374151] dark:text-[#E5E7EB] mb-2">
                      Class
                    </label>
                    <select
                      value={formData.classId}
                      onChange={(e) => setFormData({...formData, classId: e.target.value})}
                      required
                      className="w-full px-3 py-2 border border-[#D1D5DB] dark:border-[#374151] rounded-lg bg-white dark:bg-[#262626] text-[#111827] dark:text-[#E5E7EB]"
                    >
                      <option value="">Select a class</option>
                      {classes.map((cls) => (
                        <option key={cls.id} value={cls.id}>
                          {cls.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-[#374151] dark:text-[#E5E7EB] mb-2">
                      Playlist Title
                    </label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({...formData, title: e.target.value})}
                      required
                      className="w-full px-3 py-2 border border-[#D1D5DB] dark:border-[#374151] rounded-lg bg-white dark:bg-[#262626] text-[#111827] dark:text-[#E5E7EB]"
                      placeholder="Enter playlist title"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#374151] dark:text-[#E5E7EB] mb-2">
                      Spotify URL
                    </label>
                    <input
                      type="url"
                      value={formData.spotifyUrl}
                      onChange={(e) => setFormData({...formData, spotifyUrl: e.target.value})}
                      required
                      className="w-full px-3 py-2 border border-[#D1D5DB] dark:border-[#374151] rounded-lg bg-white dark:bg-[#262626] text-[#111827] dark:text-[#E5E7EB]"
                      placeholder="https://open.spotify.com/playlist/..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#374151] dark:text-[#E5E7EB] mb-2">
                      Description
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      rows={3}
                      className="w-full px-3 py-2 border border-[#D1D5DB] dark:border-[#374151] rounded-lg bg-white dark:bg-[#262626] text-[#111827] dark:text-[#E5E7EB]"
                      placeholder="Describe your playlist"
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      type="submit"
                      className="flex-1 bg-[#30C4B5] hover:bg-[#29AF9F] text-white py-2 rounded-lg font-medium transition-colors duration-200"
                    >
                      Share Playlist
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCreateForm(false)}
                      className="flex-1 bg-[#6B7280] hover:bg-[#4B5563] text-white py-2 rounded-lg font-medium transition-colors duration-200"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Playlists Grid */}
          {loading ? (
            <div className="text-center py-8">
              <div className="w-8 h-8 border-4 border-[#30C4B5] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-[#6B7280] dark:text-[#9CA3AF] font-inter">Loading playlists...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {playlists.map((playlist) => (
                <div
                  key={playlist.id}
                  className="bg-white dark:bg-[#1E1E1E] rounded-lg border border-[#E7ECF3] dark:border-[#2A2A2A] p-6 transition-all duration-200 hover:shadow-lg"
                >
                  <div className="flex items-start justify-between mb-4">
                    <Music className="text-[#30C4B5] w-6 h-6" />
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleVote(playlist.id, 'upvote')}
                        className={`flex items-center gap-1 px-2 py-1 rounded text-sm transition-colors duration-200 ${
                          playlist.user_vote === 'upvote'
                            ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                            : 'text-[#6B7280] hover:text-green-600'
                        }`}
                      >
                        <ThumbsUp size={14} />
                        {playlist.upvotes}
                      </button>
                      <button
                        onClick={() => handleVote(playlist.id, 'downvote')}
                        className={`flex items-center gap-1 px-2 py-1 rounded text-sm transition-colors duration-200 ${
                          playlist.user_vote === 'downvote'
                            ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'
                            : 'text-[#6B7280] hover:text-red-600'
                        }`}
                      >
                        <ThumbsDown size={14} />
                        {playlist.downvotes}
                      </button>
                    </div>
                  </div>

                  <h3 className="font-montserrat font-semibold text-lg text-[#001D2E] dark:text-white mb-2">
                    {playlist.title}
                  </h3>

                  <div className="flex items-center text-sm text-[#6B7280] dark:text-[#9CA3AF] mb-2">
                    <Users size={14} className="mr-1" />
                    {playlist.class_name}
                  </div>

                  {playlist.description && (
                    <p className="text-[#6B7280] dark:text-[#9CA3AF] text-sm mb-4 line-clamp-2">
                      {playlist.description}
                    </p>
                  )}

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                      by {playlist.created_by_name}
                    </span>
                    <a
                      href={playlist.spotify_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center text-[#30C4B5] hover:text-[#29AF9F] font-medium text-sm transition-colors duration-200"
                    >
                      <ExternalLink size={14} className="mr-1" />
                      Open in Spotify
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && playlists.length === 0 && (
            <div className="text-center py-12">
              <Music className="w-16 h-16 text-[#D1D5DB] dark:text-[#374151] mx-auto mb-4" />
              <h3 className="font-montserrat font-semibold text-lg text-[#001D2E] dark:text-white mb-2">
                No playlists yet
              </h3>
              <p className="text-[#6B7280] dark:text-[#9CA3AF] font-inter mb-4">
                Be the first to share a study playlist with your class!
              </p>
              <button
                onClick={() => setShowCreateForm(true)}
                className="px-6 py-2 bg-[#30C4B5] hover:bg-[#29AF9F] text-white rounded-lg font-inter font-medium transition-colors duration-200"
              >
                Share Your First Playlist
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}