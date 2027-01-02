import "../../../public/assets/js/env"


import fs from 'fs/promises';

// global.fetch = jest.fn(async (url, options) => {
global.fetch = jest.fn(async (src, options) => {

    let filePath

    if( String(src).startsWith('/') ) {

        filePath = src

    } else {

        const rootFilePath = String(src).replace(window.env.API_URL, '/');
        const method = String(options.method).toUpperCase();

        const demoRootPath = `${process.cwd()}/includes/usr/share/nginx/html/mock/api/v2`

        filePath = `${demoRootPath}${rootFilePath}${method}.json`

    }


    let data;

    try {
        data = await fs.readFile(filePath, 'utf-8');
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
