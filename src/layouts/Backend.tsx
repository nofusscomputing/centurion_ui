import {
    Outlet,
} from "react-router";

import {
    BackendProvider
} from "../App/providers/backend";

import {
    NavbarContextProvider
} from "../components/page/Navbar";

/**
 * 
 * @summary Props for the BackendLayout
 * @category Props
 * @since 0.18.0
 */
export interface BackendLayoutProps {

    /**
     * ID of the backend route being configured.
     */
    routeId: string
}

/**
 * This layout is intended to be the component on any route that contains
 * handle `backend_url`. This is so that every child layout can obtain the
 * correct backend details.
 * 
 * This layout also contains the {@link NavbarContextProvider}. This is so that
 * navigation can be setup per provider.
 * 
 * @summary Backend layout
 * 
 * @category Layout
 * @since 0.13.0
 */
const BackendLayout = ({
    routeId
}): React.JSX.Element => {

    return (
        <BackendProvider routeId={routeId}>
            <NavbarContextProvider>

                <Outlet />

            </NavbarContextProvider>
        </BackendProvider>
    );

};



export default BackendLayout;
