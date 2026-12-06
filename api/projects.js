import { neon } from '@neondatabase/serverless';
import { initialProjectsData } from '../src/data/initialData.js';

const getDbUrl = () =>
  process.env.DATABASE_URL ||
  process.env.POSTGRES_URL ||
  process.env.NEON_DATABASE_URL ||
  '';

const rowToProject = (row) => ({
  id: row.id,
  serialNumber: Number(row.serial_number) || 1,
  customerId: row.customer_id || '',
  customerName: row.customer_name || '',
  customerNumber: row.customer_number || '',
  collegeName: row.college_name || '',
  summary: row.summary || '',
  date: row.date || '',
  quantity: Number(row.quantity) || 1,
  discountPercent: row.discount_percent ?? 'NA',
  type: row.type || 'Income',
  modeOfPayment: row.mode_of_payment || 'UPI',
  actualPrice: Number(row.actual_price) || 0,
  discountedPrice:
    row.discounted_price === null || row.discounted_price === undefined || row.discounted_price === 'NA'
      ? 'NA'
      : isNaN(Number(row.discounted_price))
      ? row.discounted_price
      : Number(row.discounted_price),
  referralDiscount:
    row.referral_discount === null || row.referral_discount === undefined || row.referral_discount === 'NA'
      ? 'NA'
      : isNaN(Number(row.referral_discount))
      ? row.referral_discount
      : Number(row.referral_discount),
  advance: row.advance ?? '-',
  remaining: row.remaining ?? '-',
  total: Number(row.total) || 0,
  projectStatus: row.project_status || 'Delivered',
  paymentStatus: row.payment_status || 'Paid',
  notes: row.notes ?? '-',
  year: Number(row.year) || 2026
});

async function ensureSchemaAndSeed(sql) {
  await sql`
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      serial_number INTEGER NOT NULL DEFAULT 1,
      customer_id TEXT DEFAULT '',
      customer_name TEXT NOT NULL,
      customer_number TEXT DEFAULT '',
      college_name TEXT DEFAULT '',
      summary TEXT NOT NULL,
      date TEXT DEFAULT '',
      quantity INTEGER DEFAULT 1,
      discount_percent TEXT DEFAULT 'NA',
      type TEXT DEFAULT 'Income',
      mode_of_payment TEXT DEFAULT 'UPI',
      actual_price NUMERIC DEFAULT 0,
      discounted_price TEXT DEFAULT 'NA',
      referral_discount TEXT DEFAULT 'NA',
      advance TEXT DEFAULT '-',
      remaining TEXT DEFAULT '-',
      total NUMERIC DEFAULT 0,
      project_status TEXT DEFAULT 'Delivered',
      payment_status TEXT DEFAULT 'Paid',
      notes TEXT DEFAULT '-',
      year INTEGER DEFAULT 2026,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  const countRows = await sql`SELECT COUNT(*)::int AS count FROM projects`;
  const count = countRows[0]?.count || 0;

  if (count === 0) {
    for (const p of initialProjectsData) {
      await sql`
        INSERT INTO projects (
          id, serial_number, customer_id, customer_name, customer_number,
          college_name, summary, date, quantity, discount_percent,
          type, mode_of_payment, actual_price, discounted_price, referral_discount,
          advance, remaining, total, project_status, payment_status, notes, year
        ) VALUES (
          ${String(p.id)},
          ${Number(p.serialNumber) || 1},
          ${String(p.customerId ?? '')},
          ${String(p.customerName ?? '')},
          ${String(p.customerNumber ?? '')},
          ${String(p.collegeName ?? '')},
          ${String(p.summary ?? '')},
          ${String(p.date ?? '')},
          ${Number(p.quantity) || 1},
          ${String(p.discountPercent ?? 'NA')},
          ${String(p.type ?? 'Income')},
          ${String(p.modeOfPayment ?? 'UPI')},
          ${Number(p.actualPrice) || 0},
          ${String(p.discountedPrice ?? 'NA')},
          ${String(p.referralDiscount ?? 'NA')},
          ${String(p.advance ?? '-')},
          ${String(p.remaining ?? '-')},
          ${Number(p.total) || 0},
          ${String(p.projectStatus ?? 'Delivered')},
          ${String(p.paymentStatus ?? 'Paid')},
          ${String(p.notes ?? '-')},
          ${Number(p.year) || 2026}
        )
        ON CONFLICT (id) DO NOTHING
      `;
    }
  }
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');

  const dbUrl = getDbUrl();
  if (!dbUrl) {
    return res.status(503).json({
      error: 'Database not configured. Add DATABASE_URL in Vercel Environment Variables.',
      code: 'NO_DB'
    });
  }

  const sql = neon(dbUrl);

  try {
    await ensureSchemaAndSeed(sql);

    if (req.method === 'GET') {
      const rows = await sql`
        SELECT * FROM projects
        ORDER BY year ASC, serial_number ASC, created_at ASC
      `;
      return res.status(200).json({ projects: rows.map(rowToProject) });
    }

    if (req.method === 'POST' || req.method === 'PUT') {
      const p = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      if (!p || !p.id || !p.customerName || !p.summary) {
        return res.status(400).json({ error: 'Missing required project fields (id, customerName, summary).' });
      }

      const rows = await sql`
        INSERT INTO projects (
          id, serial_number, customer_id, customer_name, customer_number,
          college_name, summary, date, quantity, discount_percent,
          type, mode_of_payment, actual_price, discounted_price, referral_discount,
          advance, remaining, total, project_status, payment_status, notes, year
        ) VALUES (
          ${String(p.id)},
          ${Number(p.serialNumber) || 1},
          ${String(p.customerId ?? '')},
          ${String(p.customerName ?? '')},
          ${String(p.customerNumber ?? '')},
          ${String(p.collegeName ?? '')},
          ${String(p.summary ?? '')},
          ${String(p.date ?? '')},
          ${Number(p.quantity) || 1},
          ${String(p.discountPercent ?? 'NA')},
          ${String(p.type ?? 'Income')},
          ${String(p.modeOfPayment ?? 'UPI')},
          ${Number(p.actualPrice) || 0},
          ${String(p.discountedPrice ?? 'NA')},
          ${String(p.referralDiscount ?? 'NA')},
          ${String(p.advance ?? '-')},
          ${String(p.remaining ?? '-')},
          ${Number(p.total) || 0},
          ${String(p.projectStatus ?? 'Delivered')},
          ${String(p.paymentStatus ?? 'Paid')},
          ${String(p.notes ?? '-')},
          ${Number(p.year) || 2026}
        )
        ON CONFLICT (id) DO UPDATE SET
          serial_number = EXCLUDED.serial_number,
          customer_id = EXCLUDED.customer_id,
          customer_name = EXCLUDED.customer_name,
          customer_number = EXCLUDED.customer_number,
          college_name = EXCLUDED.college_name,
          summary = EXCLUDED.summary,
          date = EXCLUDED.date,
          quantity = EXCLUDED.quantity,
          discount_percent = EXCLUDED.discount_percent,
          type = EXCLUDED.type,
          mode_of_payment = EXCLUDED.mode_of_payment,
          actual_price = EXCLUDED.actual_price,
          discounted_price = EXCLUDED.discounted_price,
          referral_discount = EXCLUDED.referral_discount,
          advance = EXCLUDED.advance,
          remaining = EXCLUDED.remaining,
          total = EXCLUDED.total,
          project_status = EXCLUDED.project_status,
          payment_status = EXCLUDED.payment_status,
          notes = EXCLUDED.notes,
          year = EXCLUDED.year
        RETURNING *
      `;

      return res.status(200).json({ project: rowToProject(rows[0]) });
    }

    if (req.method === 'DELETE') {
      const id = req.query?.id || (typeof req.body === 'string' ? JSON.parse(req.body)?.id : req.body?.id);
      if (!id) {
        return res.status(400).json({ error: 'Missing project id to delete.' });
      }
      await sql`DELETE FROM projects WHERE id = ${String(id)}`;
      return res.status(200).json({ deleted: true, id: String(id) });
    }

    res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
    return res.status(405).json({ error: `Method ${req.method} not allowed` });
  } catch (err) {
    console.error('API /api/projects error:', err);
    return res.status(500).json({ error: err.message || 'Internal server error' });
  }
}
