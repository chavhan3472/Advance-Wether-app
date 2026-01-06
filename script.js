const apiKey = "2b05de31b4e4c2ec29a1c6742dff0179"; // <-- Your OpenWeatherMap API key
const result = document.getElementById("result");
const forecastDiv = document.getElementById("forecast");
const loader = document.getElementById("loader");
const themeToggle = document.getElementById("theme-toggle");

// Dark Mode Toggle
themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    themeToggle.innerText = document.body.classList.contains("dark-mode") ? "☀️ Light Mode" : "🌙 Dark Mode";
});

// Loader functions
function showLoader() {
    loader.style.display = "block";
    result.innerHTML = "";
    forecastDiv.innerHTML = "";
}

function hideLoader() { loader.style.display = "none"; }

// Display current weather
function displayWeather(data) {
    result.innerHTML = `
        <h3>${data.name}</h3>
        <p>🌡️ ${data.main.temp} °C</p>
        <p>☁️ ${data.weather[0].main}</p>
        <p>💨 Wind: ${data.wind.speed} m/s</p>
    `;
}

// Display 5-day forecast
function displayForecast(data) {
    forecastDiv.innerHTML = "";
    const daily = {};
    data.list.forEach(item => {
        const date = item.dt_txt.split(" ")[0];
        if (!daily[date]) daily[date] = item;
    });
    for (const date in daily) {
        const item = daily[date];
        const card = document.createElement("div");
        card.innerHTML = `
            <p><strong>${date}</strong></p>
            <p>${item.main.temp} °C</p>
            <p>${item.weather[0].main}</p>
        `;
        card.style.border = "1px solid #ddd";
        card.style.padding = "5px";
        card.style.borderRadius = "5px";
        card.style.margin = "2px";
        forecastDiv.appendChild(card);
    }
}

// Fetch weather by city
function getWeather() {
    const city = document.getElementById("city").value;
    if (!city) { result.innerHTML = "Please enter city name"; return; }

    showLoader();
    fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`)
        .then(res => res.json())
        .then(data => {
            hideLoader();
            if (data.cod != 200) {
                result.innerHTML = `Error: ${data.message}`;
                return;
            }
            displayWeather(data);
            return fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${apiKey}`);
        })
        .then(res => res.json())
        .then(forecast => displayForecast(forecast))
        .catch(err => {
            hideLoader();
            result.innerHTML = "Error fetching data";
            console.error(err);
        });
}

// Fetch weather by current location
function getLocationWeather() {
    if (!navigator.geolocation) { result.innerHTML = "Geolocation not supported"; return; }
    showLoader();
    navigator.geolocation.getCurrentPosition(pos => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`)
            .then(res => res.json())
            .then(data => {
                hideLoader();
                displayWeather(data);
                return fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`);
            })
            .then(res => res.json())
            .then(forecast => displayForecast(forecast))
            .catch(err => {
                hideLoader();
                console.error(err);
            });
    });
}

// Voice command to get weather
function startVoice() {
    const recognition = new webkitSpeechRecognition();
    recognition.lang = "en-US";
    recognition.onresult = function(event) {
        const command = event.results[0][0].transcript;
        const city = command.replace("weather in", "").trim();
        document.getElementById("city").value = city;
        getWeather();
    };
    recognition.start();
}