import { create } from 'zustand';
import { useUserStore } from './useUserStore';
import { SAMPLE_OPINIONS, ACTIVE_SESSION, PAST_SESSIONS } from '../constants/opinions';
import { 
  Opinion, 
  Session, 
  Screen,
  DPNState
} from '../types';
import { 
  convertSampleToOpinion, 
  createNewOpinion 
} from '../utils/opinion-logic';

// Pilih layar awal dari state pengguna yang tersimpan (satu sumber: useUserStore).
function getInitialScreen(): Screen {
  const { isLoggedIn, provinceId, hasCompletedOnboarding } = useUserStore.getState();
  if (isLoggedIn && provinceId && hasCompletedOnboarding) return 'room';
  if (isLoggedIn && !provinceId) return 'onboarding';
  return 'landing';
}

export const useDPNStore = create<DPNState>((set, get) => ({
  screen: getInitialScreen(),
  setScreen: (s: Screen) => set({ screen: s }),

  userProvinsi: useUserStore.getState().provinceName,
  setUserProvinsi: (p: string) => {
    set({ userProvinsi: p });
  },

  activeSession: ACTIVE_SESSION as Session,

  pastSessions: PAST_SESSIONS as Session[],

  opinions: SAMPLE_OPINIONS.map((op, idx) => convertSampleToOpinion(op, idx)),

  addOpinion: (op: Omit<Opinion, 'id' | 'nomorDokumen' | 'createdAt' | 'sessionId'>) => {
    const state = get();
    const newOp = createNewOpinion(state, op);

    const newVotes = { ...state.activeSession.votes };
    newVotes[op.vote] += 1;

    set({
      opinions: [...state.opinions, newOp],
      activeSession: {
        ...state.activeSession,
        totalPendapat: state.activeSession.totalPendapat + 1,
        votes: newVotes,
      },
      lastSubmittedOpinion: newOp,
      hasVoted: true,
    });
  },

  selectedCharId: null,
  setSelectedCharId: (id: number | null) => set({ selectedCharId: id }),

  playerPos: null,
  setPlayerPos: (p: { x: number; y: number } | null) => set({ playerPos: p }),

  showShareCard: false,
  setShowShareCard: (v: boolean) => set({ showShareCard: v }),
  lastSubmittedOpinion: null,

  hasVoted: false,
}));

// Jaga userProvinsi tetap sinkron dengan useUserStore (mis. setelah logout).
useUserStore.subscribe((state, prev) => {
  if (state.provinceName !== prev.provinceName) {
    useDPNStore.setState({ userProvinsi: state.provinceName });
  }
});
