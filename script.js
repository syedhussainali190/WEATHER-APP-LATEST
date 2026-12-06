const cities = {
  Hunza: { latitude: 36.3167, longitude: 74.65 },
  Murree: { latitude: 33.9042, longitude: 73.3903 },
  Lahore: { latitude: 31.5204, longitude: 74.3587 }
};

const cityButtons = document.querySelectorAll(".city-button");
const cityTitle = document.getElementById("cityTitle");
const footCity = document.getElementById("footCity");
const temperature = document.getElementById("temperature");
const condition = document.getElementById("condition");
const weatherIcon = document.getElementById("weatherIcon");
const updated = document.getElementById("updated");
const weatherBody = document.getElementById("weatherBody");
const statusBox = document.getElementById("status");
const statusText = document.getElementById("statusText");
const spinner = document.getElementById("spinner");
const retryButton = document.getElementById("retryButton");

let selectedCity = "Hunza";
let isLoading = false;

cityButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    selectCity(button.dataset.city);
  });
});

retryButton.addEventListener("click", getWeather);

function selectCity(cityName) {
  if (isLoading || cityName === selectedCity) {
    return;
  }

  selectedCity = cityName;
  cityTitle.textContent = cityName;
  footCity.textContent = cityName + ", Pakistan";

  cityButtons.forEach(function (button) {
    const isActive = button.dataset.city === cityName;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  getWeather();
}

async function getWeather() {
  if (isLoading) {
    return;
  }

  isLoading = true;
  showLoading();

  const city = cities[selectedCity];
  const url = "https://api.open-meteo.com/v1/forecast?latitude=" + city.latitude +
    "&longitude=" + city.longitude + "&current_weather=true&timezone=auto";

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Weather request failed");
    }

    const data = await response.json();

    if (!data.current_weather || typeof data.current_weather.temperature !== "number") {
      throw new Error("Weather data is missing");
    }

    displayWeather(data.current_weather);
  } catch (error) {
    showError();
  } finally {
    isLoading = false;
  }
}

function displayWeather(weather) {
  const info = getWeatherInfo(weather.weathercode);

  temperature.textContent = Math.round(weather.temperature);
  condition.textContent = info.text;
  weatherIcon.textContent = info.icon;
  updated.textContent = "Updated " + formatTime(weather.time);
  weatherBody.hidden = false;
  statusBox.hidden = true;
}

function getWeatherInfo(code) {
  if (code === 0) {
    return { text: "Clear Sky", icon: "☀️" };
  }

  if (code === 1) {
    return { text: "Mainly Clear", icon: "🌤️" };
  }

  if (code === 2) {
    return { text: "Partly Cloudy", icon: "⛅" };
  }

  if (code === 3) {
    return { text: "Cloudy", icon: "☁️" };
  }

  if (code === 45 || code === 48) {
    return { text: "Foggy", icon: "🌫️" };
  }

  if (code === 51 || code === 53 || code === 55) {
    return { text: "Light Drizzle", icon: "🌦️" };
  }

  if (code === 56 || code === 57) {
    return { text: "Freezing Drizzle", icon: "🌧️" };
  }

  if (code === 61 || code === 63 || code === 65) {
    return { text: "Rainy", icon: "🌧️" };
  }

  if (code === 66 || code === 67) {
    return { text: "Freezing Rain", icon: "🌧️" };
  }

  if (code === 71 || code === 73 || code === 75 || code === 77) {
    return { text: "Snowy", icon: "❄️" };
  }

  if (code === 80 || code === 81 || code === 82) {
    return { text: "Rain Showers", icon: "🌦️" };
  }

  if (code === 85 || code === 86) {
    return { text: "Snow Showers", icon: "🌨️" };
  }

  if (code === 95 || code === 96 || code === 99) {
    return { text: "Thunderstorm", icon: "⛈️" };
  }

  return { text: "Unknown Conditions", icon: "🌥️" };
}

function formatTime(timeText) {
  if (!timeText) {
    return "just now";
  }

  const clock = timeText.split("T")[1];

  if (!clock) {
    return "just now";
  }

  const parts = clock.split(":");
  let hour = Number(parts[0]);
  const minutes = parts[1];
  const suffix = hour >= 12 ? "PM" : "AM";

  hour = hour % 12;

  if (hour === 0) {
    hour = 12;
  }

  return hour + ":" + minutes + " " + suffix;
}

function showLoading() {
  weatherBody.hidden = true;
  statusBox.hidden = false;
  statusBox.classList.remove("error-state");
  spinner.hidden = false;
  retryButton.hidden = true;
  statusText.textContent = "Fetching live weather for " + selectedCity + "…";
}

function showError() {
  weatherBody.hidden = true;
  statusBox.hidden = false;
  statusBox.classList.add("error-state");
  spinner.hidden = true;
  retryButton.hidden = false;
  statusText.textContent = "We couldn't load the weather for " + selectedCity + ". Please check your connection and try again.";
}

getWeather();
