import {
    fetcherCommonNamedParams
} from ".";

import {
    getCookie
} from "./getCookie";

import {
    useBackendProvider
} from "../App/providers/backend";

import {
        HTTPNamedParams,
} from "../functions/http";
import jsonHttpRequest from "../functions/httpJson";
import URLSanitize from "../functions/URLSanitize";
import useDjangoFetcher from "./useDjangoFetcher";
import useGithubFetcher from "./useGithubFetcher";



/**
 * 
 * Named Parameters for Metadata Fetcher.
 * 
 * @category NamedParameters
 * @expand
 * @since 0.18.0
 */
export interface djangoFetcherNamedParams extends fetcherCommonNamedParams {}



/**
 * This Fetcher routes a metadata request to the correct backend so the
 * metadata request is correctly made.
 * 
 * @summary Metadata Fetcher router.
 * 
 * @category Hook
 * @expandType djangoFetcherNamedParams
 * @since 0.18.0
 */
export default async function useMetadataFetcher({
    url,
    baseURL = undefined,
    signal = null
}: djangoFetcherNamedParams ): Promise<Response> {

    let returnData = null

    if( String(url).includes('github.com') || String(baseURL).includes('githubusercontent.com') ) {

        const data = await useGithubFetcher({
            url: url,
            baseURL: baseURL,
            onlyMetadata: true,
            signal: signal
        });

        returnData = data

    } else {

        const { apiMetadata, apiData } = await useDjangoFetcher({
            url: url,
            baseURL: baseURL,
            onlyMetadata: true,
            signal: signal
        });

        returnData = apiMetadata

    }


    return returnData;

}
