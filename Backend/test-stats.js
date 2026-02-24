// Use native fetch (Node 18+)

async function testStats() {
    const baseUrl = 'http://localhost:3333/api';

    console.log('Testing /stat/overview...');
    try {
        const overviewRes = await fetch(`${baseUrl}/stat/overview`);
        const overviewData = await overviewRes.json();
        console.log('Overview Response:', JSON.stringify(overviewData, null, 2));

        if (overviewData.status === 'success' && overviewData.monthlyRevenue !== undefined) {
            console.log('✅ /stat/overview scale verified');
        } else {
            console.log('❌ /stat/overview response format mismatch');
        }
    } catch (e) {
        console.error('Error testing /stat/overview:', e.message);
    }

    console.log('\nTesting /stat/total...');
    try {
        const totalRes = await fetch(`${baseUrl}/stat/total`);
        const totalData = await totalRes.json();
        console.log('Total Stats Response:', JSON.stringify(totalData, null, 2));

        if (totalData.status === 'success' && totalData.totalCounts) {
            console.log('✅ /stat/total scale verified');
        } else {
            console.log('❌ /stat/total response format mismatch');
        }
    } catch (e) {
        console.error('Error testing /stat/total:', e.message);
    }
}

testStats();
