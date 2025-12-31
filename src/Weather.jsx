import { useState } from "react";

const Weather = () => {
  const [city, setCity] = useState("");
  const [data, setData] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const apiKey = "1d8b690478740a4a8def70d9662a52e6";

  const fetchSuggestions = async (query) => {
    // 👇 New condition added
    if (!query || query.length < 1) {
      setSuggestions([]);
      return;
    }

    const url = `https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=50&appid=${apiKey}`;
    const response = await fetch(url);
    const result = await response.json();
    
    // Keep only Indian cities (country = 'IN') and dedupe by name+state
    const indiaOnly = (result || []).filter((c) => c.country === "IN");

    // Deduplicate similar city entries (same name + state)
    const seen = new Set();
    const filtered = [];
    indiaOnly.forEach((c) => {
      const key = `${c.name}-${c.state || ""}`;
      if (!seen.has(key)) {
        seen.add(key);
        filtered.push(c);
      }
    });

    // Group by first letter
    const grouped = {};
    filtered.forEach((city) => {
      const firstLetter = (city.name || "").charAt(0).toUpperCase();
      if (!grouped[firstLetter]) grouped[firstLetter] = [];
      grouped[firstLetter].push(city);
    });

    // Convert to array and sort by letter
    const sortedGroups = Object.keys(grouped)
      .sort()
      .map((letter) => ({
        letter,
        cities: grouped[letter].sort((a, b) => a.name.localeCompare(b.name)),
      }));

    setSuggestions(sortedGroups);
  };

  const onChangeHandler = (e) => {
    const value = e.target.value;
    setCity(value);
    fetchSuggestions(value);
  };

  const onSelectCity = (name) => {
    setCity(name);
    setSuggestions([]);
  };

  const getWeather = async () => {
    if (!city) return;
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
    const response = await fetch(url);
    const result = await response.json();
    setData(result);
    setSuggestions([]);
  };

  return (
    <div className="text-center w-full flex flex-col items-center px-4">
      <h1 className="text-4xl font-bold text-white mt-10">
        Weather App 🌦️
      </h1>

      {/* Search Box */}
      <div className="w-full max-w-md relative mt-6">
        <input
          type="text"
          value={city}
          onChange={onChangeHandler}
          placeholder="Search Indian city..."
          className="w-full px-4 py-3 bg-white/20 border border-white/40 rounded-lg text-white placeholder-gray-300
                     focus:outline-none focus:ring-2 focus:ring-blue-300"
        />

        {/* Suggestions Dropdown */}
        {suggestions.length > 0 && (
          <ul className="absolute left-0 mt-1 w-full bg-white rounded-lg shadow-lg max-h-64 overflow-y-auto z-10">
            {suggestions.map((group, groupIdx) => (
              <div key={groupIdx}>
                {/* Letter Header */}
                <li className="px-4 py-2 bg-blue-100 sticky top-0 font-bold text-blue-700 text-sm">
                  {group.letter}
                </li>
                {/* Cities under this letter */}
                {group.cities.map((item, idx) => (
                  <li
                    key={idx}
                    onClick={() => onSelectCity(item.name)}
                    className="px-6 py-2 hover:bg-blue-50 cursor-pointer flex justify-between text-gray-800"
                  >
                    <span>{item.name}</span>
                    <span className="text-green-600 text-sm">🇮🇳 IN</span>
                  </li>
                ))}
              </div>
            ))}
          </ul>
        )}
      </div>

      {/* Search Button */}
      <button
        onClick={getWeather}
        className="mt-4 w-full max-w-md bg-blue-600 hover:bg-blue-700 text-white px-10 py-3 rounded-lg transition-all shadow"
      >
        Search
      </button>

      {/* Weather Result Card */}
      {data?.cod === 200 && (
        <div className="bg-white/20 backdrop-blur-md shadow-xl border border-white/30 p-6 rounded-2xl mt-8 w-80 animate-fadeIn text-white">
          <h2 className="text-2xl font-bold mb-3 text-center">
            {data.name}, {data.sys.country}
          </h2>

          <div className="flex justify-center">
            <img
              src={`https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`}
              alt="icon"
              className="w-20"
            />
          </div>

          <p className="text-3xl font-semibold mt-4 text-center">
            🌡 {data.main.temp}°C
          </p>
          <p className="text-lg mt-2 text-center">
            💧 Humidity: {data.main.humidity}%
          </p>
          <p className="capitalize mt-2 text-center">
            ☁ {data.weather[0].description}
          </p>
        </div>
      )}

      {/* Not Found Error */}
      {data?.cod === "404" && (
        <p className="text-red-400 mt-6 font-semibold">
          ❌ City Not Found
        </p>
      )}
    </div>
  );
};

export default Weather;
