const userTab = document.querySelector("[data-userWeather]");
const searchTab = document.querySelector("[data-searchWeather]");
const userContainer = document.querySelector(".weather");

const grantAccessContainer = document.querySelector(
  ".grand-location-container",
);
const searchForm = document.querySelector(".form-container");

const loadingScreen = document.querySelector(".loading-container");
const userInfoContainer = document.querySelector(".user-info-contains");

getFromSessionStorage();
// intitaly we need to know about current userTab

let currentTab = userTab;
const API_KEY = "63e2a71c2193191dc7d0b28d331a4967";
currentTab.classList.add("current-tab");

function switchTab(clickedTab) {
  if (clickedTab == currentTab) return;
  if (clickedTab != currentTab) {
    currentTab.classList.remove("current-tab");
    currentTab = clickedTab;
    currentTab.classList.add("current-tab");
  }
  if (currentTab === searchTab) {
        document.querySelector(".tab-container").classList.add("search-active");
    } else {
        document.querySelector(".tab-container").classList.remove("search-active");
    }
  if (!searchForm.classList.contains("active")) {
    userInfoContainer.classList.remove("active");
    grantAccessContainer.classList.remove("active");
    searchForm.classList.add("active");
  } else {
    // main pahle search wale tab me tha ab main tab to visible karna h
    searchForm.classList.remove("active");
    userInfoContainer.classList.remove("active");
    // if we are in the user tab then we have to verify does we have the
    // current longitude and altitude of the user or not if yes then show the user data or show the grant tab
    getFromSessionStorage();
  }
}

userTab.addEventListener("click", (e) => {
  // switch the tab if it is clicked
  switchTab(userTab);
});
searchTab.addEventListener("click", (e) => {
  // switch the tab if it is clicked
  switchTab(searchTab);
});
// session storage is the 1 time or temporary memory of the browser
// we check does it save the longi and lati

function getFromSessionStorage() {
  const localCoordinates = sessionStorage.getItem("user-coordinates");
  if (!localCoordinates) {
    // nhi pade h to mango usse bhai
    grantAccessContainer.classList.add("active");
  } else {
    // aagar local coordinate pade ha uspe then
    const coordinate = JSON.parse(localCoordinates);

    fetchUserWeatherInfo(coordinate);
  }
}
async function fetchUserWeatherInfo(coordinates) {
  const { lat, lon } = coordinates;
  // api call hogi lekin uske pahle loder dikhana padega
  // lekin uske phle grant access ko invisible karna h
  grantAccessContainer.classList.remove("active");
  // make laoder visble
  loadingScreen.classList.add("active");

  // api call
  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`,
    );
    if(!response.ok) throw new Error('not fetched')
    var data = await response.json();
    loadingScreen.classList.remove("active");
    userInfoContainer.classList.add("active");
    renderWeatherInfo(data);
  } catch (e) {
    loadingScreen.classList.remove("active");
    grantAccessContainer.classList.add("active");
  }

}
function renderWeatherInfo(data) {
  // we have to fetch the element

  const cityName = document.querySelector("[data-cityName]");
  const countryIcon = document.querySelector("[data-countryIcon]");

  const desc = document.querySelector("[data-weatherDesc]");
  const descIcon = document.querySelector("[data-weatherIcon]");

  const temp = document.querySelector("[data-temp]");

  const windSpeed = document.querySelector("[data-windspeed]");
  const humidity = document.querySelector("[data-humidity]");
  const cloudiness = document.querySelector("[data-cloudiness]");

  // feth the data from json object

  cityName.innerText = data?.name;
  countryIcon.src = `https://flagcdn.com/144x108/${data?.sys?.country.toLowerCase()}.png`;

  desc.innerText = data?.weather?.[0]?.description;
  descIcon.src = `http://openweathermap.org/img/w/${data?.weather?.[0]?.icon}.png`;

  temp.innerText = `${data?.main?.temp}°C`;

  windSpeed.innerText = `${data?.wind?.speed}m/s`;

  humidity.innerText = `${data?.main?.humidity}%`;

  cloudiness.innerText = `${data?.clouds?.all}%`;
}
const grantAccessbtn = document.querySelector("[data-grantAccess]");
grantAccessbtn.addEventListener("click", getLocation);
function getLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(showPosition);
  } else {
    // show an alert
    alert("No geolacation Available");
  }
}
function showPosition(position) {
  const userCoordinate = {
    lat: position.coords.latitude,
    lon: position.coords.longitude,
  };
  sessionStorage.setItem("user-coordinates", JSON.stringify(userCoordinate));
  fetchUserWeatherInfo(userCoordinate);
}
const searchInput = document.querySelector("[data-searchInput]");
searchForm.addEventListener("submit", (e) => {
  e.preventDefault();

  let cityName = searchInput.value;

  if (cityName === "") {
    return;
  } else fetchSearchWeatherInfo(cityName);
});

async function fetchSearchWeatherInfo(city) {
  loadingScreen.classList.add("active");
  userInfoContainer.classList.remove("active");
  grantAccessContainer.classList.remove("active");

  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`,
    );
    if(!response.ok) throw new Error("wrong city name");
    const data = await response.json();
    loadingScreen.classList.remove("active");
    renderWeatherInfo(data);
    loadingScreen.classList.remove("active");
    userInfoContainer.classList.add("active");
  } catch(e) {
    loadingScreen.classList.remove("active");
    alert("City not found");
    clearWeatherInfo();
  }
}
function clearWeatherInfo() {
    document.querySelector("[data-cityName]").innerText = "";
    document.querySelector("[data-countryIcon]").src = "";
    document.querySelector("[data-weatherDesc]").innerText = "";
    document.querySelector("[data-weatherIcon]").src = "";
    document.querySelector("[data-temp]").innerText = "";
    document.querySelector("[data-windspeed]").innerText = "";
    document.querySelector("[data-humidity]").innerText = "";
    document.querySelector("[data-cloudiness]").innerText = "";
}
