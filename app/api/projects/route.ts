import { NextResponse } from 'next/server'
import { readDB } from '@/lib/storage'

export async function GET() {
  const db = readDB()
  return NextResponse.json({ projects: db.projects, members: db.members })
}
