require('dotenv').config();
const mygoService = require('./services/MygoService');

const fs = require('fs');

async function debug() {
    try {
        console.log("Testing ListHotel for City 10...");
        const result = await mygoService.requestMygo('ListHotel', { IdCity: 10 });
        fs.writeFileSync('debug-api-response.json', JSON.stringify(result, null, 2));
        console.log("Response saved to debug-api-response.json");
    } catch (error) {
        console.error("Debug script failed:", error);
    }
}

debug();
