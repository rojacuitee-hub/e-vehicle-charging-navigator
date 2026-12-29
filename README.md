# ChargeFinder – Smart EV Charging Station Locator

## Run
Needs Node.js 18 or newer and an internet connection.

    cd backend
    npm install
    npm start

Open http://localhost:3000. The server also serves the frontend, so Live Server is not needed.

## API
- `GET /api/stations/nearby?lat=13.08&lng=80.27&radius=10`
- `GET /api/stations/node-123456` (use an id from the nearby response)

## Limitations
Station data is from OpenStreetMap and may be incomplete. There is no live availability.
