// =====================================
// THE CHALLENGED
// LANGUAGE & CURRENCY SYSTEM
// =====================================

// AVAILABLE LANGUAGES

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
        stats: "ESTADÍSTICAS DEL JUGADOR"
    },

    fr: {
        challenge: "DÉFIEZ-MOI",
        active: "MES DÉFIS ACTIFS",
        completed: "DÉFIS TERMINÉS",
        stats: "STATISTIQUES DU JOUEUR"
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

// =====================================
// SAVED SETTINGS
// =====================================

const supportedLanguages = Object.keys(translations);

const supportedCurrencies = [
    "USD",
    "EUR",
    "GBP",
    "CAD",
    "JPY",
    "AUD"
];

function getSavedSetting(key, allowed, fallback) {

    try {
        const value = localStorage.getItem(key);

        return allowed.includes(value)
            ? value
            : fallback;

    } catch {
        return fallback;
    }
}

function saveSetting(key, value) {

    try {
        localStorage.setItem(key, value);
    } catch {
        // Storage might be unavailable.
    }
}

let currentLanguage = getSavedSetting(
    "language",
    supportedLanguages,
    "en"
);

let currentCurrency = getSavedSetting(
    "currency",
    supportedCurrencies,
    "USD"
);

let conversionRequest = 0;

// =====================================
// TRANSLATION SYSTEM
// =====================================

function updateLanguage() {

    document.documentElement.lang = currentLanguage;

    document.querySelectorAll("[data-i18n]")
        .forEach(element => {

            const key = element.dataset.i18n;

            const translated =
                translations[currentLanguage]?.[key];

            if (translated) {
                element.textContent = translated;
            }

        });

    saveSetting("language", currentLanguage);
}

// =====================================
// CURRENCY CONVERSION
// =====================================

async function updateCurrency() {

    const requestId = ++conversionRequest;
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

        // Ignore older requests if the visitor
        // selected a different currency.

        if (requestId !== conversionRequest) {
            return;
        }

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

                if (
                    !Number.isFinite(amount) ||
                    amount < 0
                ) {
                    return;
                }

                element.textContent = formatter.format(
                    amount * rate
                );

            });

        saveSetting("currency", currency);

        if (message) {

            message.textContent =
                currency === "USD"
                    ? "Amounts displayed in USD."
                    : `Estimated exchange rate dated ${rateDate}.`;

        }

    } catch (error) {

        console.error("Currency error:", error);

        if (requestId !== conversionRequest) {
            return;
        }

        // Display original USD amounts if conversion fails.

        const formatter = new Intl.NumberFormat(
            "en-US",
            {
                style: "currency",
                currency: "USD"
            }
        );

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

// Make this available to your Firebase script.

window.updateChallengeCurrency = updateCurrency;

// =====================================
// INITIALIZE CONTROLS
// =====================================

document.addEventListener("DOMContentLoaded", () => {

    const languageSelect =
        document.getElementById("languageSelect");

    const currencySelect =
        document.getElementById("currencySelect");

    if (languageSelect) {

        languageSelect.value = currentLanguage;

        languageSelect.addEventListener(
            "change",
            () => {

                currentLanguage = languageSelect.value;

                updateLanguage();
                updateCurrency();

            }
        );
    }

    if (currencySelect) {

        currencySelect.value = currentCurrency;

        currencySelect.addEventListener(
            "change",
            () => {

                currentCurrency = currencySelect.value;

                updateCurrency();

            }
        );
    }

    updateLanguage();
    updateCurrency();

});
