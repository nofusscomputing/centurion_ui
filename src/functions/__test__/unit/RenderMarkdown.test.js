import {
    render,
    waitFor
} from "@testing-library/react";

import RenderMarkdown from "../../RenderMarkdown";
import { MemoryRouter } from "react-router";


describe("CommonMark Rendering", () => {

    const commonMarkBlockHTML = [
        {
            "name": "HTML Block - HTML Comment",
            "markdown": (
                "This is a paragraph that contains a html comment after it\n" +
                "\n" +
                "<!--- this is a html comment that should not be displayed -->" +
                "This is the last paragraph and is after the html comment"
            ),
            "html": (
                "<p>" +
                    "This is a paragraph that contains a html comment after it" +
                "</p>" +
                "<p>" +
                    "This is the last paragraph and is after the html comment" +
                "</p>"
            )
        },
    ]

    const commonMarkCodeBlocks= [
        {
            "name": "Code Block - indented 4x spaces",
            "markdown": "    code line",
            "html": (
                "<pre>" +
                    '<code class=\"hljs\">' +
                        "code line" +
                    '</code>' +
                '</pre>'
            )
        },
        {
            "name": "Code Block - indented 4x spaces (multi-line)",
            "markdown": "    code line\n    second code line",
            "html": (
                "<pre>" +
                    '<code class=\"hljs\">' +
                        "code line\n" +
                        "second code line" +
                    '</code>' +
                '</pre>'
            )
        },
        {
            "name": "Code Block - indented 1x tab",
            "markdown": "\tcode line",
            "html": (
                "<pre>" +
                    '<code class=\"hljs\">' +
                        "code line" +
                    '</code>' +
                '</pre>'
            )
        },
        {
            "name": "Code Block - indented 1x tab (multi-line)",
            "markdown": "\tcode line\n\tsecond code line",
            "html": (
                "<pre>" +
                    '<code class=\"hljs\">' +
                        "code line\n" +
                        "second code line" +
                    '</code>' +
                '</pre>'
            )
        },
        {
            "name": "Code Block - Triple quote no lang",
            "markdown": "```\na_var: str = 'python string variable'\n```",
            "html": (
                "<pre>" +
                    '<code class=\"hljs\">' +
                        "a_var: str = 'python string variable'" +
                    '</code>' +
                '</pre>'
            )
        },
        {
            "name": "Code Block - Triple quotes with lang",
            "markdown": "``` py \na_var: str = 'python string variable'\n```",
            "html": (
                "<pre>" +
                    '<code class="hljs">' +
                        'a_var: ' +
                        '<span class="hljs-built_in">' +
                            'str' +
                        '</span>' +
                        ' = ' +
                        '<span class=\"hljs-string\">' +
                            "'python string variable'" +
                        '</span>' +
                    '</code>' +
                '</pre>'
            )
        },
        {
            "name": "Code Block - Inline",
            "markdown": "some text with a codeblock (`some codeblock`) inline.",
            "html": (
                '<p>' +
                    'some text with a codeblock (' +
                    '<code>' +
                        'some codeblock' +
                    '</code>' +
                    ') inline.' +
                '</p>')
        },
    ]

    /**
     * ref: https://github.com/remix-run/react-router/issues/10998
     * 
     * When router `Link` is used, do not expect the `to` attribute to act the
     * same as the HTML anchor tag. This is because idiots changed it away from
     * the established HTML standard (https://www.rfc-editor.org/info/rfc1808/#section-5). 
     */
    const commonMarkHeadings = [
        {
            "name": "Heading - Level 1",
            "markdown": "# Level One",
            "html": (
                '<h1 id="level-one" tabindex="-1">' +
                    'Level One ' +
                    '<a class="header-anchor" href="/#level-one" data-discover="true">' +
                        '¶' +
                    '</a>' +
                '</h1>'
            )
        },
        {
            "name": "Heading - Level 2",
            "markdown": "## Level Two",
            "html": (
                '<h2 id="level-two" tabindex="-1">' +
                    'Level Two ' +
                    '<a class="header-anchor" href="/#level-two" data-discover="true">' +
                        '¶' +
                    '</a>' +
                '</h2>'
            )
        },
        {
            "name": "Heading - Level 3",
            "markdown": "### Level Three",
            "html": (
                '<h3 id="level-three" tabindex="-1">' +
                    'Level Three ' +
                    '<a class="header-anchor" href="/#level-three" data-discover="true">' +
                        '¶' +
                    '</a>' +
                '</h3>'
            )
        },
        {
            "name": "Heading - Level 4",
            "markdown": "#### Level Four",
            "html": (
                '<h4 id="level-four" tabindex="-1">' +
                    'Level Four ' +
                    '<a class="header-anchor" href="/#level-four" data-discover="true">' +
                        '¶' +
                    '</a>' +
                '</h4>'
            )
        },
        {
            "name": "Heading - Level 5",
            "markdown": "##### Level Five",
            "html": (
                '<h5 id="level-five" tabindex="-1">' +
                    'Level Five ' +
                    '<a class="header-anchor" href="/#level-five" data-discover="true">' +
                        '¶' +
                    '</a>' +
                '</h5>'
            )
        },
        {
            "name": "Heading - Level 6",
            "markdown": "###### Level Six",
            "html": (
                '<h6 id="level-six" tabindex="-1">' +
                    'Level Six ' +
                    '<a class="header-anchor" href="/#level-six" data-discover="true">' +
                        '¶' +
                    '</a>' +
                '</h6>'
            )
        },
    ]

    const commonMarkLineBreaks = [
        {
            "name": "Line Break - double newline char",
            "markdown": "first line\n\nsecond line",
            "html": (
                "<p>" +
                    "first line" +
                "</p>" +
                "<p>" +
                    "second line" +
                "</p>"
            )
        },
        {
            "name": "Line Break - Second line indent 4x Space char",
            "markdown": "first line\n    second line",
            "html": (
                "<p>" +
                    "first line" +
                "<br>" +
                    "second line" +
                "</p>"
            )
        },
        {
            "name": "Line Break - double space",
            "markdown": "first line  \nsecond line",
            "html": (
                "<p>" +
                    "first line" +
                "<br>" +
                    "second line" +
                "</p>"
            )
        },
    ]

    /**
     * ref: https://github.com/remix-run/react-router/issues/10998
     * 
     * When router `Link` is used, do not expect the `to` attribute to act the
     * same as the HTML anchor tag. This is because idiots changed it away from
     * the established HTML standard (https://www.rfc-editor.org/info/rfc1808/#section-5). 
     */
    const commonMarkLinks = [
        {
            "name": "Links - Relative - Text - md document",
            "markdown": "A line with a [link](./relative.md) declared",
            "html": (
                "<p>" +
                    "A line with a " +
                    '<a href="/docs/projects/my_project/some/other/relative" data-discover="true">' +
                        "link" +
                    "</a>" +
                    " declared"+
                "</p>"
            )
        },
        {
            "name": "Links - Relative - Text - md index document",
            "markdown": "A line with a [link](./index.md) declared",
            "html": (
                "<p>" +
                    "A line with a " +
                    '<a href="/docs/projects/my_project/some/other/" data-discover="true">' +
                        "link" +
                    "</a>" +
                    " declared"+
                "</p>"
            )
        },

        {
            "name": "Links - Relative - Up One Level - Text - md document",
            "markdown": "A line with a [link](../relative.md) declared",
            "html": (
                "<p>" +
                    "A line with a " +
                    '<a href="/docs/projects/my_project/some/relative" data-discover="true">' +
                        "link" +
                    "</a>" +
                    " declared"+
                "</p>"
            )
        },
        {
            "name": "Links - Relative - Up One Level - Text - md index document",
            "markdown": "A line with a [link](../index.md) declared",
            "html": (
                "<p>" +
                    "A line with a " +
                    '<a href="/docs/projects/my_project/some/" data-discover="true">' +
                        "link" +
                    "</a>" +
                    " declared"+
                "</p>"
            )
        },

        {
            "name": "Links - Relative - Up Two Level - Text - md document",
            "markdown": "A line with a [link](../../relative.md) declared",
            "html": (
                "<p>" +
                    "A line with a " +
                    '<a href="/docs/projects/my_project/relative" data-discover="true">' +
                        "link" +
                    "</a>" +
                    " declared"+
                "</p>"
            )
        },
        {
            "name": "Links - Relative - Up Two Level - Text - md index document",
            "markdown": "A line with a [link](../../index.md) declared",
            "html": (
                "<p>" +
                    "A line with a " +
                    '<a href="/docs/projects/my_project/" data-discover="true">' +
                        "link" +
                    "</a>" +
                    " declared"+
                "</p>"
            )
        },

        {
            "name": "Links - Relative - Up Three Level - Text - md document",
            "markdown": "A line with a [link](../../../relative.md) declared",
            "html": (
                "<p>" +
                    "A line with a " +
                    '<a href="/docs/projects/relative" data-discover="true">' +
                        "link" +
                    "</a>" +
                    " declared"+
                "</p>"
            )
        },
        {
            "name": "Links - Relative - Up Three Level - Text - md index document",
            "markdown": "A line with a [link](../../../index.md) declared",
            "html": (
                "<p>" +
                    "A line with a " +
                    '<a href="/docs/projects/" data-discover="true">' +
                        "link" +
                    "</a>" +
                    " declared"+
                "</p>"
            )
        },

        {
            "name": "Links - Relative - Up Four Level - Text - md document",
            "markdown": "A line with a [link](../../../../relative.md) declared",
            "html": (
                "<p>" +
                    "A line with a " +
                    '<a href="/docs/relative" data-discover="true">' +
                        "link" +
                    "</a>" +
                    " declared"+
                "</p>"
            )
        },
        {
            "name": "Links - Relative - Up Four Level - Text - md index document",
            "markdown": "A line with a [link](../../../../index.md) declared",
            "html": (
                "<p>" +
                    "A line with a " +
                    '<a href="/docs/" data-discover="true">' +
                        "link" +
                    "</a>" +
                    " declared"+
                "</p>"
            )
        },

        {
            "name": "Links - plain html link",
            "markdown": "A line with a plain http link declared. http://example.com",
            "html": (
                "<p>" +
                    "A line with a plain http link declared. " +
                    '<a href="http://example.com">' +
                        "http://example.com" +
                    "</a>" +
                "</p>"
            )
        },
    ]

    const commonMarkLists = [
        // {
        //     "name": "",
        //     "markdown": "",
        //     "html": ""
        // },
        {
            "name": "List - Using hyphon",
            "markdown": "- foo\n\n- bar\n",
            "html": "<ul><li><p>foo</p></li><li><p>bar</p></li></ul>"
        },
        {
            "name": "List - Using asterix",
            "markdown": "* foo\n\n* bar\n",
            "html": "<ul><li><p>foo</p></li><li><p>bar</p></li></ul>"
        },
        {
            "name": "List - numbered (sequential)",
            "markdown": "1. foo\n\n2. bar\n",
            "html": "<ol><li><p>foo</p></li><li><p>bar</p></li></ol>"
        },
        {
            "name": "List - numbered (non-sequential)",
            "markdown": "1. foo\n\n1. bar\n",
            "html": "<ol><li><p>foo</p></li><li><p>bar</p></li></ol>"
        },
    ]

    const commonMarkStrikethrough = [
        {
            "name": "Strikethrough",
            "markdown": "some text that has ~~strikethrough~~ text.",
            "html": "<p>some text that has <s>strikethrough</s> text.</p>"
        },
    ]

    const commonMarkTable = [
        {
            "name": "Table - Basic",
            "markdown": "| col 1 | col 2 |\n|---|---|\n| dat col 1 | dat col 2 |\n",
            "html": (
                '<table class="pf-v6-c-table pf-m-grid-md pf-m-compact">' +
                    '<thead class="pf-v6-c-table__thead"><tr class="pf-v6-c-table__tr"><th class="pf-v6-c-table__th">col 1</th><th class="pf-v6-c-table__th">col 2</th></tr></thead>' +
                    '<tbody class="pf-v6-c-table__tbody"><tr class="pf-v6-c-table__tr"><td class="pf-v6-c-table__td">dat col 1</td><td class="pf-v6-c-table__td">dat col 2</td></tr></tbody>' +
                "</table>"
            )
        },
        {
            "name": "Table - Center Align col",
            "markdown": "| col 1 | col 2 |\n|---|:---:|\n| dat col 1 | dat col 2 |\n",
            "html": (
                '<table class="pf-v6-c-table pf-m-grid-md pf-m-compact">' +
                    '<thead class="pf-v6-c-table__thead"><tr class="pf-v6-c-table__tr"><th class="pf-v6-c-table__th">col 1</th><th style="text-align: center;" class="pf-v6-c-table__th">col 2</th></tr></thead>' +
                    '<tbody class="pf-v6-c-table__tbody"><tr class="pf-v6-c-table__tr"><td class="pf-v6-c-table__td">dat col 1</td><td style="text-align: center;" class="pf-v6-c-table__td">dat col 2</td></tr></tbody>' +
                "</table>"
            )
        },
        {
            "name": "Table - Left Align col",
            "markdown": "| col 1 | col 2 |\n|:---|---|\n| dat col 1 | dat col 2 |\n",
            "html": (
                '<table class="pf-v6-c-table pf-m-grid-md pf-m-compact">' +
                    '<thead class="pf-v6-c-table__thead"><tr class="pf-v6-c-table__tr"><th style="text-align: left;" class="pf-v6-c-table__th">col 1</th><th class="pf-v6-c-table__th">col 2</th></tr></thead>' +
                    '<tbody class="pf-v6-c-table__tbody"><tr class="pf-v6-c-table__tr"><td style="text-align: left;" class="pf-v6-c-table__td">dat col 1</td><td class="pf-v6-c-table__td">dat col 2</td></tr></tbody>' +
                "</table>"
            )
        },
        {
            "name": "Table - Right Align col",
            "markdown": "| col 1 | col 2 |\n|---:|---|\n| dat col 1 | dat col 2 |\n",
            "html": (
                '<table class="pf-v6-c-table pf-m-grid-md pf-m-compact">' +
                    '<thead class="pf-v6-c-table__thead"><tr class="pf-v6-c-table__tr"><th style="text-align: right;" class="pf-v6-c-table__th">col 1</th><th class="pf-v6-c-table__th">col 2</th></tr></thead>' +
                    '<tbody class="pf-v6-c-table__tbody"><tr class="pf-v6-c-table__tr"><td style="text-align: right;" class="pf-v6-c-table__td">dat col 1</td><td class="pf-v6-c-table__td">dat col 2</td></tr></tbody>' +
                "</table>"
            )
        },
    ]

    const commonMarkTextBold = [
        {
            "name": "Text, Bold - double asterix",
            "markdown": "**the text**",
            "html": "<p><strong>the text</strong></p>"
        },
        {
            "name": "Text, Bold - double underscore",
            "markdown": "__another text__",
            "html": "<p><strong>another text</strong></p>"
        },
    ]

    const commonMarkTextItalics = [
        {
            "name": "Text, Italics - single asterix",
            "markdown": "*italic text*",
            "html": "<p><em>italic text</em></p>"
        },
        {
            "name": "Text, Italics - single underscore",
            "markdown": "*italic text*",
            "html": "<p><em>italic text</em></p>"
        },
    ]

    const commonMarkOther = [
        // Note: prefixed `\n` to hr as markdown-it-front-matter tries to
        // render as frontmatter open.
        {
            "name": "Other - Horizontal rule",
            "markdown": "\n----",
            "html": (
                '<hr class="pf-v6-c-divider">'
            )
        },
        {
            "name": "Other - Horizontal rule between paragraph",
            "markdown": "a paragraph of text with horizontal rule after\n\n----\n\nanother paragraph after the horizontal rule",
            "html": (
                "<p>a paragraph of text with horizontal rule after</p>" +
                '<hr class="pf-v6-c-divider">' +
                "<p>another paragraph after the horizontal rule</p>"
            )
        },
    ]


    const commonMarkTestCases = [
        ...commonMarkBlockHTML,
        ...commonMarkCodeBlocks,
        ...commonMarkHeadings,
        ...commonMarkLineBreaks,
        // ...commonMarkLinks,
        ...commonMarkLists,
        ...commonMarkStrikethrough,
        ...commonMarkTable,
        ...commonMarkTextBold,
        ...commonMarkTextItalics,
        ...commonMarkOther,
    ];


    describe('Links', () => {


        describe('ends with md document', () => {


            beforeAll(() => {
                window.history.pushState({}, "", "/docs/projects/my_project/some/other/path");
            });


            test.each(commonMarkLinks)(
                "$name",
                ({ name, markdown, html }) => {

                    const { container } = render(
                        <MemoryRouter>
                            <RenderMarkdown env={{}} markdownDocument = {markdown} />
                        </MemoryRouter>
                    );

                    const element = container.querySelector("div[class='markdown pf-v6-c-content']")

                    expect(String(element.innerHTML).replace("\n", '')).not.toBe('')

                    /**
                     * No new-line char before and/or after html tag.
                     * 
                     * New-line char within content is fine and maybe required for rendering
                     */
                    expect(String(element.innerHTML).replace(">\n", '>').replace("\n<", '<')).toBe(html)
                }
            );

        });


        describe('ends with md index, trailing "/"', () => {


            beforeAll(() => {
                window.history.pushState({}, "", "/docs/projects/my_project/some/other/path");
            });


            test.each(commonMarkLinks)(
                "$name",
                ({ name, markdown, html }) => {

                    const { container } = render(
                        <MemoryRouter>
                            <RenderMarkdown env={{}} markdownDocument = {markdown} />
                        </MemoryRouter>
                    );

                    const element = container.querySelector("div[class='markdown pf-v6-c-content']")

                    expect(String(element.innerHTML).replace("\n", '')).not.toBe('')

                    /**
                     * No new-line char before and/or after html tag.
                     * 
                     * New-line char within content is fine and maybe required for rendering
                     */
                    expect(String(element.innerHTML).replace(">\n", '>').replace("\n<", '<')).toBe(html)
                }
            );

        });


    });


    test.each(commonMarkTestCases)(
        "$name",
        ({ name, markdown, html }) => {

            const { container } = render(
                <MemoryRouter>
                    <RenderMarkdown env={{}} markdownDocument = {markdown} />
                </MemoryRouter>
            );

            // const element = container.querySelector("div[class=markdown]");
            const element = container.querySelector("div[class='markdown pf-v6-c-content']")

            expect(String(element.innerHTML).replace("\n", '')).not.toBe('')

            /**
             * No new-line char before and/or after html tag.
             * 
             * New-line char within content is fine and maybe required for rendering
             */
            expect(String(element.innerHTML).replace(">\n", '>').replace("\n<", '<')).toBe(html)
        }
    );

});



describe("Plugins", () => {

    const pluginAdmonition = [
        {
            "name": "Admonition - Note",
            "markdown": "!!! note\n    This is an information admonition",
            "html": ( 
                '<div class="admonition note">' +
                    '<p class="admonition-title">' +
                        "Note" +
                    "</p>" +
                    "<p>" +
                        "This is an information admonition" +
                    "</p>" +
                "</div>"
            )
        },
        {
            "name": "Admonition - Summary",
            "markdown": "!!! summary\n    This is an information admonition",
            "html": ( 
                '<div class="admonition summary">' +
                    '<p class="admonition-title">' +
                        "Summary" +
                    "</p>" +
                    "<p>" +
                        "This is an information admonition" +
                    "</p>" +
                "</div>"
            )
        },
        {
            "name": "Admonition - Abstract",
            "markdown": "!!! abstract\n    This is an information admonition",
            "html": ( 
                '<div class="admonition abstract">' +
                    '<p class="admonition-title">' +
                        "Abstract" +
                    "</p>" +
                    "<p>" +
                        "This is an information admonition" +
                    "</p>" +
                "</div>"
            )
        },
        {
            "name": "Admonition - Tldr",
            "markdown": "!!! tldr\n    This is an information admonition",
            "html": ( 
                '<div class="admonition tldr">' +
                    '<p class="admonition-title">' +
                        "Tldr" +
                    "</p>" +
                    "<p>" +
                        "This is an information admonition" +
                    "</p>" +
                "</div>"
            )
        },
        {
            "name": "Admonition - Info",
            "markdown": "!!! info\n    This is an information admonition",
            "html": ( 
                '<div class="admonition info">' +
                    '<p class="admonition-title">' +
                        "Info" +
                    "</p>" +
                    "<p>" +
                        "This is an information admonition" +
                    "</p>" +
                "</div>"
            )
        },
        {
            "name": "Admonition - Todo",
            "markdown": "!!! todo\n    This is an information admonition",
            "html": ( 
                '<div class="admonition todo">' +
                    '<p class="admonition-title">' +
                        "Todo" +
                    "</p>" +
                    "<p>" +
                        "This is an information admonition" +
                    "</p>" +
                "</div>"
            )
        },
        {
            "name": "Admonition - Tip",
            "markdown": "!!! tip\n    This is an information admonition",
            "html": ( 
                '<div class="admonition tip">' +
                    '<p class="admonition-title">' +
                        "Tip" +
                    "</p>" +
                    "<p>" +
                        "This is an information admonition" +
                    "</p>" +
                "</div>"
            )
        },
        {
            "name": "Admonition - Hint",
            "markdown": "!!! hint\n    This is an information admonition",
            "html": ( 
                '<div class="admonition hint">' +
                    '<p class="admonition-title">' +
                        "Hint" +
                    "</p>" +
                    "<p>" +
                        "This is an information admonition" +
                    "</p>" +
                "</div>"
            )
        },
        {
            "name": "Admonition - Success",
            "markdown": "!!! success\n    This is an information admonition",
            "html": ( 
                '<div class="admonition success">' +
                    '<p class="admonition-title">' +
                        "Success" +
                    "</p>" +
                    "<p>" +
                        "This is an information admonition" +
                    "</p>" +
                "</div>"
            )
        },
        {
            "name": "Admonition - Check",
            "markdown": "!!! check\n    This is an information admonition",
            "html": ( 
                '<div class="admonition check">' +
                    '<p class="admonition-title">' +
                        "Check" +
                    "</p>" +
                    "<p>" +
                        "This is an information admonition" +
                    "</p>" +
                "</div>"
            )
        },
        {
            "name": "Admonition - Done",
            "markdown": "!!! done\n    This is an information admonition",
            "html": ( 
                '<div class="admonition done">' +
                    '<p class="admonition-title">' +
                        "Done" +
                    "</p>" +
                    "<p>" +
                        "This is an information admonition" +
                    "</p>" +
                "</div>"
            )
        },
        {
            "name": "Admonition - Question",
            "markdown": "!!! question\n    This is an information admonition",
            "html": ( 
                '<div class="admonition question">' +
                    '<p class="admonition-title">' +
                        "Question" +
                    "</p>" +
                    "<p>" +
                        "This is an information admonition" +
                    "</p>" +
                "</div>"
            )
        },
        {
            "name": "Admonition - Help",
            "markdown": "!!! help\n    This is an information admonition",
            "html": ( 
                '<div class="admonition help">' +
                    '<p class="admonition-title">' +
                        "Help" +
                    "</p>" +
                    "<p>" +
                        "This is an information admonition" +
                    "</p>" +
                "</div>"
            )
        },
        {
            "name": "Admonition - Faq",
            "markdown": "!!! faq\n    This is an information admonition",
            "html": ( 
                '<div class="admonition faq">' +
                    '<p class="admonition-title">' +
                        "Faq" +
                    "</p>" +
                    "<p>" +
                        "This is an information admonition" +
                    "</p>" +
                "</div>"
            )
        },
        {
            "name": "Admonition - Warning",
            "markdown": "!!! warning\n    This is an information admonition",
            "html": ( 
                '<div class="admonition warning">' +
                    '<p class="admonition-title">' +
                        "Warning" +
                    "</p>" +
                    "<p>" +
                        "This is an information admonition" +
                    "</p>" +
                "</div>"
            )
        },
        {
            "name": "Admonition - Attention",
            "markdown": "!!! attention\n    This is an information admonition",
            "html": ( 
                '<div class="admonition attention">' +
                    '<p class="admonition-title">' +
                        "Attention" +
                    "</p>" +
                    "<p>" +
                        "This is an information admonition" +
                    "</p>" +
                "</div>"
            )
        },
        {
            "name": "Admonition - Caution",
            "markdown": "!!! caution\n    This is an information admonition",
            "html": ( 
                '<div class="admonition caution">' +
                    '<p class="admonition-title">' +
                        "Caution" +
                    "</p>" +
                    "<p>" +
                        "This is an information admonition" +
                    "</p>" +
                "</div>"
            )
        },
        {
            "name": "Admonition - Failure",
            "markdown": "!!! failure\n    This is an information admonition",
            "html": ( 
                '<div class="admonition failure">' +
                    '<p class="admonition-title">' +
                        "Failure" +
                    "</p>" +
                    "<p>" +
                        "This is an information admonition" +
                    "</p>" +
                "</div>"
            )
        },
        {
            "name": "Admonition - Fail",
            "markdown": "!!! fail\n    This is an information admonition",
            "html": ( 
                '<div class="admonition fail">' +
                    '<p class="admonition-title">' +
                        "Fail" +
                    "</p>" +
                    "<p>" +
                        "This is an information admonition" +
                    "</p>" +
                "</div>"
            )
        },
        {
            "name": "Admonition - Missing",
            "markdown": "!!! missing\n    This is an information admonition",
            "html": ( 
                '<div class="admonition missing">' +
                    '<p class="admonition-title">' +
                        "Missing" +
                    "</p>" +
                    "<p>" +
                        "This is an information admonition" +
                    "</p>" +
                "</div>"
            )
        },
        {
            "name": "Admonition - Danger",
            "markdown": "!!! danger\n    This is an information admonition",
            "html": ( 
                '<div class="admonition danger">' +
                    '<p class="admonition-title">' +
                        "Danger" +
                    "</p>" +
                    "<p>" +
                        "This is an information admonition" +
                    "</p>" +
                "</div>"
            )
        },
        {
            "name": "Admonition - Error",
            "markdown": "!!! error\n    This is an information admonition",
            "html": ( 
                '<div class="admonition error">' +
                    '<p class="admonition-title">' +
                        "Error" +
                    "</p>" +
                    "<p>" +
                        "This is an information admonition" +
                    "</p>" +
                "</div>"
            )
        },
        {
            "name": "Admonition - Bug",
            "markdown": "!!! bug\n    This is an information admonition",
            "html": ( 
                '<div class="admonition bug">' +
                    '<p class="admonition-title">' +
                        "Bug" +
                    "</p>" +
                    "<p>" +
                        "This is an information admonition" +
                    "</p>" +
                "</div>"
            )
        },
        {
            "name": "Admonition - Example",
            "markdown": "!!! example\n    This is an information admonition",
            "html": ( 
                '<div class="admonition example">' +
                    '<p class="admonition-title">' +
                        "Example" +
                    "</p>" +
                    "<p>" +
                        "This is an information admonition" +
                    "</p>" +
                "</div>"
            )
        },
        {
            "name": "Admonition - Snippet",
            "markdown": "!!! snippet\n    This is an information admonition",
            "html": ( 
                '<div class="admonition snippet">' +
                    '<p class="admonition-title">' +
                        "Snippet" +
                    "</p>" +
                    "<p>" +
                        "This is an information admonition" +
                    "</p>" +
                "</div>"
            )
        },
        {
            "name": "Admonition - Quote",
            "markdown": "!!! quote\n    This is an information admonition",
            "html": ( 
                '<div class="admonition quote">' +
                    '<p class="admonition-title">' +
                        "Quote" +
                    "</p>" +
                    "<p>" +
                        "This is an information admonition" +
                    "</p>" +
                "</div>"
            )
        },
        {
            "name": "Admonition - Cite",
            "markdown": "!!! cite\n    This is an information admonition",
            "html": ( 
                '<div class="admonition cite">' +
                    '<p class="admonition-title">' +
                        "Cite" +
                    "</p>" +
                    "<p>" +
                        "This is an information admonition" +
                    "</p>" +
                "</div>"
            )
        },
    ]

    const pluginEmoji = [
        {
            "name": "Emoji",
            "markdown": "an emoji called Heavy Check Mark :heavy_check_mark:",
            "html": (
                "<p>" +
                    "an emoji called Heavy Check Mark ✔️" +
                "</p>")
        },
    ]

    const pluginFootnote = [
        {
            "name": "Footnote - Numerical ref and longnote",
            "markdown": (
                "Here is a footnote reference,[^1] and another.[^longnote]\n"+
                "[^1]: Here is the footnote.\n\n"+
                "[^longnote]: Here's one with multiple blocks.\n\n"+
                "    Subsequent paragraphs are indented to show that they belong to the previous footnote."
            ),
            "html": (
                "<p>" +
                    "Here is a footnote reference," +
                    '<sup class="footnote-ref">' +
                        '<a href="#fn1" id="fnref1">' +
                            "[1]" +
                        "</a>" +
                    "</sup>" +
                    " and another." +
                    '<sup class="footnote-ref">' +
                        '<a href="#fn2" id="fnref2">' +
                            "[2]" +
                        "</a>" +
                    "</sup>" +
                "</p>" +
                '<hr class="pf-v6-c-divider footnotes-sep">' +
                '<section class="footnotes">' +
                    "<h2>Footnotes</h2>" +
                    '<ol class="footnotes-list">' +
                        '<li class="footnote-item" id="fn1">' +
                            "<p>" +
                                "Here is the footnote." +
                                '<a class="footnote-backref" href="#fnref1">' +
                                    "↩︎" +
                                "</a>" +
                            "</p>" +
                        "</li>" +
                        '<li class="footnote-item" id="fn2">' +
                            "<p>" +
                                "Here's one with multiple blocks." +
                            "</p>" +
                            "<p>" +
                                "Subsequent paragraphs are indented to show that they belong to the previous footnote." +
                                '<a class="footnote-backref" href="#fnref2">' +
                                    "↩︎" +
                                "</a>" +
                            "</p>" +
                        "</li>" +
                    "</ol>" +
                "</section>"
            )
        },
        {
            "name": "Footnote - longnote only",
            "markdown": "some random text with a footnote^[this is a footnote description]. more text",
            "html": (
                "<p>" +
                    "some random text with a footnote" +
                    '<sup class="footnote-ref">' +
                        '<a href="#fn1" id="fnref1">' +
                            "[1]" +
                        "</a>" +
                    "</sup>" +
                    ". more text" +
                "</p>" +
                '<hr class="pf-v6-c-divider footnotes-sep">' +
                '<section class="footnotes">' +
                    "<h2>Footnotes</h2>" +
                    '<ol class="footnotes-list">' +
                        '<li class="footnote-item" id="fn1">' +
                            "<p>" +
                                "this is a footnote description" +
                                '<a class="footnote-backref" href="#fnref1">' +
                                    "↩︎" +
                                "</a>" +
                            "</p>" +
                        "</li>" +
                    "</ol>" +
                "</section>"
            )
        },
        {
            "name": "Footnote - Numerical ref separate description",
            "markdown": "some random text with a footnote[^1].\n\n\n[^1]: footnote description is this text",
            "html": (
                "<p>" +
                    "some random text with a footnote" +
                    '<sup class="footnote-ref">' +
                        '<a href="#fn1" id="fnref1">' +
                            "[1]" +
                        "</a>" +
                    "</sup>" +
                    "." +
                "</p>" +
                '<hr class="pf-v6-c-divider footnotes-sep">' +
                '<section class="footnotes">' +
                    "<h2>Footnotes</h2>" +
                    '<ol class="footnotes-list">' +
                        '<li class="footnote-item" id="fn1">' +
                            "<p>" +
                                "footnote description is this text" +
                                '<a class="footnote-backref" href="#fnref1">' +
                                    "↩︎" +
                                "</a>" +
                            "</p>" +
                        "</li>" +
                    "</ol>" +
                "</section>"
            )
        },
        {
            "name": "Footnote - Numerical ref separate description Multi",
            "markdown": "some random text with a footnote[^1].\n\nanother random text with a footnote[^2].\n\n\n[^1]: footnote description is this text\n[^2]: footnote description two is this text",
            "html": (
                "<p>" +
                    "some random text with a footnote" +
                    '<sup class="footnote-ref">' +
                        '<a href="#fn1" id="fnref1">' +
                            "[1]" +
                        "</a>" +
                    "</sup>" +
                    "." +
                "</p>" +


                "<p>" +
                    "another random text with a footnote" +
                    '<sup class="footnote-ref">' +
                        '<a href="#fn2" id="fnref2">' +
                            "[2]" +
                        "</a>" +
                    "</sup>" +
                    "." +
                "</p>" +


                '<hr class="pf-v6-c-divider footnotes-sep">' +
                '<section class="footnotes">' +
                    "<h2>Footnotes</h2>" +
                    '<ol class="footnotes-list">' +
                        '<li class="footnote-item" id="fn1">' +
                            "<p>" +
                                "footnote description is this text" +
                                '<a class="footnote-backref" href="#fnref1">' +
                                    "↩︎" +
                                "</a>" +
                            "</p>" +
                        "</li>" +


                        '<li class="footnote-item" id="fn2">' +
                            "<p>" +
                                "footnote description two is this text" +
                                '<a class="footnote-backref" href="#fnref2">' +
                                    "↩︎" +
                                "</a>" +
                            "</p>" +
                        "</li>" +

                    "</ol>" +
                "</section>"
            )
        },
    ]

    const PluginSubScript = [
        {
            "name": "Sub Script",
            "markdown": "a paragraph with ~subscript~ text in the middle.",
            "html": "<p>a paragraph with <sub>subscript</sub> text in the middle.</p>"
        },
        {
            "name": "Sub Script - with space",
            "markdown": "a paragraph with ~sub\\ script~ text in the middle.",
            "html": "<p>a paragraph with <sub>sub script</sub> text in the middle.</p>"
        },
    ]

    const PluginSuperScript = [
        {
            "name": "Super Script",
            "markdown": 'a paragraph with ^superscript^ text in the middle.',
            "html": "<p>a paragraph with <sup>superscript</sup> text in the middle.</p>"
        },
        {
            "name": "Super Script - with space",
            "markdown": 'a paragraph with ^super\\ script^ text in the middle.',
            "html": "<p>a paragraph with <sup>super script</sup> text in the middle.</p>"
        },
    ]

    const pluginTaskList = [
        {
            "name": "TaskList ",
            "markdown": "- [ ] uncheck tasklist item\n\n - [x] checked tasklist item",
            "html": (
                '<ul class="contains-task-list">' +
                    '<li class="task-list-item">' +
                        "<p>" +
                            '<input class="task-list-item-checkbox" disabled="" type="checkbox">' +
                            " uncheck tasklist item" +
                        "</p>" +
                    "</li>" +
                    '<li class="task-list-item">' +
                        "<p>" +
                        '<input class="task-list-item-checkbox" disabled="" type="checkbox" checked="">' +
                            " checked tasklist item" +
                        "</p>" +
                    "</li>" +
                "</ul>"
            )
        },
    ]

    const pluginHTMLWhiteList = [
        {
            "name": "HTMLWhitelist - Details/Summary - Inline",
            "markdown": "<details><summary>the title</summary>the text body</details>",
            "html": (
                "<details>" +
                    "<summary>" +
                        "the title" +
                    "</summary>" +
                        "the text body" +
                "</details>"
            )
        },
        {
            "name": "HTMLWhitelist - Details/Summary - Block",
            "markdown": "<details>\n\n<summary>the title</summary>\n\nthe text body\n\n</details>",
            "html": (
                "<details>" +
                    "<summary>" +
                        "the title" +
                    "</summary>" +
                    "<p>" +
                        "the text body" +
                    "</p>" +
                "</details>"
            )
        },
        {
            "name": "HTMLWhitelist - span - block",
            "markdown": (
                '<span style="text-align: center">\n' +
                '\n' +
                "This is a paragraph that contains a html comment after it\n" +
                "\n" +
                "This is the last paragraph and is after the html comment\n" +
                "</span>"
            ),
            "html": (
                '<span style="text-align: center;">' +
                "<p>" +
                    "This is a paragraph that contains a html comment after it" +
                "</p>" +
                "<p>" +
                    "This is the last paragraph and is after the html comment" +
                "</p>" +
                "</span>"
            )
        },
        {
            "name": "HTMLWhitelist - span - inline",
            "markdown": (
                '<span style="text-align: center">' +
                "This is a paragraph that contains a html comment after it"  +
                "</span>" +
                " This is the last paragraph and is after the html comment"
            ),
            "html": (
                '<span style="text-align: center;">' +
                    "This is a paragraph that contains a html comment after it" +
                "</span>" +
                    " This is the last paragraph and is after the html comment"
            )
        },
    ]


    const pluginTestCases = [
        ...pluginAdmonition,
        ...pluginEmoji,
        ...pluginFootnote,
        ...PluginSubScript,
        ...PluginSuperScript,
        ...pluginTaskList,
        ...pluginHTMLWhiteList,
    ];



    test.each(pluginTestCases)(
        '$name',
        ({ markdown, html, env = {} }) => {

            render(
                <RenderMarkdown env={env} markdownDocument = {markdown} />
            )

            // await waitFor(() => {
            //     const svg = document.querySelector('svg')
            //     expect(svg).not.toBeNull()
            // })

            const rendered = document.querySelector("div[class='markdown pf-v6-c-content']")


            expect(String(rendered.innerHTML).replace("\n", '')).not.toBe('')

            /**
             * No new-line char before and/or after html tag.
             * 
             * New-line char within content is fine and maybe required for rendering
             */
            expect(String(rendered.innerHTML).replace(">\n", '>').replace("\n<", '<')).toBe(html)
        })



    describe("front-matter", () => {

        const frontMatterParams = [
            {
                "name": "Object, Single - Array",
                "markdown": "---\ntitle:\n  - one\n---",
                "expected": {
                    title: [
                        'one'
                    ]
                }
            },
            {
                "name": "Object, Single - Boolean 0",
                "markdown": "---\ntitle: false\n---",
                "expected": {
                    title: false
                }
            },
            {
                "name": "Object, Single - Boolean 1",
                "markdown": "---\ntitle: true\n---",
                "expected": {
                    title: true
                }
            },
            {
                "name": "Object, Single - Number",
                "markdown": "---\ntitle: 55\n---",
                "expected": {
                    title: 55
                }
            },
            {
                "name": "Object, Single - String",
                "markdown": "---\ntitle: the value\n---",
                "expected": {
                    title: "the value"
                }
            },
            {
                "name": "Object, Single - Object of Boolean 0",
                "markdown": "---\ntitle:\n  sub: false\n---",
                "expected": {
                    title: {
                        sub: false
                    }
                }
            },
            {
                "name": "Object, Single - Object of Boolean 1",
                "markdown": "---\ntitle:\n  sub: true\n---",
                "expected": {
                    title: {
                        sub: true
                    }
                }
            },
            {
                "name": "Object, Single - Object of Number",
                "markdown": "---\ntitle:\n  sub: 88\n---",
                "expected": {
                    title: {
                        sub: 88
                    }
                }
            },
            {
                "name": "Object, Single - Object of String",
                "markdown": "---\ntitle:\n  sub: value\n---",
                "expected": {
                    title: {
                        sub: "value"
                    }
                }
            },
            {
                "name": "Object, Multiple - String",
                "markdown": "---\ntitle: the value\ndescription: another value\n---",
                "expected": {
                    title: "the value",
                    description: "another value"
                }
            },
            {
                "name": "Array - Boolean",
                "markdown": "---\n- false\n- true\n---",
                "expected": [
                    false,
                    true
                ]
            },
            {
                "name": "Array - Number",
                "markdown": "---\n- 17\n- 37\n- 73\n---",
                "expected": [
                    17,
                    37,
                    73
                ]
            },
            {
                "name": "Array - Object of Boolean 0",
                "markdown": "---\n- key: false\n---",
                "expected": [
                    { key: false}
                ]
            },
            {
                "name": "Array - Object of Boolean 1",
                "markdown": "---\n- key: true\n---",
                "expected": [
                    { key: true}
                ]
            },
            {
                "name": "Array - Object of Number",
                "markdown": "---\n- key: 37\n---",
                "expected": [
                    { key: 37}
                ]
            },
            {
                "name": "Array - Object of String",
                "markdown": "---\n- key: value\n---",
                "expected": [
                    { key: "value"}
                ]
            },
            {
                "name": "Array - String",
                "markdown": "---\n- one\n- two\n---",
                "expected": [
                    'one',
                    'two'
                ]
            },
        ]

        test.each(frontMatterParams)(
            "$name",
            ({ markdown, expected, env = {} }) => {


            let frontMatter = null

            const mdCallBack = (value) => {
                frontMatter = value;
            }

            render(
                <RenderMarkdown
                    env={env}
                    frontmatterCallback={mdCallBack}
                    markdownDocument = {markdown}
                />
            )

            expect(JSON.stringify(frontMatter)).toBe(JSON.stringify(expected))

        });
    });

});



describe("Plugins - JSX Objects", () => {

    const pluginModelTag = [
        {
            "name": "Model Tag",
            "markdown": "$device-1",
            "html": String(
                '<p>'+
                    '<span class="text-inline">'+
                        '<a href="/device/1" data-discover="true">'+
                            '<span class="badge-icon icon">'+
                                '<span class="pf-v6-c-icon">'+
                                    '<span class="pf-v6-c-icon__content pf-m-xl">'+
                                        '<span title="device">'+
                                            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" className="pf-v6-svg" fill="currentColor" height="auto" role="img" width="auto">'+
                                                '<path d="M48-144v-72h864v72H48Zm120-120q-29.7 0-50.85-21.15Q96-306.3 96-336v-408q0-29.7 21.15-50.85Q138.3-816 168-816h624q29.7 0 50.85 21.15Q864-773.7 864-744v408q0 29.7-21.15 50.85Q821.7-264 792-264H168Zm0-72h624v-408H168v408Zm0 0v-408 408Z">'+
                                                '</path>'+
                                            '</svg>'+
                                        '</span>' +
                                    '</span>'+
                                '</span>'+
                            '</span>'+
                            '<span class="text">'+
                                'a name,'+
                            '</span>'+
                            '<span class="sub-script metadata">'+
                                'device '+
                            '</span>'+
                        '</a>'+
                    '</span>'+
                '</p>'
            ),
            "env": {
                "models": {
                    "device": {
                        "1": {
                            "title": "a name",
                            "url": "/device/1"
                        }
                    },
                }
            }
        },
    ]

    const pluginTicketLink = [
        {
            "name": "Ticket Link",
            "markdown": "a ticket reference is numerical and prefixed with a hash. #1",
            "html": String(
                '<p>'+
                    'a ticket reference is numerical and prefixed with a hash. ' +
                    '<span class="text-inline">' +
                        '<span class="badge-icon icon ticket-status-icon ticket-status-icon-new">' +
                            '<span class="pf-v6-c-icon pf-m-lg">' +
                                '<span class="pf-v6-c-icon__content pf-m-xl">' + 
                                    '<span title="ticket_status_new">' +
                                        // '<span>' +
                                            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" className="pf-v6-svg" fill="currentColor" height="auto" role="img" width="auto">' +
                                                '<path d=\"M440-280h80v-160h160v-80H520v-160h-80v160H280v80h160v160Zm40 200q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z">' +
                                                '</path>' +
                                            '</svg>' +
                                        // '</span>' +
                                    '</span>' +
                                '</span>' +
                            '</span>' +
                        '</span>' +
                        '<a href="/ticket/1" data-discover="true">' +
                            '<span class="sub-script metadata">' +
                                ' #1 ' +
                            '</span>' +
                            '<span class="text">' +
                                'a name,' +
                            '</span>' +
                            '<span class="sub-script metadata">' +
                                'request ' +
                            '</span>' +
                        '</a>' +
                    '</span>' +
                '</p>'
            ),
            "env": {
                "tickets": {
                    "1": {
                        "status": "new",
                        "type": "request",
                        "title": "a name",
                        "url": "/ticket/1"
                    }
                }
            }
        }
    ]


    const pluginTestCases = [
        ...pluginModelTag,
        ...pluginTicketLink,
    ];



    test.each(pluginTestCases)(
        '$name',
        async ({ markdown, html, env = {} }) => {

            render(
                <MemoryRouter>
                    <RenderMarkdown env={env} markdownDocument = {markdown} />
                </MemoryRouter>
            )

            await waitFor(() => {
                const svg = document.querySelector('svg')
                expect(svg).not.toBeNull()
            })

            const rendered = document.querySelector("div[class='markdown pf-v6-c-content']")


            expect(String(rendered.innerHTML).replace("\n", '')).not.toBe('')

            /**
             * No new-line char before and/or after html tag.
             * 
             * New-line char within content is fine and maybe required for rendering
             */
            expect(String(rendered.innerHTML).replace(">\n", '>').replace("\n<", '<')).toBe(html)

        })

});
