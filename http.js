const express = require('express');

const app = express();

const cityCoordinates = {
    London: { lat: 51.5074, lng: -0.1278 },
    Paris: { lat: 48.8566, lng: 2.3522 },
    Delhi: { lat: 28.6139, lng: 77.2090 },
};

app.get('/', (req, res) => {
  res.send('I am a list of products :p');
});

app.get('/weather/:city', async (req, res) => {
    const city = req.params.city;
    const coords = cityCoordinates[city];
    if (!coords) {
        res.status(404).send('City not found');
        return;
    }
    const { lat, lng } = coords;
    let weatherData;
    try {
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current_weather=true`);
        weatherData = await response.json();
        if (!weatherData.current_weather) throw new Error('No weather data found');
    } catch (err) {
        console.error('Error fetching weather data:', err.message);
        res.status(500).send('Error fetching weather data');
        return;
    }
    res.json(weatherData.current_weather);
    console.log(`Weather data for ${city}:`, weatherData.current_weather);
});

app.listen(3000, () => {
  console.log('Server running at http://localhost:3000/');
});
