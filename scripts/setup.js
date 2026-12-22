/**
 * One command from a fresh clone to a working Massimino: npm run setup
 *  1. writes .env with the required settings, if there is none (an existing .env is never changed);
 *  2. uses the database in .env, or starts one with Docker;
 *  3. creates the tables and adds the sample data.
 */
const { execSync } = require('child_process')
const crypto = require('crypto')
const fs = require('fs')

const LOCAL = 'postgresql://postgres:postgres@localhost:5432/massimino'
const run = (command) => execSync(command, { stdio: 'inherit' })
const works = (command) => {
  try {
    execSync(command, { stdio: 'ignore' })
    return true
  } catch {
    return false
  }
}
const stop = (message) => {
  console.error(`\n${message}\n`)
  process.exit(1)
}

if (!fs.existsSync('.env')) {
  fs.writeFileSync(
    '.env',
    [
      `DATABASE_URL="${process.env.DATABASE_URL || LOCAL}"`,
      'NEXTAUTH_URL="http://localhost:3000"',
      `NEXTAUTH_SECRET="${crypto.randomBytes(32).toString('base64')}"`,
      'AUTH_SESSION_STRATEGY="jwt"',
      '',
    ].join('\n')
  )
  console.log('Created .env')
}

require('dotenv').config()
const url = process.env.DATABASE_URL || ''
let host = ''
try {
  host = new URL(url).hostname
} catch {
  stop('DATABASE_URL in .env is missing or not valid.')
}
// This adds demo accounts, so it only ever runs on a database on this computer
if (!['localhost', '127.0.0.1', '[::1]'].includes(host)) {
  stop('Setup adds demo accounts, so it only runs on a local database. DATABASE_URL points somewhere else.')
}

const connects = () => works('npx prisma db execute --stdin --schema prisma/schema.prisma < scripts/setup-check.sql')
if (!connects()) {
  if (url !== LOCAL) stop('Could not connect to the database in .env. Is it running?')
  if (!works('docker info')) {
    stop('No database found. Start Docker and run this again, or put the address of your own PostgreSQL in .env as DATABASE_URL.')
  }
  console.log('Starting PostgreSQL with Docker')
  run('docker compose up -d --wait')
}

async function main() {
  run('npx prisma db push')
  const { PrismaClient } = require('@prisma/client')
  const db = new PrismaClient()
  const hasData = (await db.users.count()) > 0
  await db.$disconnect()
  if (hasData) {
    console.log('The sample data is already there.')
  } else {
    run('npm run db:seed')
    run('npm run db:seed:programmes')
  }
  console.log('\nReady. Start it with: npm run dev\nThen open http://localhost:3000 and create an account.\n')
}

main().catch((error) => stop(error.message))
