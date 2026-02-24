async function testFetchTours() {
    console.log('Testing GET /api/trips/type/cultural...');
    try {
        const response = await fetch('http://localhost:3333/api/trips/type/cultural');
        const data = await response.json();
        console.log('Status Code:', response.status);
        console.log('Response Content:', JSON.stringify(data, null, 2));
    } catch (error) {
        console.error('Fetch Error:', error.message);
    }

    console.log('\nTesting GET /api/trips...');
    try {
        const response = await fetch('http://localhost:3333/api/trips');
        const data = await response.json();
        console.log('Status Code:', response.status);
        console.log('Response Content:', JSON.stringify(data, null, 2));
    } catch (error) {
        console.error('Fetch Error:', error.message);
    }
}

testFetchTours();
