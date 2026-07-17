import * as React from "react"
import { Header } from "@/components/layout/header"
import { Hero } from "@/components/landing/hero"
import { Gallery } from "@/components/landing/gallery"
import { Leadership } from "@/components/landing/leadership"
import { Goals } from "@/components/landing/goals"
import { Leaderboard } from "@/components/landing/leaderboard"
import { EventsList } from "@/components/landing/events-list"
import { AnnouncementsFeed } from "@/components/landing/announcements-feed"
import { Footer } from "@/components/layout/footer"
import { 
  getProjects, 
  getLeadershipProfiles, 
  getSemesterGoals, 
  getLeaderboard,
  getLeaderboardMembersBadges,
  getEvents,
  getAnnouncements
} from "@/lib/services"

export default async function Home() {
  // Fetch data in parallel on the server
  const [
    projects, 
    leadershipMembers, 
    goals, 
    leaderboardMembers, 
    memberBadges,
    events,
    announcements
  ] = await Promise.all([
    getProjects(),
    getLeadershipProfiles(),
    getSemesterGoals(),
    getLeaderboard(),
    getLeaderboardMembersBadges(),
    getEvents(),
    getAnnouncements()
  ])

  return (
    <>
      <Header />
      <main className="flex-grow flex flex-col w-full">
        <Hero />
        <AnnouncementsFeed announcements={announcements} />
        <Gallery projects={projects} />
        <EventsList events={events} />
        <Leadership members={leadershipMembers} />
        <Goals goals={goals} />
        <Leaderboard members={leaderboardMembers} memberBadges={memberBadges} />
      </main>
      <Footer />
    </>
  )
}
