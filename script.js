const heat = document.getElementById("heat");
const rain = document.getElementById("rain");
const wind = document.getElementById("wind");
const code = document.getElementById("code");
const nomCommune = document.getElementById("nomCommune");

// récup le fichier json
async function getConfig(){
    const response = await fetch('conf.json');
    return await response.json();
}


async function getMeteo(latitude, longitude){

    const URL = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&hourly=temperature_2m,precipitation,wind_speed_10m,weather_code&timezone=auto`;
    const response = await fetch(URL);
    const data = await response.json();
    return data;
}

async function showMeteo(){

    const conf = await getConfig();
    console.log("Récupération du fichier conf : " + conf.nom);

    const meteo = await getMeteo(conf.latitude, conf.longitude);
    console.log("Récupération météo  : " + meteo);

    // Récupérer la météo relative à l'heure actuelle :
    let now = new Date();

    // Toutes les heures récupérées du fichier météos
    const times = meteo.hourly.time.map(t => new Date(t));
    console.log(now);
    // chercher l'index pour la météo relative à cette heure:
    const index = times.findLastIndex(t => t <= now);
    console.log(index)
    // Vérifier si on a trouvé une correspondance
    if (index === -1) {
        heat.textContent = "N/A";
        rain.textContent = "N/A";
        wind.textContent = "N/A";
        code.textContent = "Heure non trouvée";
        return;
    }

    const temperature = meteo.hourly.temperature_2m[index];
    const water = meteo.hourly.precipitation[index];
    const wind_speed =  meteo.hourly.wind_speed_10m[index];
    const weather_code = meteo.hourly.weather_code[index];

    nomCommune.textContent = `${conf.nom}`
    heat.textContent = `${temperature} C°`;
    rain.textContent = `${water} mm`;
    wind.textContent = `${wind_speed} km/h`;
    code.textContent = interpretorCodeWeather(weather_code);
}

function interpretorCodeWeather(code) {
  const weatherGroups = [
    [[0], "Ciel clair"],
    [[1], "Principalement clair"],
    [[2], "Partiellement nuageux"],
    [[3], "Nuageux"],
    [[45, 48], "Brouillard"],
    [[51, 53, 55], "Bruine"],
    [[56, 57], "Bruine verglaçante"],
    [[61, 63, 65], "Pluie"],
    [[66, 67], "Pluie verglaçante"],
    [[71, 73, 75], "Neige"],
    [[77], "Grains de neige"],
    [[80, 81, 82], "Averses"],
    [[85, 86], "Averses de neige"],
    [[95], "Orage"],
    [[96, 99], "Orage avec grêle"]
  ];

  const entry = weatherGroups.find(([codes]) => codes.includes(code));
  return entry ? entry[1] : "Code météo inconnu";
};


showMeteo();
setInterval(showMeteo, 100000)