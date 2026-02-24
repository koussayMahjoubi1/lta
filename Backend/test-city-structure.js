const MYGO_LOGIN = "XMLLEADER";
const MYGO_PASSWORD = "9VV_z0FdWvcrjEYG3XcM";
const MYGO_API_BASE = "https://admin.mygo.co/api/hotel/";

async function testCities() {
    const url = `${MYGO_API_BASE}ListCity`;
    const payload = {
        Credential: {
            Login: MYGO_LOGIN,
            Password: MYGO_PASSWORD
        }
    };

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await response.json();
        console.log('Keys in response:', Object.keys(data));
        if (data.ListCity) {
            console.log('ListCity length:', data.ListCity.length);
            data.ListCity.forEach(city => {
                console.log(`ID: ${city.Id}, Name: ${city.Name}`);
            });
        }
    } catch (error) {
        console.log('Error:', error);
    }
}

testCities();
