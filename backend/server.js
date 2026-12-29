const path = require('path');
const express = require('express');
const cors = require('cors');
const config = require('./config/config');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/stations', require('./routes/stationRoutes'));
app.use(express.static(path.join(__dirname, '../frontend')));

app.listen(config.port, () => console.log(`ChargeFinder running at http://localhost:${config.port}`));
