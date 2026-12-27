// Panel de demostración: el panel de verdad, sin cuenta: nada de lo que se toca llega a la web. Uso: npm run demo y abrir http://localhost:3335
// Hace de Sanity un servidor pequeño en el puerto 3334. Todo vive en memoria: al cerrarlo se olvida.
import http from 'node:http'; import fs from 'node:fs'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { parse, evaluate } from 'groq-js'; import { Mutation } from '@sanity/mutator';
const aqui = (f) => fileURLToPath(new URL(f, import.meta.url)), ver = process.env.DEMO_VER, ahora = () => new Date().toISOString(), rev = () => Math.random().toString(36).slice(2, 14);
const docs = new Map(), oyen = new Set(), archivos = new Map();
const pon = (d) => docs.set(d._id, { _createdAt: d.creada ?? ahora(), _updatedAt: ahora(), _rev: rev(), ...d });
for (const l of fs.readFileSync(aqui('../carga.ndjson'), 'utf8').split('\n').filter(Boolean)) pon(JSON.parse(l));
const YO = { id: 'demo', name: 'Ageramotors', email: 'demo@example.com', profileImage: '', role: 'administrator', roles: [{ name: 'administrator', title: 'Administrator' }], provider: 'sanity' };
// Buscar por texto es cosa de los servidores de Sanity: aquí basta con mirar si el documento contiene lo escrito.
const sinBuscador = (q) => q.replaceAll('([@, _id] match text::query($__query) || _id in string::split($__rawQuery, "/") || references($__rawQuery))', '($__rawQuery == "" || coalesce(nombre.es, nombre, _type) match ($__rawQuery + "*") || coalesce(moto, "") match ($__rawQuery + "*") || coalesce(telefono, "") match ($__rawQuery + "*"))').replaceAll('match text::query($__query)', 'match ($__rawQuery + "*")');
const consulta = async (q0, params = {}, p) => { const q = sinBuscador(q0); let d = [...docs.values()]; if (p && p !== 'raw' && p !== 'published') { const b = new Set(d.filter((x) => x._id.startsWith('drafts.')).map((x) => x._id.slice(7))); d = d.filter((x) => !b.has(x._id)).map((x) => (x._id.startsWith('drafts.') ? { ...x, _id: x._id.slice(7), _originalId: x._id } : { ...x, _originalId: x._id })); } else if (p === 'published') d = d.filter((x) => !x._id.startsWith('drafts.')); return (await evaluate(parse(q, { params }), { dataset: d, params })).get(); };
// Un envío puede traer varios cambios del mismo documento: como Sanity, se aplican todos o ninguno y se avisa una sola vez por documento. Van en cola, para que los avisos salgan en orden.
let cola = Promise.resolve();
const muta = (lista, tx = rev()) => { const v = cola.then(() => aplica(lista, tx)); cola = v.catch(() => {}); return v; };
async function aplica(lista, tx) {
  const copia = new Map(docs), tocados = new Map(), t = ahora();
  try {
    for (const m of lista.flatMap((x) => (typeof x === 'function' ? [x] : [() => [x]]))) for (const n of m()) {
      const [op, x] = Object.entries(n)[0]; let ids = [x.id ?? x._id];
      if (x.query) ids = (await consulta(x.query, x.params)).map((d) => d._id ?? d);
      for (const id of ids) {
        if ((op === 'createIfNotExists' && docs.has(id)) || (op === 'delete' && !docs.has(id))) continue; if (op === 'create' && docs.has(id)) throw Object.assign(new Error('ya existe'), { status: 409 }); if (op === 'patch' && !docs.has(id)) throw Object.assign(new Error('no existe'), { status: 404 });
        const antes = docs.get(id) ?? null, { query, params, ...y } = x, mm = [{ [op]: op === 'patch' || op === 'delete' ? { ...y, id } : { ...y, _id: id } }];
        const d = new Mutation({ mutations: mm, timestamp: t, transactionId: tx }).apply(antes);
        if (d) docs.set(id, { ...d, _createdAt: antes?._createdAt ?? t, _updatedAt: t, _rev: tx }); else docs.delete(id);
        const y0 = tocados.get(id) ?? { antes, mm: [] }; y0.mm.push(...mm); tocados.set(id, y0);
      }
    }
  } catch (e) { docs.clear(); for (const [k, d] of copia) docs.set(k, d); throw e; }
  const fuera = []; let n = 0;
  for (const [id, { antes, mm }] of tocados) {
    const d = docs.get(id) ?? null; fuera.push({ id, operation: !antes ? 'create' : d ? 'update' : 'delete' });
    const ev = { eventId: `${tx}#${id}`, documentId: id, transactionId: tx, transition: !antes ? 'appear' : d ? 'update' : 'disappear', identity: 'demo', mutations: mm, previousRev: antes?._rev, resultRev: d ? tx : undefined, result: d ?? undefined, previous: antes, effects: { apply: [0, d], revert: [0, antes] }, timestamp: t, visibility: 'query', transactionTotalEvents: tocados.size, transactionCurrentEvent: ++n };
    for (const o of oyen) { let toca = true; try { const v = await (await evaluate(o.arbol, { dataset: [d ?? antes], params: o.params })).get(); toca = Array.isArray(v) ? v.length > 0 : !!v; } catch { /* filtro que groq-js no entiende: se avisa igual */ } if (toca) o.res.write(`event: mutation\nid: ${ev.eventId}\ndata: ${JSON.stringify({ type: 'mutation', ...ev })}\n\n`); }
  }
  return { transactionId: tx, results: fuera };
}
const ACC = { // las acciones del botón Publicar
  'sanity.action.document.publish': (a) => { const { _id, _rev, ...d } = docs.get(a.draftId); return [{ createOrReplace: { ...d, _id: a.publishedId } }, { delete: { id: a.draftId } }]; },
  'sanity.action.document.discard': (a) => [{ delete: { id: a.draftId ?? a.versionId } }], 'sanity.action.document.version.discard': (a) => [{ delete: { id: a.versionId } }],
  'sanity.action.document.unpublish': (a) => { const { _rev, ...d } = docs.get(a.publishedId); return [{ createOrReplace: { ...d, _id: a.draftId } }, { delete: { id: a.publishedId } }]; },
  'sanity.action.document.delete': (a) => [a.publishedId, ...(a.includeDrafts ?? [])].map((id) => ({ delete: { id } })), 'sanity.action.document.create': (a) => [{ createIfNotExists: a.attributes }], 'sanity.action.document.version.create': (a) => [{ createIfNotExists: { ...a.document, ...(a.versionId && { _id: a.versionId }) } }],
  'sanity.action.document.edit': (a) => { const b = docs.get(a.draftId) ?? docs.get(a.publishedId); return [...(docs.has(a.draftId) || !b ? [] : [{ create: { ...b, _id: a.draftId, _rev: undefined } }]), { patch: { id: a.draftId, ...a.patch } }]; },
};
http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x'), r = u.pathname.replace(/^\/v[\w-]+/, ''), q = u.searchParams, o = req.headers.origin;
  res.setHeader('Access-Control-Allow-Origin', o ?? '*'); res.setHeader('Access-Control-Allow-Credentials', 'true'); res.setHeader('Access-Control-Allow-Headers', req.headers['access-control-request-headers'] ?? '*'); res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS'); res.setHeader('Access-Control-Allow-Private-Network', 'true');
  if (req.method === 'OPTIONS') return res.writeHead(204).end();
  const crudo = await new Promise((k) => { const t = []; req.on('data', (c) => t.push(c)); req.on('end', () => k(Buffer.concat(t))); }), cuerpo = () => (crudo.length ? JSON.parse(crudo) : {}), da = (x, s = 200) => { res.writeHead(s, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(x)); };
  const pq = (g) => Object.fromEntries([...g].filter(([k]) => k.startsWith('$')).map(([k, v]) => [k.slice(1), JSON.parse(v)])), id = decodeURIComponent(r.split('/').at(-1));
  try {
    if (r === '/users/me') return da(YO); if (r.startsWith('/users/')) return da(id.includes(',') ? id.split(',').map(() => YO) : YO); if (r.startsWith('/auth/')) return da({ providers: [], thirdPartyLogin: false, sso: null });
    if (r.startsWith('/data/query/')) { const b = req.method === 'POST' ? cuerpo() : { query: q.get('query'), params: pq(q) }; const t = Date.now(), result = await consulta(b.query, b.params, q.get('perspective')); return da({ query: b.query, result, ms: Date.now() - t, syncTags: [] }); }
    if (r.startsWith('/data/doc/')) return da({ documents: id.split(',').map((x) => docs.get(x)).filter(Boolean), omitted: id.split(',').filter((x) => !docs.has(x)).map((x) => ({ id: x, reason: 'existence' })) });
    if (r.startsWith('/data/mutate/')) { const b = cuerpo(); return da(await muta(b.mutations, b.transactionId)); }
    if (r.startsWith('/data/actions/')) { const b = cuerpo(), l = (Array.isArray(b.actions) ? b.actions : [b.actions]).flatMap((a) => { if (!ACC[a.actionType]) { console.log('acción sin hacer', a.actionType); return []; } return () => ACC[a.actionType](a); }); return da(await muta(l, b.transactionId)); }
    if (r.startsWith('/data/listen/')) { res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' }); res.write(`event: welcome\ndata: ${JSON.stringify({ type: 'welcome', listenerName: rev() })}\n\n`); let arbol; const params = pq(q); try { arbol = parse(q.get('query'), { params }); } catch { arbol = parse('*'); } const y = { res, params, arbol }, late = setInterval(() => res.write(': \n\n'), 15000); oyen.add(y); return req.on('close', () => { clearInterval(late); oyen.delete(y); }); }
    if (r.startsWith('/assets/images/')) { const { default: sharp } = await import('sharp').catch(() => ({})); const m = sharp ? await sharp(crudo).metadata() : { width: 1600, height: 1200, format: 'jpg' }, h = rev() + rev(), ext = m.format === 'jpeg' ? 'jpg' : m.format, _id = `image-${h}-${m.width}x${m.height}-${ext}`, url = `http://localhost:3334/archivo/${h}.${ext}`; archivos.set(`/archivo/${h}.${ext}`, crudo); const d = { _id, _type: 'sanity.imageAsset', assetId: h, extension: ext, mimeType: `image/${m.format}`, size: crudo.length, originalFilename: q.get('filename'), url, path: `images/demo/production/${h}.${ext}`, metadata: { dimensions: { width: m.width, height: m.height, aspectRatio: m.width / m.height } } }; pon(d); return da({ document: docs.get(_id) }); }
    if (archivos.has(u.pathname)) { res.writeHead(200, { 'Content-Type': 'image/' + u.pathname.split('.').pop() }); return res.end(archivos.get(u.pathname)); }
    if (r.startsWith('/projects/') && r.endsWith('/datasets')) return da([{ name: 'production', aclMode: 'public' }]); if (/^\/projects\/[^/]+$/.test(r)) return da({ id: 'demo', displayName: 'Ageramotors', organizationId: null, members: [{ id: 'demo', role: 'administrator', roles: YO.roles, isCurrentUser: true }], features: [], metadata: {}, isBlocked: false, isDisabled: false });
    if (/\/(acl|grants)/.test(r)) return da([{ filter: '_id in path("**")', permissions: ['read', 'create', 'update', 'history', 'editHistory', 'manage'] }]); if (r.startsWith('/features') || r.includes('/features')) return da([]);
    if (r.startsWith('/data/history/')) return r.includes('/transactions/') ? res.writeHead(200).end('') : da({ documents: [] }); if (r.startsWith('/user-applications') || r.includes('/announcements') || r.includes('/canvases') || r.includes('/user-applications')) return da([]);
    if (ver) console.log('sin responder:', req.method, req.url.slice(0, 160)); da({}, r.startsWith('/intake') ? 200 : 404);
  } catch (e) { if (ver) console.log('ERROR', req.method, req.url.slice(0, 260), e.message, crudo.toString().slice(0, 400)); da({ error: { description: e.message }, message: e.message }, e.status ?? 400); }
}).listen(3334, '127.0.0.1', () => {
  if (process.env.DEMO_SOLO) return; console.log('\n  Panel de demostración: abre http://localhost:3335\n  Son datos inventados. Ctrl+C para cerrarlo.\n');
  const h = spawn(process.execPath, [aqui('../node_modules/sanity/bin/sanity'), 'dev', '--port', '3335'], { stdio: 'inherit', cwd: aqui('..'), env: { ...process.env, SANITY_STUDIO_DEMO: '1' } }); h.on('exit', (c) => process.exit(c ?? 0)); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => h.kill());
});
