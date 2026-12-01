<div align="center">

<img src="assets/logo.svg" alt="GeoSentinel logo" width="160" />

# GeoSentinel

### Know the hazard. Find the safest way forward.

🌀 *Know the storm.* · 🌍 *Feel the shake.* · 🏫 *Find your shelter.*

[![Python](https://img.shields.io/badge/Python-3.14-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=1f2328)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-Frontend-646CFF?logo=vite&logoColor=white)](https://vite.dev/)

**GeoSentinel** is the disaster-awareness and evacuation application developed for the IT-314 project. It brings live weather, seismic and typhoon activity, evacuation centres, routing, disaster news and an AI-powered assistant into one map-first experience.

</div>

---

## The Idea

A typhoon signal just went up. Your phone is buzzing with forwarded messages, the news says "Signal No. 3", and you honestly can't tell if that means *you*. Is the storm heading your way? Is the river going to rise? Which building is open as a shelter, and can you even get there by road?

**GeoSentinel answers those on one screen.** Share your location and it shows the weather where you are, the hazards moving around you, and the closest evacuation centre with a route to walk or drive. When something is unclear, ask LigtasBot, an assistant that can look up the latest news for you.

---

## 📸 Screenshots

<div align="center">

<table>
  <tr>
    <td align="center">
      <img src="assets/screenshots/overview.png" alt="Overview with local forecast and closest shelter" width="260" />
      <br /><sub><b>Overview</b><br />Local forecast and closest shelter</sub>
    </td>
    <td align="center">
      <img src="assets/screenshots/hazard-map.png" alt="Hazard map showing earthquakes and typhoons" width="260" />
      <br /><sub><b>Hazard map</b><br />Earthquakes, typhoons and weather</sub>
    </td>
    <td align="center">
      <img src="assets/screenshots/shelter-route.png" alt="Road route to an evacuation centre" width="260" />
      <br /><sub><b>Shelter route</b><br />Road route with distance and time</sub>
    </td>
  </tr>
</table>

<table>
  <tr>
    <td align="center">
      <img src="assets/screenshots/alert-simulation.png" alt="High-alert banner during a simulated hazard" width="260" />
      <br /><sub><b>Alert simulation</b><br />One tap to the nearest shelter</sub>
    </td>
    <td align="center">
      <img src="assets/screenshots/ligtasbot.png" alt="LigtasBot answering a disaster question" width="260" />
      <br /><sub><b>LigtasBot</b><br />AI guidance</sub>
    </td>
  </tr>
</table>

<table>
  <tr>
    <td align="center">
      <img src="assets/screenshots/mobile.png" alt="GeoSentinel on a phone" width="160" />
      <br /><sub><b>Mobile</b><br />Compact phone layout</sub>
    </td>
  </tr>
</table>

</div>

## ✨ What It Can Do

| | Feature | What it does |
|---|---|---|
| 🏠 | **Overview** | The landing tab: weather where you are, a daily forecast, your closest shelter and a disaster-news feed. |
| 🗺️ | **Interactive hazard map** | Responsive Leaflet and MapLibre map with city weather markers, a radius ring around you, and a floating dock with **Earthquake**, **Typhoon** and **Shelter** windows. |
| 🌀 | **Typhoon tracking** | Tropical cyclones from GDACS with the full track, the latest position and the wind field at 60 / 90 / 120 km/h. |
| 🌍 | **Earthquake intensity** | GDACS earthquakes drawn as intensity polygons, with severity and alert level. |
| 🌤️ | **Location-aware weather** | Current conditions and a five-day forecast from Open-Meteo for the point or city you selected. |
| 🏫 | **Nearest evacuation centre** | Churches, barangay halls, campuses and sports centres from OpenStreetMap, sorted by distance and filtered by radius and spacing so the map stays readable. |
| 🧭 | **Road routes to safety** | Pick a shelter and the map draws a road-following route with distance and travel time. The backend asks OSRM (with a backup host), so the browser never calls it directly. |
| 📍 | **Your location** | Use the browser's GPS fix, or drop a pin on the map picker. A manually placed pin survives a reload. |
| 🚨 | **High-alert mode** | A banner with a one-tap "route me to the nearest shelter" button. |
| ⚠️ | **Hazard simulations** | In **Settings → Developer**, spawn a fake earthquake or typhoon within 100 m of you and rehearse the whole alert flow without waiting for a real disaster. |
| 🤖 | **LigtasBot** | Chat with an AI disaster assistant through any OpenAI-compatible API. It streams its answer token by token and can search the web (Tavily) when you add a search key in Settings. |
| 📰 | **Live news panel** | Whatever the bot searched for lands in the news feed, with a one-click "latest typhoon and earthquake news" trigger. |
| 👤 | **Account and API settings** | Register and sign in locally, set an OpenAI-compatible endpoint and model, and save them so the next login restores them. |
| 🎨 | **Look and feel** | Dark mode, three colour themes (Coastal blue, Forest teal, Dusk violet), four fonts, three basemaps, and an original or redesigned layout, all saved in your browser. |
| 📱 | **Responsive** | A compact phone layout (720 px and under) swaps the floating map window for phone-friendly controls. |
| 🐞 | **Debug panel** | Reads the backend's in-memory log and lists the loaded evacuation centres. |


## 🎬 In Action

Here is what a typical session looks like, from "where am I?" to "I'm on my way".

| Step | You do this | GeoSentinel does this |
|:---:|---|---|
| **1** 📍 | Tap **Find location**, or drop a pin on the map. | Remembers your spot and fetches a five-day forecast for it. |
| **2** 🏠 | Glance at the **Overview**. | Shows today's weather, your closest shelter and a feed of disaster news. |
| **3** 🗺️ | Open the **hazard map** and pick a typhoon or an earthquake. | Draws the storm's track and wind field, or the earthquake's intensity zones, with its alert level. |
| **4** 🏫 | Open **Shelters**. | Lists centres by distance, and thins them out so the map stays readable. |
| **5** 🧭 | Choose a shelter. | Draws a road route and shows the distance and travel time. |
| **6** 🤖 | Ask **LigtasBot** what to do. | Searches current news, then streams an answer as it is written. |

**Want to practise first?** Go to **Settings → Developer** and press **Simulate Earthquake** or **Simulate Typhoon**. A fake hazard appears next to you, the alert banner fires, and one tap routes you to the nearest shelter. It's a fire drill for your phone.

## 🧰 Technology Stack

| Layer | Tools |
|---|---|
| Frontend | React 19, TypeScript, Vite, Zustand |
| Maps | Leaflet, React Leaflet, MapLibre GL |
| Backend | Python 3.14, FastAPI, Uvicorn |
| Data | SQLite, Open-Meteo, GDACS feeds, OSRM routing, OpenStreetMap shelters |
| AI | OpenAI-compatible chat completions, Tavily web search |
| Deployment | Vercel multi-service configuration |

##  How It Works Together

```mermaid
flowchart LR
    subgraph Browser["🖥️ Frontend · React + Vite (:5173)"]
        UI["Overview · Map · Chat · Settings"]
        ST["Zustand stores"]
        CA["TTL caches (3 min)"]
        UI --> ST
        UI --> CA
    end

    subgraph API["⚡ Backend · FastAPI (:9999, mounted at /api)"]
        R["Routes"]
        DB[("SQLite<br/>Database.db")]
        R <--> DB
    end

    CA -->|"fetch /api"| R
    UI -->|"SSE chat"| R

    R --> OM["🌤️ Open-Meteo<br/>weather"]
    R --> GD["🚨 GDACS<br/>typhoons + earthquakes"]
    R --> OS["🛣️ OSRM<br/>road routes"]
    R --> LLM["🧠 Your LLM<br/>OpenAI-compatible"]
    R --> TV["🔎 Tavily<br/>web search"]
```

---

##  Under the Hood

A few decisions keep GeoSentinel quick and resilient.

** One door to the backend.**
Every call goes through `backendClient.ts`, which converts `snake_case` to `camelCase` and returns `null` instead of throwing. A stopped server means "no data", never a crashed page.

** Everything under `/api`.**
The FastAPI app is mounted at `/api`, so a single rewrite rule sends `/api/*` to Python and everything else to the built frontend.

** Caches that don't stampede.**
`createCache` keeps results for three minutes and shares one in-flight request, so five components asking for the weather cause one network call.

** Slow feeds are stored.**
GDACS can take a while to answer, so earthquakes (with intensity polygons) and typhoons (with tracks and wind fields) are saved in SQLite and served from there.

** One weather call for every city.**
All cities go to Open-Meteo in a single request and are matched back by `location_id`, not by coordinate, because the API snaps coordinates to its own grid.

** Routes are fetched server-side.**
The backend asks OSRM for the road route, with a second host as backup, so the browser never depends on a third-party service directly.

** Keys stay with the user.**
There is no API key in the source. Each person enters their own endpoint and keys in the app, and the backend only forwards them.

** Streaming chat.**
LigtasBot's answer arrives token by token over SSE. The backend adds two events of its own: `news_data` (search results for the news panel) and `reset` (discard text streamed during a tool round). The model gets at most two rounds.

** Shared state in small stores.**
Hazards, the chosen route, the alert, the location and the open map window each have a Zustand store, so the Overview can ask the map to open the Shelters window on a specific event.

## 📁 Project Structure

```text
IT-314-Project/
├── src/
│   ├── backend/
│   │   ├── api/                 # Weather, hazards, routing, chat and auth routes
│   │   │   ├── routes.py        #   every endpoint
│   │   │   ├── weather.py       #   Open-Meteo URL builders
│   │   │   ├── typhoon.py       #   GDACS cyclones -> tracks + wind fields
│   │   │   ├── earthquake.py    #   GDACS earthquakes -> intensity polygons
│   │   │   ├── routing.py       #   OSRM road routes
│   │   │   ├── shelters.py      #   GeoJSON -> Shelters table
│   │   │   └── stream_message.py#   SSE bridge + web-search tool
│   │   ├── geography/           # Philippine location data
│   │   ├── openai_api/          # AI integration
│   │   ├── request_models/      # Pydantic request schemas
│   │   ├── sql/                 # SQLite database helpers
│   │   ├── config.py            # Settings and writable paths
│   │   └── main.py              # FastAPI application entry point
│   └── WebSys/
│       ├── src/
│       │   ├── api/             # Typed backend client
│       │   ├── cache/           # TTL caches: weather, hazards, shelters
│       │   ├── components/      # Map, overview, chat, alerts, location, settings
│       │   ├── hooks/           # Road route, shelter list, map-dock actions
│       │   ├── stores/          # Zustand application state
│       │   ├── utils/           # Hazard simulation, formatting
│       │   └── responsive.css   # Phone breakpoint
│       └── package.json
├── src/externals/               # Evacuation centre GeoJSON data
├── docs/hci/                    # Project documentation
├── start.bat                    # Windows development launcher
├── install_requirements.bat     # Windows dependency installer
├── vercel.json                  # Split deployment: /api -> FastAPI, rest -> Vite
└── pyproject.toml               # Python project and dependencies
```

## 🎨 The Look

A calm, high-contrast interface that stays readable under stress, with three themes and a dark mode for each. Dynamic colour is not used, so the app looks the same on every device.

| Theme | Day accent | Night accent | Page tint |
|---|---|---|---|
| 🌊 **Coastal blue** (default) | `#194E9D` | `#A4C7FF` | `#E5EFFD` |
| 🌲 **Forest teal** | `#126358` | `#83D9C6` | `#DFF2EC` |
| 🌆 **Dusk violet** | `#614489` | `#D2B6FB` | `#F0EAFA` |

You can also switch the font (Inter, Source Sans 3, Roboto or Open Sans), the basemap (OpenFreeMap, OpenStreetMap or Carto Voyager) and the icon pop-in speed. Everything is remembered in your browser.

---

## 🚀 Quick Start on Windows

### Prerequisites

- Python 3.14
- [uv](https://docs.astral.sh/uv/)
- Node.js and npm
- *(optional, for LigtasBot)* an OpenAI-compatible endpoint and API key (LM Studio, Ollama, OpenAI…)
- *(optional, for web search)* a [Tavily](https://tavily.com) key (starts with `tvly-`)

No `.env` file is needed: API keys are entered in the app itself (see step 4).

### 1 · Install dependencies

```bat
install_requirements.bat
```

This synchronizes the Python environment and installs the frontend packages.

### 2 · Launch the project

```bat
start.bat
```

The launcher opens two terminals:

| Service | Address |
|---|---|
| Backend | <http://localhost:9999> |
| Frontend | <http://localhost:5173> |
| API documentation | <http://localhost:9999/api/docs> |

Check the backend at <http://localhost:9999/api/status>; it should answer `{"text": "Connection Successful"}`.

You can also launch each side manually.

**Backend**

```bat
cd src\backend
uv run uvicorn main:app --reload --port 9999
```

**Frontend**

```bat
cd src\WebSys
npm run dev
```

The frontend calls `/api` by default. To point it at your local backend, set `VITE_API_URL=http://localhost:9999/api` (for example in `src\WebSys\.env.development`).

On first start the backend creates `Database.db` and loads the evacuation centres from the GeoJSON in `src/externals/` if the table is empty.

### 3 · Rehearse a disaster

Open **Settings → Developer** and press **Simulate Earthquake** or **Simulate Typhoon**. A hazard appears near you, the alert banner fires, and you can route to the nearest shelter.

### 4 · Set up LigtasBot

1. Create an account in **Settings → Login**, then open **Settings → API** and enter your provider's base URL (for example `http://example.com/api`) and key.
2. Optionally paste a Tavily key into the search key field so LigtasBot can search the web for current disaster news. Without it, chat still works but the bot can't search.
3. Pick a model from the list the backend fetches from `/v1/models` and save, so the next login restores it.
4. Switch to the **Chat** tab and ask something like *"Is there a typhoon near Luzon right now?"*

## API Highlights

The backend mounts all routes below `/api`.

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/status` | Confirm backend connectivity |
| `GET` | `/api/weather` | Current weather for every configured city (cached 3 min) |
| `GET` | `/api/weather/location` | Current weather and 5-day forecast for coordinates |
| `GET` | `/api/weather/earthquake` | Earthquakes with intensity polygons |
| `GET` | `/api/weather/typhoon` | Typhoons with track, position and wind fields |
| `GET` | `/api/shelters` | Evacuation centre data |
| `GET` | `/api/route` | Road route between two coordinate pairs |
| `POST` | `/api/auth/register` | Create a local account |
| `POST` | `/api/auth/login` | Sign in to a local account |
| `GET` | `/api/auth/me` | Look up an account |
| `POST` | `/api/save` | Save an account's endpoint, model and keys |
| `POST` | `/api/models` | Discover models from an OpenAI-compatible endpoint |
| `POST` | `/api/chat/completions` | Stream AI chat responses (SSE) with optional web search |
| `POST` | `/api/log` | Append a message and return the in-memory log |

## Frontend Checks

Run the complete frontend validation pipeline:

```bat
cd src\WebSys
npm run build
```

This runs TypeScript type checking, Oxlint and a production Vite build.

## Deployment

The included [vercel.json](vercel.json) defines a split deployment:

- `/api/*` is routed to the FastAPI service.
- Every other request is routed to the Vite application.

Users enter their own API keys in the app, so the deployment needs no API-key environment variables.

On Vercel the function bundle is read-only, so the SQLite database and log are written to `/tmp`. Set `DATABASE_PATH` to choose another location.


## 🌐 Data Sources

- **[GDACS](https://www.gdacs.org)**: Global Disaster Alert and Coordination System, for tropical cyclones and earthquakes
- **[Open-Meteo](https://open-meteo.com)**: weather and forecasts, no API key needed
- **[OpenStreetMap](https://www.openstreetmap.org)** (via Overpass): evacuation centres
- **[OSRM](https://project-osrm.org)**: road routes to shelters
- **[Tavily](https://tavily.com)**: web search for the news panel
- **[Leaflet](https://leafletjs.com)** and **[MapLibre GL](https://maplibre.org)** with OpenFreeMap, OpenStreetMap or CARTO basemaps

## Ground Rules

- SQLite stores local accounts and shelter data.
- API keys entered in the settings panel are stored by the backend account flow.
- API keys are entered by each user in **Settings → API**, not in a config file, and the app never needs a key in source control.
- Use the project in a controlled environment, and keep real secrets out of source control and public deployment logs.
- Hazard data and simulations are support tools. Always follow official emergency alerts and instructions from PAGASA, PHIVOLCS and your local government.
- Simulated hazards are labelled "SIMULATED" in the alert banner so a drill is never mistaken for a real event.
- Evacuation centres come from OpenStreetMap, so check that a centre is open before you travel.



## 👥 Team

Built for **IT-314** by:

<table>
  <tr>
    <td align="center">
      <a href="https://github.com/Ace2k5">
        <img src="https://github.com/Ace2k5.png?size=100" width="100" alt="Ace2k5" /><br />
        <sub><b>Ace2k5</b></sub>
      </a>
    </td>
    <td align="center">
      <a href="https://github.com/Koe-byte">
        <img src="https://github.com/Koe-byte.png?size=100" width="100" alt="Koe-byte" /><br />
        <sub><b>Koe-byte</b></sub>
      </a>
    </td>
    <td align="center">
      <a href="https://github.com/ShinHank">
        <img src="https://github.com/ShinHank.png?size=100" width="100" alt="ShinHank" /><br />
        <sub><b>ShinHank</b></sub>
      </a>
    </td>
  </tr>
</table>


## Acknowledgements

Thanks to the open-data folks at GDACS, Open-Meteo, OpenStreetMap and OSRM, and to everyone who has ever had to pack a go-bag in a hurry.

---

<div align="center">

**Built for IT-314 · One place to understand danger and plan the next move**

*Stay informed. Stay ready. Stay **ligtas**.*

</div>
