import { apiClient, tokenManager, handleApiError } from '../services/api.config';
import { setCurrentUser } from './storage';
import { User, UserType } from './types';

// ─── API response shapes ──────────────────────────────────────────────────────

interface ApiUserBase {
  id: number;
  email: string;
  first_name?: string;
  last_name?: string;
  full_name?: string;
  username?: string;
  account_type?: string;
  company_name?: string;
  phone?: string;
  country?: string;
}

// Login response
interface LoginResponse {
  success: boolean;
  requires_2fa: boolean;
  user: ApiUserBase;
  account?: {
    account_type: string;
    company_name?: string;
    token?: string;
  };
  session?: {
    session_token: string;
    expires_at: string;
  };
  user_id?: number;
}

// Signup response
interface SignupResponse {
  success: boolean;
  message: string;
  user: ApiUserBase & { account_type: string; token: string };
}

// Profile response
interface ProfileResponse extends ApiUserBase {
  account?: {
    account_type: string;
    company_name?: string;
    phone?: string;
    country?: string;
  };
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function normaliseUser(data: {
  id: number;
  email: string;
  name?: string;
  account_type: string;
  company_name?: string;
  phone?: string;
  country?: string;
}): User {
  const typeMap: Record<string, UserType> = {
    individual: 'individual',
    enterprise: 'enterprise',
    agency: 'agency',
  };
  return {
    id: String(data.id),
    email: data.email,
    name: data.name || data.email,
    userType: typeMap[data.account_type] ?? 'individual',
    organization: data.company_name || undefined,
    phone: data.phone,
    createdAt: new Date(),
  };
}

function storeSession(sessionToken: string, user: User): User {
  tokenManager.setAccessToken(sessionToken);
  setCurrentUser(user);
  return user;
}

// ─── Login ────────────────────────────────────────────────────────────────────

export type LoginResult =
  | { type: 'success'; user: User }
  | { type: '2fa_required'; userId: string };

export async function loginUser(email: string, password: string): Promise<LoginResult> {
  try {
    const { data } = await apiClient.post<LoginResponse>('/api/login/', { email, password });

    if (data.requires_2fa) {
      return { type: '2fa_required', userId: String(data.user_id) };
    }

    const sessionToken = data.session?.session_token;
    if (!sessionToken) throw new Error('No session token returned from login');

    const user = normaliseUser({
      id: data.user.id,
      email: data.user.email,
      name: data.user.full_name || data.user.first_name,
      account_type: data.account?.account_type ?? 'individual',
      company_name: data.account?.company_name,
    });

    storeSession(sessionToken, user);
    return { type: 'success', user };
  } catch (err) {
    throw new Error(handleApiError(err));
  }
}

// ─── 2FA ──────────────────────────────────────────────────────────────────────

export async function verify2FA(userId: string, code: string): Promise<User> {
  try {
    const { data } = await apiClient.post<LoginResponse>('/api/verify-2fa/', {
      user_id: userId,
      code,
    });

    const sessionToken = data.session?.session_token;
    if (!sessionToken) throw new Error('No session token returned from 2FA verification');

    const user = normaliseUser({
      id: data.user.id,
      email: data.user.email,
      name: data.user.full_name || data.user.first_name,
      account_type: data.account?.account_type ?? 'individual',
      company_name: data.account?.company_name,
    });

    return storeSession(sessionToken, user);
  } catch (err) {
    throw new Error(handleApiError(err));
  }
}

// ─── Signup helpers ───────────────────────────────────────────────────────────

async function signupThenLogin(
  endpoint: string,
  signupPayload: Record<string, unknown>,
  credentials: { email: string; password: string }
): Promise<User> {
  const { data } = await apiClient.post<SignupResponse>(endpoint, signupPayload);

  if (!data.success) {
    throw new Error('Signup failed');
  }

  // Backend doesn't return a session token on signup — auto-login to get one
  const loginResult = await loginUser(credentials.email, credentials.password);
  if (loginResult.type !== 'success') {
    throw new Error('Auto-login after signup failed');
  }
  return loginResult.user;
}

// ─── Signup ───────────────────────────────────────────────────────────────────

export async function signupIndividual(payload: {
  full_name: string;
  email: string;
  phone: string;
  country: string;
  password: string;
  confirm_password: string;
}): Promise<User> {
  try {
    return await signupThenLogin('/api/signup/individual/', payload, {
      email: payload.email,
      password: payload.password,
    });
  } catch (err) {
    throw new Error(handleApiError(err));
  }
}

export async function signupEnterprise(payload: {
  full_name: string;
  email: string;
  phone: string;
  company_name: string;
  country: string;
  password: string;
  confirm_password: string;
}): Promise<User> {
  try {
    return await signupThenLogin('/api/signup/enterprise/', payload, {
      email: payload.email,
      password: payload.password,
    });
  } catch (err) {
    throw new Error(handleApiError(err));
  }
}

export async function signupAgency(payload: {
  full_name: string;
  company_name: string;
  email: string;
  phone: string;
  country: string;
  password: string;
  confirm_password: string;
  team_size: string;
}): Promise<User> {
  try {
    return await signupThenLogin('/api/signup/agency/', payload, {
      email: payload.email,
      password: payload.password,
    });
  } catch (err) {
    throw new Error(handleApiError(err));
  }
}

// ─── Logout ───────────────────────────────────────────────────────────────────

export async function logoutUser(): Promise<void> {
  try {
    const sessionToken = tokenManager.getAccessToken();
    if (sessionToken) {
      await apiClient.post('/api/logout/', { session_token: sessionToken });
    }
  } catch {
    // Ignore errors — always clear local session
  } finally {
    tokenManager.clearTokens();
    setCurrentUser(null);
  }
}

// ─── Session restore ──────────────────────────────────────────────────────────

export async function requestDemo(email: string, name?: string): Promise<void> {
  try {
    await apiClient.post('/api/demo-request/', { email, name: name || '' });
  } catch (err) {
    throw new Error(handleApiError(err));
  }
}

export async function getProfile(): Promise<User> {
  try {
    const { data } = await apiClient.get<ProfileResponse>('/api/profile/');

    const user = normaliseUser({
      id: data.id,
      email: data.email,
      name: data.full_name || data.first_name,
      account_type: data.account?.account_type ?? 'individual',
      company_name: data.account?.company_name,
      phone: data.account?.phone || data.phone,
      country: data.account?.country || data.country,
    });

    setCurrentUser(user);
    return user;
  } catch (err) {
    throw new Error(handleApiError(err));
  }
}
