import express from "express";
import { get } from "axios";

// Предположим, что getKeyValue и TOKEN_DICTIONARY объявлены где-то у вас, или замените их на прямое использование process.env.TOKEN
const TOKEN_DICTIONARY = {
  token: process.env.TOKEN,
  lang: process.env.LANG || "ru",
};

const app = express();
const PORT = 3000;

// Ваша функция getWeather
const getWeather = async (city) => {
  const token = TOKEN_DICTIONARY.token;
  if (!token) {
    throw new Error("Не задан ключ API, задайте его в файле .env");
  }
  const { data } = await get(
    "https://api.openweathermap.org/data/2.5/weather",
    {
      params: {
        q: city,
        appid: token,
        lang: TOKEN_DICTIONARY.lang,
        units: "metric",
      },
    }
  );
  return data;
};

// Создаём маршрут
app.get("/weather", async (req, res) => {
  const city = req.query.city;
  if (!city) {
    return res
      .status(400)
      .json({ error: "Пожалуйста, укажите параметр ?city=название_города" });
  }

  try {
    const weatherData = await getWeather(city);
    // Можно выбрать только нужные поля, или вернуть весь объект
    res.json({
      city: weatherData.name,
      temperature: weatherData.main.temp,
      description: weatherData.weather[0].description,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error:
        "Не удалось получить погоду. Проверьте название города или попробуйте позже.",
    });
  }
});

// Запуск сервера
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
