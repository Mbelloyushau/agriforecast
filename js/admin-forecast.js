// ============================================
// AgriForecast Forecast Management
// ============================================

console.log("====================================");
console.log("Forecast JS Loaded");
console.log("====================================");


// ============================================
// Protect Page
// ============================================

document.addEventListener(
    "DOMContentLoaded",
    () => {

        if (typeof protectPage === "function") {
            protectPage();
        }

        loadCommodities();
        loadMarkets();
        loadForecastHistory();

    }
);


// ============================================
// DOM Elements
// ============================================

const commoditySelect =
    document.getElementById("commoditySelect");

const marketSelect =
    document.getElementById("marketSelect");

const forecastPeriod =
    document.getElementById("forecastPeriod");

const generateButton =
    document.getElementById("generateForecastBtn");


// ============================================
// Load Commodities
// ============================================

async function loadCommodities() {

    try {

        const result =
            await api("/commodities");

        if (!result.success) {

            console.error(
                "Unable to load commodities:",
                result.message
            );

            return;

        }

        commoditySelect.innerHTML = `
            <option value="">
                Select Commodity
            </option>
        `;


        result.data.forEach(commodity => {

            const option =
                document.createElement("option");

            option.value =
                commodity.commodity_id;

            option.textContent =
                commodity.commodity_name;

            commoditySelect.appendChild(option);

        });

    } catch (error) {

        console.error(
            "Commodity loading error:",
            error
        );

    }

}


// ============================================
// Load Markets
// ============================================

async function loadMarkets() {

    try {

        const result =
            await api("/markets");

        if (!result.success) {

            console.error(
                "Unable to load markets:",
                result.message
            );

            return;

        }

        marketSelect.innerHTML = `
            <option value="">
                Select Market
            </option>
        `;


        result.data.forEach(market => {

            const option =
                document.createElement("option");

            option.value =
                market.market_id;

            option.textContent =
                market.market_name;

            marketSelect.appendChild(option);

        });

    } catch (error) {

        console.error(
            "Market loading error:",
            error
        );

    }

}


// ============================================
// Generate Forecast
// ============================================

if (generateButton) {

    generateButton.addEventListener(
        "click",
        generateForecast
    );

}


async function generateForecast() {

    const commodityId =
        commoditySelect.value;

    const marketId =
        marketSelect.value;

    const period =
        forecastPeriod.value;


    // Validate selection

    if (!commodityId) {

        alert("Please select a commodity.");

        return;

    }


    if (!marketId) {

        alert("Please select a market.");

        return;

    }


    try {

        generateButton.disabled = true;

        generateButton.textContent =
            "Generating...";


        const result =
            await api(
                `/forecast/${commodityId}/${marketId}?period=${encodeURIComponent(period)}`
            );


        if (!result.success) {

            alert(result.message);

            return;

        }


        displayForecast(
            result.forecast
        );


        updateForecastChart(
            result.history
        );


        await loadForecastHistory();


    } catch (error) {

        console.error(
            "Forecast generation error:",
            error
        );

        alert(
            "Unable to generate forecast."
        );

    } finally {

        generateButton.disabled = false;

        generateButton.textContent =
            "Generate Forecast";

    }

}


// ============================================
// Display Forecast
// ============================================

function displayForecast(forecast) {

    document.getElementById(
        "currentPrice"
    ).textContent =
        formatPrice(forecast.current_price);


    document.getElementById(
        "averagePrice"
    ).textContent =
        formatPrice(forecast.average_price);


    document.getElementById(
        "predictedPrice"
    ).textContent =
        formatPrice(forecast.predicted_price);


    const trendElement =
        document.getElementById(
            "forecastTrend"
        );


    let symbol = "—";

    if (forecast.trend === "Rising") {

        symbol = "▲ Rising";

    } else if (forecast.trend === "Falling") {

        symbol = "▼ Falling";

    } else if (forecast.trend === "Stable") {

        symbol = "— Stable";

    }


    trendElement.textContent =
        symbol;

}


// ============================================
// Format Price
// ============================================

function formatPrice(price) {

    return "₦" +
        Number(price || 0)
            .toLocaleString(
                "en-NG",
                {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                }
            );

}


// ============================================
// Forecast Chart
// ============================================

let forecastChart = null;


function updateForecastChart(history) {

    const canvas =
        document.getElementById(
            "forecastChart"
        );


    if (!canvas) {
        return;
    }


    const labels =
        history.map(item =>
            item.price_date
        );


    const prices =
        history.map(item =>
            Number(item.price)
        );


    if (forecastChart) {

        forecastChart.destroy();

    }


    forecastChart =
        new Chart(canvas, {

            type: "line",

            data: {

                labels: labels,

                datasets: [{

                    label: "Historical Price",

                    data: prices,

                    borderColor: "#176b3b",

                    backgroundColor:
                        "rgba(23,107,59,0.1)",

                    fill: true,

                    tension: 0.4

                }]

            },

            options: {

                responsive: true,

                maintainAspectRatio: false,

                plugins: {

                    legend: {
                        display: true
                    }

                },

                scales: {

                    y: {

                        beginAtZero: false,

                        ticks: {

                            callback: function(value) {

                                return "₦" +
                                    Number(value)
                                        .toLocaleString();

                            }

                        }

                    }

                }

            }

        });

}


// ============================================
// Load Forecast History
// ============================================

async function loadForecastHistory() {

    try {

        const result =
            await api(
                "/forecast/history"
            );


        if (!result.success) {

            console.error(
                result.message
            );

            return;

        }


        displayForecastHistory(
            result.data
        );


    } catch (error) {

        console.error(
            "Forecast history error:",
            error
        );

    }

}


// ============================================
// Display Forecast History
// ============================================

function displayForecastHistory(
    forecasts
) {

    const tbody =
        document.getElementById(
            "forecastHistory"
        );


    if (!tbody) {
        return;
    }


    tbody.innerHTML = "";


    if (!forecasts ||
        forecasts.length === 0) {

        tbody.innerHTML = `

            <tr>

                <td
                    colspan="5"
                    style="text-align:center;"
                >

                    No forecast history available.

                </td>

            </tr>

        `;

        return;

    }


    forecasts.forEach(forecast => {

        let trendClass = "";

        let trendText =
            forecast.trend || "Stable";


        if (forecast.trend === "Rising") {

            trendClass = "rise";

            trendText = "▲ Rising";

        }

        else if (
            forecast.trend === "Falling"
        ) {

            trendClass = "fall";

            trendText = "▼ Falling";

        }


        const row =
            document.createElement("tr");


        row.innerHTML = `

            <td>
                ${escapeHTML(
                    forecast.commodity_name
                )}
            </td>

            <td>
                ${escapeHTML(
                    forecast.market_name
                )}
            </td>

            <td>
                ${formatPrice(
                    forecast.predicted_price
                )}
            </td>

            <td>
                ${formatDate(
                    forecast.forecast_date
                )}
            </td>

            <td class="${trendClass}">
                ${trendText}
            </td>

        `;


        tbody.appendChild(row);

    });

}


// ============================================
// Format Date
// ============================================

function formatDate(date) {

    if (!date) {
        return "N/A";
    }


    return new Date(date)
        .toLocaleDateString(
            "en-GB",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );

}


// ============================================
// Escape HTML
// ============================================

function escapeHTML(value) {

    if (value === null ||
        value === undefined) {

        return "";

    }


    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}