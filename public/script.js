const cityName = document.querySelector(".city-name");
const searchBtn = document.querySelector(".search-btn");

const notFound = document.querySelector(".not-found");
const searchCity = document.querySelector(".search-city");
const weatherInfo = document.querySelector(".weather-info");

const countryTxt = document.querySelector(".country-txt");
const tempTxt = document.querySelector(".temp-txt");
const conditionTxt = document.querySelector(".condition-txt");
const humidityValueTxt = document.querySelector(".humidity-value-txt");
const windValueTxt = document.querySelector(".wind-value-txt");
const weatherSummaryImg = document.querySelector(".weather-summary-img");
const currentDateTxt = document.querySelector(".current-date-txt");

const forecastItemsContainer = document.querySelector(".forecast-items-container");

// --- search events ---
searchBtn.addEventListener("click", () => {
  if (cityName.value.trim() != "") {
    updateWeatherInfo(cityName.value);
    cityName.value = "";
    cityName.blur();
  }
});

cityName.addEventListener("keydown", (event) => {
  if (event.key == "Enter" && cityName.value.trim() != "") {
    updateWeatherInfo(cityName.value);
    cityName.value = "";
    cityName.blur();
  }
});

// --- helper fetch function ---
async function getFetchData(endPoint, city) {
  try {
    const response = await fetch(`http://localhost:3000/${endPoint}?city=${city}`);
    if (!response.ok) {
      throw new Error("Network response was not ok");
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching data:", error);
    showDisplaySection(notFound);
  }
}

function getWeatherIcon(id) {
  if (id <= 232) return "thunderstorm.png";
  if (id <= 321) return "drizzle.png";
  if (id <= 531) return "rain.png";
  if (id <= 622) return "snow.png";
  if (id <= 781) return "atmosphere.png";
  if (id == 800) return "clear.png";
  else return "cloud.png";
}

function getCurrentData() {
  const currentData = new Date();
  const options = {
    weekday: "short",
    day: "2-digit",
    month: "short",
  };
  return currentData.toLocaleDateString("en-GB", options);
}

// --- update main weather info ---
async function updateWeatherInfo(city) {
  const weatherData = await getFetchData("weather", city);

  if (!weatherData || weatherData.cod != 200) {
    showDisplaySection(notFound);
    return;
  }

  const {
    name: country,
    main: { temp, humidity },
    weather: [{ id, main }],
    wind: { speed },
  } = weatherData;

  countryTxt.textContent = country;
  tempTxt.textContent = Math.round(temp) + "°C";
  conditionTxt.textContent = main;
  humidityValueTxt.textContent = humidity + "%";
  windValueTxt.textContent = speed + " m/s";

  currentDateTxt.textContent = getCurrentData();
  weatherSummaryImg.src = `images/${getWeatherIcon(id)}`;

  await updateForeCastsInfo(city);
  showDisplaySection(weatherInfo);
}

// --- forecast update ---
async function updateForeCastsInfo(city) {
  const forecastsData = await getFetchData("forecast", city);
  if (!forecastsData || !forecastsData.list) return;

  const timeTaken = "12:00:00";
  const todayDate = new Date().toISOString().split("T")[0];

  forecastItemsContainer.innerHTML = "";
  forecastsData.list.forEach((forecastWeather) => {
    if (
      forecastWeather.dt_txt.includes(timeTaken) &&
      !forecastWeather.dt_txt.includes(todayDate)
    ) {
      updateForeCastsItems(forecastWeather);
    }
  });
}

function updateForeCastsItems(weatherData) {
  const {
    dt_txt: date,
    weather: [{ id }],
    main: { temp },
  } = weatherData;

  const dateTaken = new Date(date);
  const dateOption = {
    day: "2-digit",
    month: "short",
  };
  const dateResult = dateTaken.toLocaleDateString("en-US", dateOption);

  const forecastItem = `
    <div class="forecast-item">
        <h5 class="forecast-item-date regular-txt">${dateResult}</h5>
        <img src="images/${getWeatherIcon(id)}" class="forecast-item-img">
        <h5 class="forecast-item-tem">${Math.round(temp)} °C</h5>
    </div>`;

  forecastItemsContainer.insertAdjacentHTML("beforeend", forecastItem);
}

function showDisplaySection(section) {
  [weatherInfo, searchCity, notFound].forEach(
    (sec) => (sec.style.display = "none")
  );
  section.style.display = "flex";
}

showDisplaySection(searchCity);
