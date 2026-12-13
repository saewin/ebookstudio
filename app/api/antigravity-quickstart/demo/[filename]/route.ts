import { readFile } from 'fs/promises'
import path from 'path'
import { NextRequest, NextResponse } from 'next/server'

interface DemoWhitelistEntry {
  relPath: string
  contentType: string
}

const DEMO_ROOT = path.resolve(
  process.cwd(),
  'demo-apps',
  'antigravity-15min-quickstart'
)

const DEMO_FILE_WHITELIST: Record<string, DemoWhitelistEntry> = {
  'index.html': {
    relPath: 'index.html',
    contentType: 'text/html; charset=utf-8',
  },
  'styles.css': {
    relPath: 'styles.css',
    contentType: 'text/css; charset=utf-8',
  },
  'app.js': {
    relPath: 'app.js',
    contentType: 'application/javascript; charset=utf-8',
  },
  'AGENTS.md': {
    relPath: 'AGENTS.md',
    contentType: 'text/markdown; charset=utf-8',
  },
  'PROMPTS.md': {
    relPath: 'PROMPTS.md',
    contentType: 'text/markdown; charset=utf-8',
  },
  'SKILL.md': {
    relPath: path.join('.agents', 'skills', 'unit-first-profit', 'SKILL.md'),
    contentType: 'text/markdown; charset=utf-8',
  },
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params
  const requested = typeof filename === 'string' ? filename : ''

  if (!Object.hasOwn(DEMO_FILE_WHITELIST, requested)) {
    return NextResponse.json(
      { success: false, error: 'File not found' },
      { status: 404 }
    )
  }

  const entry = DEMO_FILE_WHITELIST[requested]
  const resolvedPath = path.resolve(DEMO_ROOT, entry.relPath)

  if (!resolvedPath.startsWith(`${DEMO_ROOT}${path.sep}`)) {
    return NextResponse.json(
      { success: false, error: 'File not found' },
      { status: 404 }
    )
  }

  try {
    const content = await readFile(resolvedPath, 'utf8')
    return new NextResponse(content, {
      status: 200,
      headers: {
        'Content-Type': entry.contentType,
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch {
    return NextResponse.json(
      { success: false, error: 'Demo file is not available yet' },
      { status: 404 }
    )
  }
}
