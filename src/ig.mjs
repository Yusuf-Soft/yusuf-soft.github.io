// Our Instagram account from the command line, through Meta's official API (Unified login).
//   node src/ig.mjs me                       followers and posts
//   node src/ig.mjs posts [n]                the last posts with their numbers
//   node src/ig.mjs comments                 comments on the last posts (it reads, it never answers)
//   node src/ig.mjs look NAME [NAME ...]     another business account: who they are and their last posts (reads only)
//   node src/ig.mjs reel FILE CAPTION.txt [cover https address]     checks the file; add --publish to really post it
// The key lives in company/private/instagram-key.txt, which git ignores. It is never printed.
import fs from 'node:fs'; import path from 'node:path';
const KEY = process.env.IG_KEY_FILE || path.resolve(import.meta.dirname, '../company/private/instagram-key.txt'), API = process.env.IG_API || 'https://graph.facebook.com', V = 'v27.0', UP = process.env.IG_UPLOAD || 'https://rupload.facebook.com';
const [cmd, ...rest] = process.argv.slice(2), args = rest.filter(a => a !== '--publish'), stop = m => { console.error(m); process.exit(1); };
if (!fs.existsSync(KEY)) stop('No key yet. Save it in ' + KEY);
const key = fs.readFileSync(KEY, 'utf8').trim(), hide = s => String(s).replaceAll(key, '(key)'); if (!key) stop('The key file is empty: ' + KEY);
const call = async (p, q = {}, post) => { const b = new URLSearchParams({ ...q, access_token: key }), r = await fetch(`${API}/${p}${post ? '' : '?' + b}`, post ? { method: 'POST', body: b } : {}), j = await r.json().catch(() => ({})); if (!r.ok || j.error) stop(hide(`Instagram said no (${r.status}): ${j.error?.message || 'no reason given'}`)); return j; };
let mine; const id = async () => mine ||= (await call(`${V}/me/assigned_instagram_accounts`, { fields: 'id,username' })).data?.find(a => a.username === 'yusufsoft.co')?.id || stop('This key does not open yusufsoft.co.');
const posts = async n => call(`${V}/${await id()}/media`, { fields: 'id,caption,media_product_type,timestamp,permalink,like_count,comments_count', limit: n }).then(r => r.data), first = p => (p.caption || '').split('\n')[0].slice(0, 60);
const run = {
  async me() { console.log(await call(`${V}/${await id()}`, { fields: 'username,followers_count,follows_count,media_count' })); },
  async posts() { for (const p of await posts(args[0] || 10)) { const r = await call(`${V}/${p.id}/insights`, { metric: 'views,reach,shares,saved' }), m = Object.fromEntries(r.data.map(x => [x.name, x.values?.[0]?.value ?? x.total_value?.value])); console.log(`${p.timestamp.slice(0, 10)}  ${first(p)}\n  views ${m.views}, reach ${m.reach}, likes ${p.like_count}, comments ${p.comments_count}, shares ${m.shares}, saves ${m.saved}  ${p.permalink}`); } },
  async comments() { for (const p of await posts(10)) if (p.comments_count) { console.log(first(p)); for (const c of (await call(`${V}/${p.id}/comments`, { fields: 'username,text,timestamp' })).data) console.log(`  ${c.timestamp.slice(0, 10)} ${c.username}: ${c.text}`); } },
  async look() {
    if (!args.length) stop('Give one account name or more.'); const me = await id();
    for (const n of args.map(a => a.replace(/^@/, ''))) { if (!/^[\w.]{1,30}$/.test(n)) { console.log(`${n}: not an account name`); continue; }
      const r = await fetch(`${API}/${V}/${me}?` + new URLSearchParams({ fields: `business_discovery.username(${n}){name,biography,website,followers_count,media_count,media.limit(3){caption,timestamp,permalink,like_count,comments_count}}`, access_token: key })), j = await r.json().catch(() => ({})), b = j.business_discovery;
      if (!b) { console.log(`${n}: ${hide(j.error?.error_user_msg || j.error?.message || 'no answer')}`); continue; }
      console.log(`${n}  ${b.name || ''}\n  ${b.followers_count} followers, ${b.media_count} posts  ${b.website || 'no website'}\n  ${(b.biography || '').replace(/\s+/g, ' ')}`); for (const p of b.media?.data || []) console.log(`  ${p.timestamp.slice(0, 10)}  ${first(p)}  (${p.like_count ?? '?'} likes, ${p.comments_count ?? '?'} comments)  ${p.permalink}`); }
  },
  async reel() {
    const [file, words, cover] = args; if (!file || !words) stop('Give a video and a text file with the caption.'); const video = fs.readFileSync(file), caption = fs.readFileSync(words, 'utf8').replace(/\r\n/g, '\n').trim(); if (caption.length > 2200) stop('The caption is longer than 2,200 letters.'); if (cover && !cover.startsWith('https://')) stop('The cover must be a public https address.');
    console.log(`${path.basename(file)}, ${(video.length / 1e6).toFixed(1)} MB\n\n${caption}\n`); if (!rest.includes('--publish')) return console.log('Nothing was posted. Add --publish to post it.');
    const me = await id(), box = await call(`${V}/${me}/media`, { media_type: 'REELS', upload_type: 'resumable', caption, ...(cover && { cover_url: cover }) }, true);
    const u = await (await fetch(`${UP}/ig-api-upload/${V}/${box.id}`, { method: 'POST', headers: { Authorization: 'OAuth ' + key, offset: '0', file_size: String(video.length) }, body: video })).json(); if (!u.success) stop(hide('The upload failed: ' + JSON.stringify(u)));
    for (let i = 0, s; ; i++) { s = (await call(`${V}/${box.id}`, { fields: 'status_code' })).status_code; if (s === 'FINISHED') break; if (s !== 'IN_PROGRESS' || i > 60) stop('Instagram did not finish the video: ' + s); await new Promise(r => setTimeout(r, +process.env.IG_WAIT || 5000)); }
    const done = await call(`${V}/${me}/media_publish`, { creation_id: box.id }, true); console.log('Posted:', (await call(`${V}/${done.id}`, { fields: 'permalink' })).permalink);
  },
};
if (!Object.hasOwn(run, cmd || '')) stop('Use one of: ' + Object.keys(run).join(', ')); await run[cmd]();
