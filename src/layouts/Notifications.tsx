import {
    Outlet
} from "react-router";

import {
    NotificationContextProvider
} from "../components/NotificationDrawer";

import {
    NavbarContextProvider
} from "../components/page/Navbar";



/**
 * This Layout provides the Notifications.
 * 
 * @summary Notification layout
 * 
 * This layout also contains the {@link NavbarContextProvider}. This is so that
 * navigation can be setup per provider. This has been added here as this layout
 * will eventually become the backend driven feature layout.
 * 
 * @category Layout
 * @since 0.13.0
 */
const NotificationLayout = (): React.JSX.Element => {

    return (
            <NotificationContextProvider>
                <NavbarContextProvider>

                    <Outlet />

                </NavbarContextProvider>
            </NotificationContextProvider>
    );

};



export default NotificationLayout;
