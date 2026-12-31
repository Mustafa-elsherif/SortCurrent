import { DatabaseSync } from 'node:sqlite'
import { event } from './event.mjs'

export function journal(file, limit=10000) {
  if (!Number.isSafeInteger(limit) || limit<1 || limit>100000) throw new RangeError('Invalid retention')
  const db = new DatabaseSync(file)
  db.exec('PRAGMA trusted_schema=OFF; PRAGMA busy_timeout=2000; PRAGMA secure_delete=ON;')
  db.exec('CREATE TABLE IF NOT EXISTS events (seq INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT UNIQUE NOT NULL, body TEXT NOT NULL, received INTEGER NOT NULL) STRICT')
  const previous=db.prepare('SELECT seq, body FROM events WHERE id=?')
  const add=db.prepare('INSERT INTO events(id,body,received) VALUES (?,?,?)')
  const prune=db.prepare('DELETE FROM events WHERE seq<=? OR received<?')
  const latest=db.prepare('SELECT COALESCE(MAX(seq),0) AS n FROM events')
  const query=db.prepare('SELECT seq,body FROM events WHERE seq>? ORDER BY seq LIMIT ?')
  function expire(now=Date.now()) {
    prune.run(latest.get().n-limit,now-86400000)
  }
  expire()
  return {
    expire,
    append(payload,now=Date.now()) {
      const row=event(payload,now), body=JSON.stringify(row)
      db.exec('BEGIN IMMEDIATE')
      try {
        const seen=previous.get(row.id)
        if (seen && seen.body!==body) throw new RangeError('Conflicting event ID')
        const seq=seen?.seq ?? add.run(row.id,body,now).lastInsertRowid
        expire(now)
        db.exec('COMMIT')
        return {seq,fresh:!seen}
      } catch(e) {
        db.exec('ROLLBACK')
        throw e
      }
    },
    after(cursor, size=100) {
      if (!Number.isSafeInteger(cursor)||cursor<0||!Number.isInteger(size)||size<1||size>500)
        throw new RangeError('Invalid page')
      return query.all(cursor,size).map(r=>({seq:r.seq,...JSON.parse(r.body)}))
    },
    close:()=>db.close()
  }
}
