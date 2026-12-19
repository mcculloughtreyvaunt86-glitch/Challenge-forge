// THE CHALLENGED
// LANGUAGE AND CURRENCY SYSTEM

const translations = {
    en: {
        challenge: "CHALLENGE ME",
        active: "MY ACTIVE QUESTS",
        completed: "COMPLETED QUESTS",
        stats: "PLAYER STATS"
    },

    es: {
        challenge: "DESAFÍAME",
        active: "MIS DESAFÍOS ACTIVOS",
        completed: "DESAFÍOS COMPLETADOS",
        stats: "ESTADÍSTICAS"
    },

    fr: {
        challenge: "DÉFIEZ-MOI",
        active: "MES DÉFIS ACTIFS",
        completed: "DÉFIS TERMINÉS",
        stats: "STATISTIQUES"
    },

    de: {
        challenge: "FORDERE MICH HERAUS",
        active: "MEINE AKTIVEN QUESTS",
        completed: "ABGESCHLOSSENE QUESTS",
        stats: "SPIELERSTATISTIKEN"
    },

    ja: {
        challenge: "挑戦する",
        active: "進行中のチャレンジ",
        completed: "完了したチャレンジ",
        stats: "プレイヤー統計"
    }
};

const currencies = [
    "USD", "EUR", "GBP",
    "CAD", "JPY", "AUD"
];

function savedSetting(key, allowed, fallback) {
    try {
        const value = localStorage.getItem(key);
        return allowed.includes(value) ? value : fallback;
    } catch {
        return fallback;
    }
}

let currentLanguage = savedSetting(
    "language",
    Object.keys(translations),
    "en"
);

let currentCurrency = savedSetting(
    "currency",
    currencies,
    "USD"
);

let requestNumber = 0;

function saveSetting(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch {
        // Storage might be unavailable.
    }
}

// TRANSLATION

function updateLanguage() {

    document.documentElement.lang = currentLanguage;

    document.querySelectorAll("[data-i18n]")
        .forEach(element => {

            const key = element.dataset.i18n;

            const text = translations[currentLanguage][key];

            if (text) {
                element.textContent = text;
            }
        });

    saveSetting("language", currentLanguage);
}

// CURRENCY CONVERSION

async function updateCurrency() {

    const requestId = ++requestNumber;
    const currency = currentCurrency;

    const message =
        document.getElementById("currencyMessage");

    if (message) {
        message.textContent = "Updating currency...";
    }

    try {

        let rate = 1;
        let rateDate = "";

        if (currency !== "USD") {

            const response = await fetch(
                `https://api.frankfurter.dev/v2/rate/USD/${currency}`
            );

            if (!response.ok) {
                throw new Error("Exchange rate unavailable");
            }

            const data = await response.json();

            rate = Number(data.rate);
            rateDate = data.date;

            if (!Number.isFinite(rate) || rate <= 0) {
                throw new Error("Invalid exchange rate");
            }
        }

        if (requestId !== requestNumber) return;

        const formatter = new Intl.NumberFormat(
            currentLanguage,
            {
                style: "currency",
                currency: currency
            }
        );

        document.querySelectorAll("[data-usd]")
            .forEach(element => {

                const amount = Number(element.dataset.usd);

                if (Number.isFinite(amount) && amount >= 0) {
                    element.textContent =
                        formatter.format(amount * rate);
                }
            });

        saveSetting("currency", currency);

        if (message) {
            message.textContent =
                currency === "USD"
                    ? "Amounts displayed in USD."
                    : `Estimated rate dated ${rateDate}.`;
        }

    } catch (error) {

        console.error("Currency error:", error);

        if (requestId !== requestNumber) return;

        const formatter = new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD"
        });

        document.querySelectorAll("[data-usd]")
            .forEach(element => {

                const amount = Number(element.dataset.usd);

                if (Number.isFinite(amount) && amount >= 0) {
                    element.textContent = formatter.format(amount);
                }
            });

        if (message) {
            message.textContent =
                "Conversion unavailable. Showing USD.";
        }
    }
}

window.updateChallengeCurrency = updateCurrency;

// INITIALIZE

document.addEventListener("DOMContentLoaded", () => {

    const languageSelect =
        document.getElementById("languageSelect");

    const currencySelect =
        document.getElementById("currencySelect");

    if (languageSelect) {

        languageSelect.value = currentLanguage;

        languageSelect.addEventListener("change", () => {

            currentLanguage = languageSelect.value;

            updateLanguage();
            updateCurrency();
        });
    }

    if (currencySelect) {

        currencySelect.value = currentCurrency;

        currencySelect.addEventListener("change", () => {

            currentCurrency = currencySelect.value;

            updateCurrency();
        });
    }

    updateLanguage();
    updateCurrency();
});
