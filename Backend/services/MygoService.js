const MYGO_LOGIN = process.env.MYGO_LOGIN;
const MYGO_PASSWORD = process.env.MYGO_PASSWORD;
const MYGO_API_BASE = process.env.MYGO_API_BASE;

class MygoService {
    async postRequest(serviceName, data = {}) {
        const url = `${MYGO_API_BASE}${serviceName}`;
        const payload = {
            Credential: {
                Login: MYGO_LOGIN,
                Password: MYGO_PASSWORD
            },
            ...data
        };

        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 25000); // Increased to 25s timeout

            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload),
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new Error(`MyGo API error: ${response.status} ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            if (error.name === 'AbortError') {
                console.warn(`MyGo service ${serviceName} timed out after 25s`);
            } else {
                console.error(`Error calling MyGo service ${serviceName}:`, error);
            }
            throw error;
        }
    }

    async requestMygo(serviceName, data) {
        return await this.postRequest(serviceName, data);
    }

    async getCities() {
        const result = await this.postRequest('ListCity');
        // Map MyGo cities to frontend format if needed
        // Assuming MyGo returns { Data: [ { Id: 1, Name: '...' }, ... ] }
        return result;
    }

    async searchHotels(searchDetails) {
        // Map frontend searchParams to MyGo ListHotel parameters
        // This is a placeholder mapping based on typical API patterns
        const payload = {
            IdCity: searchDetails.BookingDetails.City,
            CheckIn: searchDetails.BookingDetails.CheckIn,
            CheckOut: searchDetails.BookingDetails.CheckOut,
            Occupancy: searchDetails.Rooms.map(room => ({
                Adult: room.Adult,
                Child: room.Child || []
            }))
        };
        return await this.postRequest('ListHotel', payload);
    }

    async getHotelDetail(hotelId) {
        return await this.postRequest('PriceHotel', { IdHotel: hotelId });
    }
}

module.exports = new MygoService();
