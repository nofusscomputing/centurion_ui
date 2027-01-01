import {
    Params
} from "react-router";

import {
    useBackendProvider
} from "../App/providers/backend";

import {
        HTTPNamedParams,
} from "../functions/http";

import {
    fetcherCommonNamedParams
} from ".";

import jsonHttpRequest from "../functions/httpJson";
import markdownHttpRequest from "../functions/httpMarkdown";
import URLSanitize from "../functions/URLSanitize";



/**
 * 
 * Named Parameters for Django Fetcher.
 * 
 * @category NamedParameters
 * @expand
 * @since 0.13.0
 */
export interface githubFetcherNamedParams extends fetcherCommonNamedParams {

    /**
     * Only fetch metadata
     * 
     * @since 0.18.0
     */
    onlyMetadata?: boolean

    /**
     * Route path parameters
     */
    params?: Params

}



/**
 * This Fetcher sets up everything required to fetch markdown documents from a
 * Github repository using the _raw_ HTTP endpoint.
 * 
 * It's important to note, that when setting up markdown routes, that a
 * non-index route uses a path that does not contain a trailing slant, `/`. For
 * example, to access a markdown document called `my_document.md`, the route must
 * be set to end with `my_document` not `my_document/`. As there is not a trailing
 * slant, this is what specifically is used to denote that the markdown file is
 * not an index path. To access an index path, i.e. the file `index.md`, suffix
 * a trailing slant. Failure to adhere to this matcher will prevent paths that
 * are not for a `index.md` file to fail.
 * 
 * @example
 * 
 * ``` js
 * const githubResponse = await useGithubFetcher({
 *          url: '/',
 *     });
 *
 * const mdDocument = await githubResponse.clone().text();
 * 
 * ```
 * 
 * @summary Github based backend fetcher for datasets.
 * 
 * @category Hook
 * @expandType githubFetcherNamedParams
 * @since 0.13.0
 */
export default async function useGithubFetcher({
    url,
    baseURL = undefined,
    onlyMetadata = false,
    params,
    signal = null
}: githubFetcherNamedParams ): Promise<Response> {

    let backend = null

    let returnData = null

    const versionParam = params?.version ? `/${params?.version}/` : '/_/'

    if( String(url).includes(versionParam) ) url = String(url).replace(versionParam,'/')

    try {

        backend = useBackendProvider();

        if( backend.url ) {
        
            baseURL = backend.url;
        }

    } catch (err) {

        // Silently ignore error.

    }

    if( onlyMetadata ) {

        const metadata = await jsonHttpRequest({
            acceptText: true,
            method: "GET",
            mode : 'cors',
            referrerPolicy : 'no-referrer',
            url: String(`${(
                baseURL ? baseURL : window.env.API_URL
            )}metadata.json`)
        });

        returnData = metadata

    } else {

        let mdDocumentName = String(url).endsWith('/') ? 'index.md' : '.md'

        const options: HTTPNamedParams = {
            signal: signal,
            url: String(`${(
                baseURL ? baseURL : window.env.API_URL
            )}${URLSanitize(url)}${mdDocumentName}`)
        }


        const data = await markdownHttpRequest({
            ...options,
            method: 'GET'
        });
        returnData = data

    }

    return returnData
}
