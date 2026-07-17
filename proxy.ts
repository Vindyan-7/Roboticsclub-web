import { NextResponse, type NextRequest } from "next/server"
import { createServerClient } from "@supabase/ssr"

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  // Skip checks if env is not configured to avoid build/scaffolding blocks
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey || supabaseUrl === "https://your-supabase-project.supabase.co") {
    return supabaseResponse
  }

  const supabase = createServerClient(
    supabaseUrl,
    supabaseAnonKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Retrieve user session
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const isLoginPage = request.nextUrl.pathname.startsWith("/admin/login")
  const isPortalLoginPage = request.nextUrl.pathname.startsWith("/portal/login")

  // Authentication routing logic
  if (request.nextUrl.pathname.startsWith("/admin")) {
    if (!user && !isLoginPage) {
      const loginUrl = new URL("/admin/login", request.url)
      return NextResponse.redirect(loginUrl)
    }

    if (user && isLoginPage) {
      const dashboardUrl = new URL("/admin", request.url)
      return NextResponse.redirect(dashboardUrl)
    }
  }

  if (request.nextUrl.pathname.startsWith("/portal")) {
    if (!user && !isPortalLoginPage) {
      const loginUrl = new URL("/portal/login", request.url)
      return NextResponse.redirect(loginUrl)
    }

    if (user && isPortalLoginPage) {
      const dashboardUrl = new URL("/portal", request.url)
      return NextResponse.redirect(dashboardUrl)
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: ["/admin/:path*", "/portal/:path*"],
}
