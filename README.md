# Private Watch

A browser-based watch party for two people. Each participant selects a local video file; video and audio are sent peer-to-peer over an encrypted WebRTC connection. Chat messages use AES-GCM with a room key carried by the private invite. The server provides signaling and short-lived ICE configuration; it does not upload or store videos or chat.

## Run locally

1. Install Node.js 22 or later.
2. Run `npm ci`.
3. Copy `.env.example` to `.env`.
4. Run `npm start`.
5. Open `http://localhost:3000` and share invite/answer codes privately with the other participant.

## Deploy on Render

Push this folder to a private GitHub repository, then create a Render Blueprint from that repository. The included `render.yaml` deploys the watch-only server and checks `/healthz`. Add `TURN_URLS` and `TURN_SHARED_SECRET` to the Render environment using credentials from a trusted TURN provider.

STUN-only connections are best-effort and may fail behind restrictive NATs or firewalls. TURN improves reachability but relays network traffic and can observe network addresses and relay metadata; WebRTC media remains encrypted. Use a trusted relay with short-lived credentials. Keep invite and answer codes private.

The free hosting tier may sleep when idle and uses ephemeral storage. The app does not persist videos or chat. Configure and test TURN before relying on connections across different networks.

Never commit `.env` values or TURN secrets.
