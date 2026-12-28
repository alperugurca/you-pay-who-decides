// Website design and voting buttons
const page = `<!doctype html>
<html lang="en">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta charset="utf-8">
<title>You Pay. Who Decides?</title>
<style>
body { width:min(88%,640px); margin:12vh auto; text-align:center; font:16px Arial }
h1 { font-size:22px }
p { margin:1em 0 .6em; font-size:clamp(22px,6vw,46px); letter-spacing:-.04em }
div { display:flex; align-items:center; justify-content:space-between }
button { width:49%; padding:17px; color:white; border:0; font:bold 17px Arial; cursor:pointer }
button:first-child, #yesBar { background:#007445 }
button:last-child, #noBar { background:#bf3026 }
b { font-size:clamp(38px,11vw,78px); letter-spacing:-.04em }
#bar { margin:12px 0; background:#ddd }
#bar div { height:22px }
@media (hover:hover) { button:hover { filter:brightness(.90) } }
button:focus-visible { outline:2px solid black; outline-offset:4px }
@media (prefers-reduced-motion:no-preference) { #bar.ready div { transition:flex-grow .24s ease-out } }
</style>
<h1>YOU PAY.<br>WHO DECIDES?</h1>
<p id="question">Do you feel free using AI?</p>
<div role="group" aria-labelledby="question"><button onclick="vote('yes')">YES</button><button onclick="vote('no')">NO</button></div>
<section aria-label="Vote results" aria-live="polite" aria-atomic="true">
<div style="margin-top:6vh"><b id="yesPercent"></b><span id="voteCount"></span><b id="noPercent"></b></div>
<div id="bar" aria-hidden="true"><div id="yesBar"></div><div id="noBar"></div></div>
<div><span>Feel free</span><span>Feel restricted</span></div>
</section>
<script>
async function vote(choice) {
  const buttons = document.querySelectorAll('button')
  buttons.forEach(button => button.disabled = true)
  try {
    const response = choice
      ? await fetch('/votes?choice=' + choice, {method: 'POST'})
      : await fetch('/votes')
    if (!response.ok) throw new Error()
    const {yes, no} = await response.json()
    const total = yes + no
    const percent = total ? Math.round(100 * yes / total) : 0
    yesPercent.textContent = total ? percent + '%' : '—'
    noPercent.textContent = total ? (100 - percent) + '%' : '—'
    voteCount.textContent = total.toLocaleString('en-US') + (total === 1 ? ' vote' : ' votes')
    yesBar.style.flex = yes
    noBar.style.flex = no
    bar.classList.add('ready')
  } catch {
    voteCount.textContent = 'Reload to check votes'
  } finally {
    buttons.forEach(button => button.disabled = false)
  }
}
vote()
</script>
</html>`

// Shared vote counter
export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.pathname === '/') {
      return new Response(page, {headers: {'Content-Type': 'text/html; charset=utf-8'}})
    }
    if (url.pathname !== '/votes') return new Response(null, {status: 404})
    let sql = 'SELECT yes, no FROM votes WHERE id = 1'
    if (request.method === 'POST') {
      if (request.headers.get('Origin') !== url.origin) return new Response(null, {status: 403})
      const choice = url.searchParams.get('choice')
      if (choice !== 'yes' && choice !== 'no') return new Response(null, {status: 400})
      sql = 'UPDATE votes SET ' + choice + ' = ' + choice + ' + 1 WHERE id = 1 RETURNING yes, no'
    } else if (request.method !== 'GET') return new Response(null, {status: 405})
    if (!env.DB) return new Response('Missing DB binding', {status: 503})
    let counts
    try {
      counts = await env.DB.prepare(sql).first()
    } catch (error) {
      if (!error.message.includes('no such table: votes')) throw error
      await env.DB.batch([
        env.DB.prepare('CREATE TABLE IF NOT EXISTS votes (id INTEGER PRIMARY KEY, yes INTEGER DEFAULT 0, no INTEGER DEFAULT 0);'),
        env.DB.prepare('INSERT OR IGNORE INTO votes (id) VALUES (1);')
      ])
      counts = await env.DB.prepare(sql).first()
    }
    return Response.json(counts, {headers: {'Cache-Control': 'no-store'}})
  }
}
