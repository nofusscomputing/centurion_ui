import { waitFor } from "@testing-library/react";
import React from "react";
import ReactDOM from "react-dom/client";



jest.mock("react-dom/client", () => ({
    __esModule: true,
    default: {
        createRoot: jest.fn(),
    },
}));



const MockApp = jest.fn(() => {
    return (
        <span>app was called</span>
    );
});



jest.mock("../../App", () => ({
    __esModule: true,
    default: MockApp,
}));



describe("Entrypoint", () => {


    test("Calls Render", () => {
        const render = jest.fn();

        (ReactDOM.createRoot as jest.Mock).mockReturnValue({
            render,
        });

        jest.isolateModules(() => {
            require("../../main");
        });

        expect(render).toHaveBeenCalledTimes(1);

    });


    test("Root is EntryPoint", async () => {
        const render = jest.fn();

        (ReactDOM.createRoot as jest.Mock).mockReturnValue({
            render,
        });

        const { EntryPoint } = require("../../main");

        const element = render.mock.calls[0][0];

        expect(element.props.children.type).toBe(EntryPoint);

    });


    test("Renders App Component", async () => {

        const render = jest.fn();

        (ReactDOM.createRoot as jest.Mock).mockReturnValue({
            render,
        });

        const { EntryPoint } = require("../../main");

        const container = document.createElement("div");

        const root = jest.requireActual("react-dom/client").createRoot(container);

        await React.act(async () => {
            root.render(<EntryPoint />);
        });

        await waitFor(() => {
            expect(MockApp).toHaveBeenCalled();
        });

        expect(container.querySelector('span').innerHTML).toBe('app was called')

        await React.act(async () => {
            root.unmount();
        });

    });


    test("Is strict mode", () => {
        const render = jest.fn();

        (ReactDOM.createRoot as jest.Mock).mockReturnValue({
            render,
        });

        jest.isolateModules(() => {
            require("../../main");
        });

        const element = render.mock.calls[0][0];

        expect(element.type).toBe(React.StrictMode);
    });
});
