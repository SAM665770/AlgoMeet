import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";
import {
  useActiveSessions,
  useCreateSession,
  useMyRecentSessions,
} from "@/hooks/useSessions";
import Navbar from "@/components/Navbar";
import WelcomeSection from "@/components/WelcomeSection";
import StatsCards from "@/components/StatsCards";
import ActiveSessions from "@/components/ActiveSessions";
import RecentSessions from "@/components/RecentSessions";
import CreateSessionModal from "@/components/CreateSessionModal";

const EMPTY_ROOM = {
  problemTitle: "",
  difficulty: "",
  durationMinutes: 45,
  focusMode: true,
  isPrivate: true,
};

function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useUser();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [roomConfig, setRoomConfig] = useState(EMPTY_ROOM);

  const createSessionMutation = useCreateSession();
  const { data: activeData, isLoading: loadingActive } = useActiveSessions();
  const { data: recentData, isLoading: loadingRecent } = useMyRecentSessions();

  const activeSessions = activeData?.sessions || [];
  const recentSessions = recentData?.sessions || [];

  const handleCreateRoom = () => {
    if (!roomConfig.problemTitle || !roomConfig.difficulty) return;

    createSessionMutation.mutate(
      {
        problemTitle: roomConfig.problemTitle,
        difficulty: roomConfig.difficulty.toLowerCase(), // ? the model's enum is lowercase
        durationMinutes: roomConfig.durationMinutes,
        focusMode: roomConfig.focusMode,
        isPrivate: roomConfig.isPrivate,
      },
      {
        onSuccess: (data) => {
          setShowCreateModal(false);
          setRoomConfig(EMPTY_ROOM);
          navigate(`/session/${data.session._id}`);
        },
      },
    );
  };

  // ? the host and the participant see "Rejoin" instead of "Join" / "Full"
  const isUserInSession = (session) =>
    !!user?.id &&
    (session.host?.clerkId === user.id ||
      session.participant?.clerkId === user.id);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <WelcomeSection onCreateSession={() => setShowCreateModal(true)} />

      <div className="max-w-7xl mx-auto px-6 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <StatsCards
            activeSessionsCount={activeSessions.length}
            recentSessionsCount={recentSessions.length}
          />
          <ActiveSessions
            sessions={activeSessions}
            isLoading={loadingActive}
            isUserInSession={isUserInSession}
          />
        </div>

        <RecentSessions sessions={recentSessions} isLoading={loadingRecent} />
      </div>

      <CreateSessionModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        roomConfig={roomConfig}
        setRoomConfig={setRoomConfig}
        onCreateRoom={handleCreateRoom}
        isCreating={createSessionMutation.isPending}
      />
    </div>
  );
}

export default DashboardPage;
