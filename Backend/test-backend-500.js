// Native fetch used

async function testBackend() {
    const cities = [10, 34, 18];
    for (const cityId of cities) {
        console.log(`Testing Backend /hotel/list for City ${cityId}...`);
        try {
            const response = await fetch('http://localhost:3333/api/hotel/list', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ data: { City: cityId } })
            });

            const data = await response.json();
            if (!response.ok) {
                console.error("Backend returned error:", response.status);
                console.error("Error details:", JSON.stringify(data, null, 2));
            } else {
                console.log("Backend returned success!");
                // console.log("Data sample:", JSON.stringify(data.ListHotel[0], null, 2));
            }
        } catch (error) {
            console.error(`Test script failed for City ${cityId}:`, error);
        }
    }
}

testBackend();
