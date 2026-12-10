import { api, getMessage } from './client'
import type { ApiEnvelope, AuthResult, Session } from '@/types'

export interface LoginInput {
  email: string
  password: string
}

export interface RegisterInput {
  email: string
  password: string
  name: string
  password_1: string
  password_2: string
  phone: string
  role: string
  company: string
  address: string
}

/** Login: kembalikan pesan apa adanya; session dibuat hanya bila Code === 200. */
export async function login(input: LoginInput): Promise<AuthResult & { session?: Session }> {
  const { data } = await api.post<ApiEnvelope<{ role_id: number; token: string }>>(
    '/v1/login_user',
    { Login: { email: input.email, password: input.password } },
  )
  const message = getMessage(data)
  if (message.Code === 200) {
    return {
      code: message.Code,
      shortText: message.ShortText,
      session: {
        role_id: data.API_LuarizPos.Response.role_id,
        token: data.API_LuarizPos.Response.token,
        email: input.email,
      },
    }
  }
  return { code: message.Code, shortText: message.ShortText }
}

export async function logout(email: string): Promise<void> {
  await api.post('/v1/logout_user', { Logout: { email } })
}

export async function register(input: RegisterInput): Promise<AuthResult> {
  const { data } = await api.post<ApiEnvelope<unknown>>('/v1/register_user', {
    Register: {
      email: input.email,
      password: input.password,
      name: input.name,
      password_1: input.password_1,
      password_2: input.password_2,
      no_telp: parseInt(input.phone),
      role_id: parseInt(input.role),
      company_name: input.company,
      address: input.address,
    },
  })
  const message = getMessage(data)
  return { code: message.Code, shortText: message.ShortText }
}
