/** @type {import('next').NextConfig} */
require('dotenv').config({ path: '../../.env' });
const nextConfig = {
    reactStrictMode: true,
    experimental: {
        serverActions: {
            bodySizeLimit: '2mb'
        }
    },
};

module.exports = nextConfig;


