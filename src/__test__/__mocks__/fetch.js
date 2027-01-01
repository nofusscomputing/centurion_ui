import "../../../public/assets/js/env"


import fs from 'fs/promises';

// global.fetch = jest.fn(async (url, options) => {
global.fetch = jest.fn(async (src, options) => {

    const filePath = String(src).replace(window.env.API_URL, '/');
    const method = String(options.method).toUpperCase();

    const demoRootPath = `${process.cwd()}/includes/usr/share/nginx/html/mock/api/v2`

    let data;

    try {
        data = await fs.readFile(`${demoRootPath}${filePath}${method}.json`, 'utf-8');
    } catch (err) {
        return {
            ok: false,
            status: 404,
            text: async () => `File not found: ${filePath}`
        };
    }

    // return {
    //     ok: true,
    //     status: 200,
    //     text: async () => data,
    //     json: async () => JSON.parse(data)
    // };
    return new Response(
        // JSON.stringify({ data: 'test' }),
        data,
        {
            status: 200,
            headers: {
                'Content-Type': 'application/json'
            }
        }
    )

});
