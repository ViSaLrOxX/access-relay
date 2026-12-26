# Access Relay

An offline prototype for the **Open** track at GenHacks. Venue maps show paths, but they rarely tell a visitor which accessibility facts are confirmed, which are missing, or what changes when a lift breaks. Access Relay makes those distinctions visible.

Open `index.html` in a browser. No server, setup, API, or outside assets needed.

## Version 2

Choose From and To on the fictional map, or use Reverse direction. The brief names the exact scenario and endpoints. The copy status and manual fallback belong to the current route, and the map distinguishes selected open links from other open links. If both endpoints are the same, the result has zero links and does not claim an external check.

## Demo

1. Start with **Lift operating**, **Step-free**, **90 cm**. The map gives an eight-minute verified route in the fictional venue.
2. Switch to **Lift out of service**. It now says **No verified route**, points out a possible east route and names the exact unconfirmed connection: the East bridge door.
3. Switch to **East door checked**. The ten-minute east route is verified in the fictional update. Choosing **125 cm** removes it again rather than quietly changing your setting.
4. Try **Steps permitted** during the outage to see the separate central-stair route. The app never switches to stairs on its own. Use **Copy route brief** to get the conditions and route as text. If clipboard access is blocked, the text stays available to select and copy manually.

## Model

The sample venue is an undirected graph. Each link has a status, estimated time, clear width and connection type. The route search removes closed links, links below the selected width, and stairs if step-free mode is selected. A first pass excludes unknown links. When it fails, a second pass allows unknown links and minimises their count before minimising travel time. An unverified alternative is never labelled verified. The data are intentionally small and hand-authored; this prototype does not ingest a floor plan.

## Verification

Run `node --test routing.test.js` using Node 18+. Includes scenarios for outages, width limits, the checked-vs-unknown distinction and a separate exhaustive path enumerator across 2,304 route settings. The desktop and compact web UI were also exercised offline, including the route brief, and no external web requests are needed.

All measurements and venue names are fictional. This does not determine legal accessibility or safe evacuation, or check slope, surface, door force, staff availability, or restroom accessibility. Real deployments should accept time-stamped evidence and indicate stale data rather than carry it forward as verified.

## Build context

Access Relay was built during the GenHacks event window with AI assistance. The offline demo uses only fictional venue data. It has no third-party runtime packages, user accounts, tracking, or external assets. It does not assess a real venue or guarantee anyone can use a route.

Event listing: https://genhacks-open.devpost.com/
Rules: https://genhacks-open.devpost.com/rules
