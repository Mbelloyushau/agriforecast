// ============================================
// AgriForecast - Forecast Management
// ============================================

console.log("====================================");
console.log("Forecast JS Loaded");
console.log("====================================");


// ============================================
// Protect Page
// ============================================

document.addEventListener("DOMContentLoaded", () => {

    if (typeof protectPage === "function") {
        protectPage();
    }

    loadCommodities();
    loadMarkets();
    loadForecastHistory();

});


// ============================================
// DOM Elements
// ============================================

const commoditySelect =
    document.querySelector(".forecast-filter select:nth-child(1)");

const marketSelect =
    document.querySelector(".forecast-filter select:nth-child(2)");

const periodSelect =
    document.querySelector(".forecast-filter select:nth-child(3)");

const generateButton =
    document.querySelector(".generate-btn");


// ============================================
// Load Commodities
// ============================================

async function loadCommodities() {

    try {

        const result = await api("/commodities");

        if (!result.success) {

            console.error(
                "Failed to load commodities:",
                result.message
            );

            return;

        }

        commoditySelect.innerHTML = "";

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

        const result = await api("/markets");

        if (!result.success) {

            console.error(
                "Failed to load markets:",
                result.message
            );

            return;

        }

        marketSelect.innerHTML = "";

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

generateButton.addEventListener(
    "click",
    generateForecast
);


async function generateForecast() {

    const commodityId =
        commoditySelect.value;

    const marketId =
        marketSelect.value;

    const forecastPeriod =
        periodSelect.value;


    if (!commodityId || !marketId) {

        alert(
            "Please select a commodity and market."
        );

        return;

    }


    try {

        generateButton.disabled = true;

        generateButton.textContent =
            "Generating...";


        const result = await api(
            `/forecasts/${commodityId}/${marketId}`
        );


        if (!result.success) {

            alert(result.message);

            return;

        }


        console.log(
            "Forecast result:",
            result
        );


        // Display forecast
        displayForecast(
            result.forecast,
            result.history,
            forecastPeriod
        );


        // Refresh history
        loadForecastHistory();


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

function displayForecast(
    forecast,
    history,
    forecastPeriod
) {

    const cards =
        document.querySelectorAll(
            ".summary .card"
        );


    if (cards.length >= 4) {

        // Current Price
        cards[0]
            .querySelector("h2")
            .textContent =
            formatPrice(
                forecast.current_price
            );


        // Average Price
        const average =
            calculateAverage(history);

        cards[1]
            .querySelector("h2")
            .textContent =
            formatPrice(average);


        // Predicted Price
        cards[2]
            .querySelector("h2")
            .textContent =
            formatPrice(
                forecast.predicted_price
            );


        // Trend
        const trendElement =
            cards[3]
                .querySelector("h2");


        trendElement.textContent =
            getTrendSymbol(forecast.trend)
            + " "
            + forecast.trend;


        trendElement.className =
            getTrendClass(forecast.trend);

    }


    // Draw chart
    drawForecastChart(
        history,
        forecast.predicted_price
    );

}


// ============================================
// Calculate Average
// ============================================

function calculateAverage(history) {

    if (
        !history ||
        history.length === 0
    ) {

        return 0;

    }


    const total =
        history.reduce(
            (sum, item) =>
                sum + Number(item.price),
            0
        );


    return total / history.length;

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
                    maximumFractionDigits: 2
                }
            );

}


// ============================================
// Trend Symbol
// ============================================

function getTrendSymbol(trend) {

    if (trend === "Rising") {

        return "▲";

    }

    if (trend === "Falling") {

        return "▼";

    }

    return "●";

}


// ============================================
// Trend CSS Class
// ============================================

function getTrendClass(trend) {

    if (trend === "Rising") {

        return "rise";

    }

    if (trend === "Falling") {

        return "fall";

    }

    return "stable";

}


// ============================================
// Forecast Chart
// ============================================

let forecastChart = null;


function drawForecastChart(
    history,
    predictedPrice
) {

    const canvas =
        document.getElementById(
            "forecastChart"
        );


    if (!canvas) {

        return;

    }


    const labels =
        history.map(
            item =>
                formatDate(
                    item.price_date
                )
        );


    const historicalPrices =
        history.map(
            item =>
                Number(item.price)
        );


    // Add forecast point
    labels.push("Forecast");

    historicalPrices.push(
        Number(predictedPrice)
    );


    if (forecastChart) {

        forecastChart.destroy();

    }


    forecastChart =
        new Chart(
            canvas,
            {

                type: "line",

                data: {

                    labels: labels,

                    datasets: [

                        {

                            label:
                                "Historical / Forecast Price",

                            data:
                                historicalPrices,

                            borderColor:
                                "#176b3b",

                            backgroundColor:
                                "rgba(23,107,59,0.1)",

                            fill: true,

                            tension: 0.3,

                            pointRadius: 4

                        }

                    ]

                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    scales: {

                        y: {

                            beginAtZero: false,

                            ticks: {

                                callback:
                                    function(value) {

                                        return "₦" +
                                            Number(value)
                                                .toLocaleString();

                                    }

                            }

                        }

                    }

                }

            }
        );

}


// ============================================
// Format Date
// ============================================

function formatDate(date) {

    if (!date) {

        return "";

    }


    const d =
        new Date(date);


    return d.toLocaleDateString(
        "en-GB",
        {
            day: "2-digit",
            month: "short"
        }
    );

}


// ============================================
// Load Forecast History
// ============================================

async function loadForecastHistory() {

    try {

        const result =
            await api(
                "/forecasts/history"
            );


        if (!result.success) {

            console.error(
                "Forecast history error:",
                result.message
            );

            return;

        }


        displayForecastHistory(
            result.data
        );


    } catch (error) {

        console.error(
            "History loading error:",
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
        document.querySelector(
            ".history tbody"
        );


    if (!tbody) {

        return;

    }


    tbody.innerHTML = "";


    if (
        !forecasts ||
        forecasts.length === 0
    ) {

        tbody.innerHTML = `

            <tr>

                <td colspan="5">
                    No forecast history available.
                </td>

            </tr>

        `;

        return;

    }


    forecasts.forEach(
        forecast => {

            const row =
                document.createElement(
                    "tr"
                );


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

                <td class="${getTrendClass(
                    forecast.trend
                )}">

                    ${getTrendSymbol(
                        forecast.trend
                    )}

                    ${escapeHTML(
                        forecast.trend
                    )}

                </td>

            `;


            tbody.appendChild(row);

        }
    );

}


// ============================================
// HTML Escape
// ============================================

function escapeHTML(value) {

    const div =
        document.createElement("div");

    div.textContent =
        value ?? "";

    return div.innerHTML;

}