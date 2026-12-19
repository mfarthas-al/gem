// Opens a public ngrok tunnel to the local preview server (port 4173).
// Needs your ngrok authtoken: set NGROK_AUTHTOKEN, or run `npx ngrok config add-authtoken` style setup.
import ngrok from '@ngrok/ngrok'

const port = Number(process.env.PORT ?? 4173)
if (!process.env.NGROK_AUTHTOKEN) {
  console.error('Set NGROK_AUTHTOKEN first (dashboard.ngrok.com → Your Authtoken).')
  process.exit(1)
}

const listener = await ngrok.forward({ addr: port, authtoken_from_env: true })
console.log(`\n  Public URL:  ${listener.url()}\n  Forwarding → http://localhost:${port}\n  Press Ctrl+C to stop.\n`)
process.stdin.resume()
