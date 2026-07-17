import * as React from "react"
import { MemberDetailsClient } from "./member-details-client"

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function MemberDetailPage(props: PageProps) {
  const params = await props.params
  return <MemberDetailsClient id={params.id} />
}
