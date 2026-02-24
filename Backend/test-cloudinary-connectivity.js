const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');
const config = require('./config/config');

console.log('Testing Cloudinary connectivity with config:', {
    cloud_name: config.cloudName,
    api_key: config.cloudinaryApikey,
    api_secret_exists: !!config.cloudinaryApiSecret
});

cloudinary.config({
    cloud_name: config.cloudName,
    api_key: config.cloudinaryApikey,
    api_secret: config.cloudinaryApiSecret,
});

async function testUpload() {
    try {
        console.log('Attempting to upload a test buffer to Cloudinary...');
        // Create a small test image buffer (1x1 transparent PNG)
        const testBuffer = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');

        const result = await new Promise((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                { folder: 'test_connection' },
                (error, result) => {
                    if (error) reject(error);
                    else resolve(result);
                }
            );
            uploadStream.end(testBuffer);
        });

        console.log('Upload SUCCESSFUL!');
        console.log('Public ID:', result.public_id);
        console.log('URL:', result.secure_url);
    } catch (error) {
        console.error('Upload FAILED!');
        console.error('Error Details:', error);
    }
}

testUpload();
