/**
 * 방문 합계 저장소 (날짜·경로·출처별 count + 1).
 *
 * 사람 한 명 한 명을 기록하지 않는다. IP·쿠키·기기 정보는 일절 저장하지 않고
 * 오직 (day, path, source)별 합계 숫자만 올린다.
 */

import pg from 'pg';

export interface VisitCountRow {
  day: string;    // YYYY-MM-DD (KST)
  path: string;   // '/', '/products', '/products/:id'
  source: string; // utm_source 또는 referrer 분류 또는 'direct'
  count: number;
}

export interface VisitStore {
  increment(day: string, path: string, source: string): Promise<void>;
  listByRange(startDay: string, endDay: string): Promise<VisitCountRow[]>;
}

export class MemoryVisitStore implements VisitStore {
  private map = new Map<string, VisitCountRow>();

  async increment(day: string, path: string, source: string): Promise<void> {
    const key = `${day}\0${path}\0${source}`;
    const existing = this.map.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      this.map.set(key, { day, path, source, count: 1 });
    }
  }

  async listByRange(startDay: string, endDay: string): Promise<VisitCountRow[]> {
    const rows: VisitCountRow[] = [];
    for (const row of this.map.values()) {
      if (row.day >= startDay && row.day <= endDay) {
        rows.push({ ...row });
      }
    }
    return rows.sort((a, b) =>
      a.day.localeCompare(b.day) || a.path.localeCompare(b.path) || a.source.localeCompare(b.source));
  }
}

export class PostgresVisitStore implements VisitStore {
  private pool: pg.Pool;
  constructor(pool: pg.Pool) { this.pool = pool; }

  async increment(day: string, path: string, source: string): Promise<void> {
    await this.pool.query(
      `INSERT INTO visit_counts (day, path, source, count)
       VALUES ($1::date, $2, $3, 1)
       ON CONFLICT (day, path, source)
       DO UPDATE SET count = visit_counts.count + 1`,
      [day, path, source],
    );
  }

  async listByRange(startDay: string, endDay: string): Promise<VisitCountRow[]> {
    const { rows } = await this.pool.query<{
      day: string;
      path: string;
      source: string;
      count: number;
    }>(
      `SELECT to_char(day, 'YYYY-MM-DD') AS day, path, source, count
       FROM visit_counts
       WHERE day >= $1::date AND day <= $2::date
       ORDER BY day ASC, path ASC, source ASC`,
      [startDay, endDay],
    );
    return rows.map((r) => ({
      day: r.day,
      path: r.path,
      source: r.source,
      count: Number(r.count) || 0,
    }));
  }
}
