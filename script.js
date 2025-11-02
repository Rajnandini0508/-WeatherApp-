const cityName = document.querySelector(".city-name");
const searchBtn = document.querySelector(".search-btn");

const notFound = document.querySelector(".not-found")
const searchCity = document.querySelector(".search-city")
const weatherInfo = document.querySelector(".weather-info");

const countryTxt = document.querySelector(".country-txt");
const tempTxt = document.querySelector(".temp-txt");
const conditionTxt = document.querySelector(".condition-txt");
const humidityValueTxt = document.querySelector(".humidity-value-txt");
const windValueTxt = document.querySelector(".wind-value-txt");
const weatherSummaryImg = document.querySelector(".weather-summary-img");
const currentDateTxt = document.querySelector(".current-date-txt");

const forecastItemsContainer = document.querySelector(".forecast-items-container");

const apiKey = 'a3866a358068989fd875f7a3d8ef1bf6'

searchBtn.addEventListener("click", () => {
    if(cityName.value.trim() != '') {
        updateWeatherInfo(cityName.value)
        cityName.value = ''
        cityName.blur()
    }
});
cityName.addEventListener('keydown', (event) => {
    if(event.key == 'Enter' && cityName.value.trim() != '') {
        updateWeatherInfo(cityName.value)
        cityName.value = ''
        cityName.blur()
    }
});

async function getFetchData(endPoint, city) {
    const apiUrl =`https://api.openweathermap.org/data/2.5/${endPoint}?q=${city}&appid=${apiKey}&units=metric`
    const respone = await fetch(apiUrl)
    return respone.json()
}

function getWeatherIcon(id) {
    if(id <= 232) return 'thunderstorm.png'
    if(id <= 321) return 'drizzle.png'
    if(id <= 531) return 'rain.png'
    if(id <= 622) return 'snow.png'
    if(id <= 781) return 'atmophere.png'
    if(id == 800) return 'clear.png'
    else return 'cloud.png'
}

function getCurrentData() {
    const currentData = new Date()
    const options = {
        weekday: 'short',
        day: '2-digit',
        month: 'short'
    }
    return currentData.toLocaleDateString('en-GB', options)
}

async function updateWeatherInfo(city) {
    const weatherData = await getFetchData('weather', city)
    if (weatherData.cod != 200) {
        showDisplaySection(notFound)
        return
    }

    const {
        name: country,
        main: {temp, humidity},
        weather: [{id, main}],
        wind: {speed}
    } = weatherData

    countryTxt.textContent = country
    tempTxt.textContent = Math.round(temp) + '°C'
    conditionTxt.textContent = main
    humidityValueTxt.textContent = humidity + '%'
    windValueTxt.textContent = speed + 'M/s'

    currentDateTxt.textContent = getCurrentData()
    weatherSummaryImg.src = `images/${getWeatherIcon(id)}`

    await updateForeCastsInfo(city)
    showDisplaySection(weatherInfo)
}

async function updateForeCastsInfo(city) {
    const forecastsData = await getFetchData('forecast', city)

    const timeTaken = '12:00:00'
    const todayDate = new Date().toISOString().split('T')[0]

    forecastItemsContainer.innerHTML = ''
    forecastsData.list.forEach(forecastWeather => {
        if(forecastWeather.dt_txt.includes(timeTaken) &&
            !forecastWeather.dt_txt.includes(todayDate)) {
            updateForeCastsItems(forecastWeather)
        }
    });   
}

function updateForeCastsItems(weatherData) {
    const {
        dt_txt: date,
        weather: [{id}],
        main: {temp}
    } = weatherData;

    const dateTaken = new Date(date)
    const dateOption = {
        day: '2-digit',
        month: 'short'
    }
    const dateResult = dateTaken.toLocaleDateString('en-US', dateOption);

    const forecastItem = `
        <div class="forecast-item">
            <h5 class="forecast-item-date regular-txt">${dateResult}</h5>
            <img src="images/${getWeatherIcon(id)}" class="forecast-item-img">
            <h5 class="forecast-item-tem">${Math.round(temp)} °C</h5>
        </div>`

        forecastItemsContainer.insertAdjacentHTML('beforeend', forecastItem)
}

function showDisplaySection(section) {
    [weatherInfo, searchCity, notFound]
        .forEach(sec => sec.style.display = 'none');

    section.style.display = 'flex'
}

showDisplaySection(searchCity);