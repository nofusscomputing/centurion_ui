import React, { useEffect, useState } from 'react';

import ReactDOM from 'react-dom/client';

import App from './App';

import {
    HTTPNamedParams
} from './functions/http';
import jsonHttpRequest from './functions/httpJson';
import {
    getCookie
} from './hooks/getCookie';
import StateSplash, { StateIcon } from './components/StateSplash';


const root = ReactDOM.createRoot(document.getElementById('root'));

/**
 * Fetches the backend metadata adn displays a loader whilst waiting. When
 * the metadata has been obtained, starts the application.
 * 
 * @summary App entrypoint
 * 
 * @category Component
 * @since 0.18.0
 */
export const EntryPoint = () => {

    const [ rootMetadata, setRootMetadata ] = useState(null);

    useEffect(() => {

        const options: HTTPNamedParams = {
            credentials: 'include',
            mode: 'cors',
            headers: {
                ...( getCookie( 'csrftoken' ) ? { 'X-CSRFToken': getCookie( 'csrftoken' ) } : {} )
            },
            // signal: signal,
            url: window.env.API_URL
        }

            jsonHttpRequest({
                ...options,
                method: 'OPTIONS'
            })
                .then(async (result) => {
                    
                    const metadata = await result.clone().json()
                    setRootMetadata( metadata )
                })
                .catch((result) => {
                    
                    if( result.response?.status === 401 ) {

                        window.location.replace( `${window.env.API_URL}/auth/login` );
                    }

                    console.error(result)
                });

            

    }, [])

    return (
        <>
            {rootMetadata && <App rootMetadata={rootMetadata}/>}
            { ! rootMetadata && <StateSplash titleText='Fetching Metadata' icon={StateIcon.loading} />}
        </>
    );
};

root.render(
    <React.StrictMode>
        <EntryPoint />
    </React.StrictMode>
);
