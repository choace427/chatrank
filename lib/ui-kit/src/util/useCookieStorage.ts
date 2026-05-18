import { useCallback, useState } from "react"
import { useCookies } from "react-cookie"

/**
 * Hook to manage state with cookies, compatible with React Router server-side rendering
 * @param key Cookie name
 * @param initialValue Initial value if cookie is not set
 * @returns [value, setValue] tuple
 */
export function useCookieState<T>(key: string, initialValue: T) {
  const [cookies, setCookie] = useCookies([key])
  const [value, setValue] = useState<T>(() => {
    return cookies[key] ? cookies[key] : initialValue
  })

  const setCookieValue = useCallback(
    (newValue: T) => {
      setValue(newValue)
      setCookie(key, JSON.stringify(newValue), {
        path: "/",
        sameSite: "strict",
        secure: process.env.NODE_ENV === "production",
      })
    },
    [key, setCookie]
  )

  return [value, setCookieValue] as const
}

export const getCookieValue = <T>(cookies: { [key: string]: string }, key: string, initialValue: T): T => {
  return cookies[key] ? JSON.parse(cookies[key]) : initialValue
}

export const setCookieValue = <T>(setCookie: (name: string, value: string, options?: any) => void, key: string, value: T) => {
  setCookie(key, JSON.stringify(value), {
    path: "/",
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
  })
};


export const parseFromHeadersCookie = <T>(headers: Headers, title: string): T | null => {
  const cookieHeader = headers.get("Cookie")
  if (!cookieHeader) return null
  const clean = cookieHeader
    .split(";")
    .map((cookie) => cookie.trim())
    .filter((cookie) => cookie.startsWith(`${title}=`))
    .map((cookie) => cookie.slice(`${title}=`.length))
  
  if (clean.length > 0) {
    return JSON.parse(decodeURIComponent(clean[0])) as T
  }

  return null
}