import { mkdirSync, lstatSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(dir, { recursive: true });

const INPUT_DIR = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const snapshot: any = {};
try {
  const stat = lstatSync(INPUT_DIR);
  if (!stat.isDirectory()) throw new Error('not a directory');
  const files = readdirSync(INPUT_DIR).filter((f) => f.endsWith('.in'));
  const file = files[0];
  const id = file.slice(0, -'.in'.length);
  snapshot = JSON.parse(readFileSync(join(INPUT_DIR, file), 'utf8'));
} catch {
  // no case mounted
}

const SCORE_REPOST = 2;
const SCORE_QUOTE = 2;
const SCORE_LIKE = 1;

type PostCounts = { id: string; views: number; likes: number; reposts: number; quotes: number };
type Entry = { id: string; rankKey: number; score: number; views: number; receipt: number };

const score = (p: {reposts: number; quotes: number; likes: number}) =>
  p.reposts * SCORE_REPOST + p.quotes * SCORE_QUOTE + p.likes * SCORE_LIKE;

function rank(entries: {id: string; rankKey: number; score: number; views: number; receipt: number}[]): number[] {
  return [...entries].sort((a, b) => {
    const s = b.rankKey - a.rankKey;
    if (s !== 0) return s;
    return b.views - a.views || a.receipt - b.receipt;
  }).map(x => x.id);
}

const answer = Object.keys(snapshot).length === 0
  ? '{"ranked": []}'
  : `{"ranked": ${rank(snapshot).join(',')}}`;
writeFileSync(join(dir, 'entry.txt'), answer);
