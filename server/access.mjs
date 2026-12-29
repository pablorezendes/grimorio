import { DatabaseSync } from 'node:sqlite'
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { join } from 'node:path'
import { mkdirSync } from 'node:fs'

// Apenas chaves aleatórias de 256 bits. O verificador não permite entrar no painel.
export const token = () => randomBytes(32).toString('base64url')
export const digest = value => createHash('sha256').update(value).digest('hex')
export function openAccess(dir) {
  mkdirSync(dir, { recursive: true, mode: 0o700 })
  const db = new DatabaseSync(join(dir, 'access.sqlite'))
  db.exec(`
    PRAGMA busy_timeout=3000;
    CREATE TABLE IF NOT EXISTS admin (id INTEGER PRIMARY KEY CHECK(id=1), verifier TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS pending (ref TEXT PRIMARY KEY, verifier TEXT NOT NULL, expires INTEGER NOT NULL);
  `)
  const get = db.prepare('SELECT verifier FROM admin WHERE id=1')
  const current = () => get.get()?.verifier
  const sessions = new Map()
  function validSession(id) {
    const session = sessions.get(id)
    return !!session && session.until > Date.now() && session.verifier === current()
  }
  return {
    // Antes da primeira ativação, só o operador da VPS pode aprovar uma solicitação.
    request(verifier) {
      if (current() || !/^[0-9a-f]{64}$/.test(verifier)) return null
      db.prepare('DELETE FROM pending WHERE expires <= ?').run(Date.now())
      if (db.prepare('SELECT count(*) AS n FROM pending').get().n >= 200) return null
      const ref = randomBytes(6).toString('hex')
      db.prepare('INSERT INTO pending VALUES(?,?,?)').run(ref,verifier,Date.now()+900000)
      return ref
    },
    approve(ref) {
      const result = db.prepare(`INSERT OR IGNORE INTO admin
        SELECT 1, verifier FROM pending WHERE ref=? AND expires>?`).run(ref,Date.now())
      if (result.changes) db.exec('DELETE FROM pending')
      return !!result.changes
    },
    rotate() {
      const key = token()
      db.prepare('INSERT OR REPLACE INTO admin VALUES(1,?)').run(digest(key))
      db.exec('DELETE FROM pending')
      return key
    },
    login(key) {
      const verifier = current()
      if (!verifier || !timingSafeEqual(Buffer.from(verifier), Buffer.from(digest(key)))) return null
      const id = token()
      for (const [key, session] of sessions) if (session.until <= Date.now()) sessions.delete(key)
      if (sessions.size >= 32) sessions.delete(sessions.keys().next().value)
      sessions.set(id, { verifier, until: Date.now() + 12*3600000 })
      return id
    },
    validSession,
    logout(id) { sessions.delete(id) },
    close() { db.close() }
  }
}
