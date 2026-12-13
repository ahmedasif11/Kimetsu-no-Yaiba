import axios from 'axios';

const TOKEN_KEY = 'kng-access-token';
const REFRESH_KEY = 'kng-refresh-token';

export const api = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshing: Promise<string> | null = null;

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      const refreshToken = localStorage.getItem(REFRESH_KEY);
      if (refreshToken) {
        if (!refreshing) {
          refreshing = axios
            .post('/api/v1/auth/refresh', {}, {
              headers: { Authorization: `Bearer ${refreshToken}` },
            })
            .then((r) => {
              const { accessToken, refreshToken: newRefresh } = r.data.data;
              localStorage.setItem(TOKEN_KEY, accessToken);
              if (newRefresh) localStorage.setItem(REFRESH_KEY, newRefresh);
              return accessToken;
            })
            .catch(() => {
              localStorage.removeItem(TOKEN_KEY);
              localStorage.removeItem(REFRESH_KEY);
              window.dispatchEvent(new Event('auth:logout'));
              return Promise.reject(error);
            })
            .finally(() => { refreshing = null; });
        }
        try {
          const newToken = await refreshing;
          original.headers.Authorization = `Bearer ${newToken}`;
          return api.request(original);
        } catch {
          return Promise.reject(error);
        }
      } else {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(REFRESH_KEY);
        window.dispatchEvent(new Event('auth:logout'));
      }
    }
    return Promise.reject(error);
  }
);

export const storeTokens = (accessToken: string, refreshToken: string) => {
  localStorage.setItem(TOKEN_KEY, accessToken);
  localStorage.setItem(REFRESH_KEY, refreshToken);
};

export const clearTokens = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
};

export const getAccessToken = () => localStorage.getItem(TOKEN_KEY);

export type ApiUser = {
  id: string;
  email: string;
  slayerName: string;
  breathingStyle: 'flame' | 'water' | 'sun';
  level: number;
  xp: number;
  xpInLevel?: number;
  xpToNextLevel: number;
  rank: string;
  rankNumeric: number;
  spiritEnergy: number;
  maxSpiritEnergy: number;
  avatarUrl?: string;
  bannerUrl?: string;
  affiliation?: string;
  title?: string;
  demonsSlain: number;
  duelsWon: number;
  missionsCleared: number;
  totalBattles: number;
  breathingMastery: number;
  concentration: number;
  vitalityLevel: number;
  legendaryFeat: { title: string; description: string };
};

export type ApiSuccessResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  errors: string[];
};

export type AuthResponse = {
  user: ApiUser;
  accessToken: string;
  refreshToken: string;
};

export const authApi = {
  login: (email: string, password: string) =>
    api.post<ApiSuccessResponse<AuthResponse>>('/auth/login', { email, password }),

  register: (data: {
    email: string;
    password: string;
    slayerName: string;
    breathingStyle: string;
    affiliation?: string;
    title?: string;
    avatarUrl?: string;
    bannerUrl?: string;
  }) => api.post<ApiSuccessResponse<AuthResponse>>('/auth/register', data),

  me: () => api.get<ApiSuccessResponse<ApiUser>>('/auth/me'),

  changePassword: (currentPassword: string, newPassword: string) =>
    api.post('/auth/change-password', { currentPassword, newPassword }),
};

export const userApi = {
  getProfile: () => api.get<ApiSuccessResponse<ApiUser>>('/users/profile'),
  updateProfile: (data: Partial<ApiUser>) =>
    api.patch<ApiSuccessResponse<ApiUser>>('/users/profile', data),
  getStats: () => api.get<ApiSuccessResponse<{
    demonsSlain: number;
    duelsWon: number;
    missionsCleared: number;
    totalBattles: number;
    breathingMastery: number;
    concentration: number;
    vitalityLevel: number;
    level: number;
    xp: number;
    xpInLevel: number;
    xpToNextLevel: number;
    rank: string;
  }>>('/users/stats'),
};

// Actual API response shape for quiz questions (options include correct field)
export type AnswerReveal = {
  correctOptionId: number | null;
  correctForm: string;
  correctName: string;
  lesson: string;
};

export type QuizQuestion = {
  id: string;
  tier: string;
  module?: string;
  lesson?: string;
  bossAction: string;
  question: string;
  options: { id: number; form: string; name: string; correct?: boolean }[];
};

export type TrainingQuestion = {
  id: string;
  tier: string;
  module?: string;
  lesson?: string;
  bossAction: string;
  question: string;
  options: { id: number; form: string; name: string; correct?: boolean }[];
};

export type BattleActionResult = {
  isCorrect: boolean | null;
  bossHp: number;
  playerHp: number;
  maxPlayerHp: number;
  spiritEnergy: number;
  combo: number;
  phaseNum: number;
  stage: 'active' | 'phase-transition' | 'victory' | 'defeated';
  voltDashCooldown: number;
  sunBurstCooldown: number;
  round: number;
  seq: number;
  reveal: AnswerReveal | null;
  ability: string | null;
};

export const quizApi = {
  getBattleQuestions: (tier = 'normal') =>
    api.get<ApiSuccessResponse<QuizQuestion[]>>(`/quiz/battle?tier=${tier}`),
  getTrainingQuestions: (module?: string) =>
    api.get<ApiSuccessResponse<TrainingQuestion[]>>('/quiz/training', {
      params: module ? { module } : undefined,
    }),
  verifyAnswer: (questionId: string, selectedOptionId: number) =>
    api.post<ApiSuccessResponse<{ isCorrect: boolean }>>(`/quiz/${questionId}/verify`, { selectedOptionId }),
};

export type ApiBattleListItem = {
  id: string;
  name: string;
  bossTitle: string;
  requiredLevel: number;
  victoryXp: number;
  maxPhases: number;
  unlocked: boolean;
  phases: {
    phaseNum: number;
    hpFloor: number;
    playerDmgPerWrong: number;
    bossDmgPerCorrect: number;
    dangerLabel: string;
  }[];
};

export const battleApi = {
  list: () =>
    api.get<ApiSuccessResponse<ApiBattleListItem[]>>('/battles'),

  createSession: (tier: string) =>
    api.post<ApiSuccessResponse<{
      sessionId: string;
      battleTier: string;
      bossConfig: Record<string, unknown>;
      playerMaxHp: number;
      playerLevel: number;
    }>>('/battles/sessions', { tier }),
  recordAction: (sessionId: string, data: {
    seq: number;
    questionId?: string;
    selectedOptionId?: number;
    abilityUsed?: 'volt_dash' | 'sun_burst';
    phaseNum?: number;
  }) => api.post<ApiSuccessResponse<BattleActionResult>>(`/battles/sessions/${sessionId}/actions`, data),
  completeSession: (sessionId: string, outcome: 'victory' | 'defeated', data: {
    bossHpFinal: number;
    playerHpFinal: number;
    comboPeak: number;
  }) =>
    api.post<ApiSuccessResponse<{
      sessionId: string;
      outcome: string;
      xpEarned: number;
      updatedPlayer: ApiUser;
    }>>(`/battles/sessions/${sessionId}/complete`, { outcome, ...data }),
  getHistory: (page = 1) =>
    api.get(`/battles/history?page=${page}&per_page=10`),
};

export const trainingApi = {
  createSession: (module: string) =>
    api.post<ApiSuccessResponse<{ sessionId: string; module: string; phases: unknown[]; questionsPerPhase: number }>>(
      '/training/sessions',
      { module },
    ),
  submitAnswer: (sessionId: string, data: {
    phaseNum: number;
    questionId: string;
    selectedId?: string;
    skipped?: boolean;
  }) =>
    api.post<ApiSuccessResponse<{
      isCorrect: boolean;
      xpEarned: number;
      skipped?: boolean;
      reveal: AnswerReveal;
    }>>(`/training/sessions/${sessionId}/answers`, data),
  completeSession: (sessionId: string) =>
    api.post<ApiSuccessResponse<{
      sessionId: string;
      grade: string;
      totalXpEarned: number;
      updatedPlayer: ApiUser;
    }>>(`/training/sessions/${sessionId}/complete`, {}),
  getHistory: (page = 1) =>
    api.get(`/training/history?page=${page}&per_page=10`),
};

export const leaderboardApi = {
  getRankings: (page = 1, perPage = 50) =>
    api.get(`/leaderboard?page=${page}&per_page=${perPage}`),
  getTop: () => api.get('/leaderboard/top'),
  getMyRank: () => api.get('/leaderboard/me'),
};
