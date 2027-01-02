import DOMPurify from 'dompurify';

import
    React, {
        useEffect,
        useState
} from 'react';

import {
    Link
} from 'react-router';

import hljs from 'highlight.js'

import markdownIt from "markdown-it";
import {
    full as emoji
} from 'markdown-it-emoji'

import YAML from "yaml"

import '../styles/markdown.css'

import model_link_plugin from './markdown_plugins/ModelLink';
import ticket_link_plugin from './markdown_plugins/TicketLink';
import html_whitelist_plugin from './markdown_plugins/HTMLWhitelist';



const anchor = require('markdown-it-anchor').default

let mdFrontMatter = null



const md = markdownIt({
    linkify: true,
    highlight: function (str, lang) {

        if (lang && hljs.getLanguage(lang)) {

            try {
                return '<pre><code class="hljs">' +
                    hljs.highlight(str, { language: lang, ignoreIllegals: true }).value +
                    '</code></pre>';
            } catch (__) {}

        }
    
        return '<pre><code class="hljs">' + md.utils.escapeHtml(str) + '</code></pre>';

    },
    html: false,
    breaks: false,
})

    .use(require('markdown-it-front-matter'), function(fm) {

        mdFrontMatter = YAML.parse(fm);

    })

    .use( require( 'markdown-it-admon' ) )

    .use( anchor, { permalink: true} )

    .use( emoji )

    .use( require('markdown-it-footnote') )

    .use(require('markdown-it-sub'))

    .use(require('markdown-it-sup'))

    .use( require('markdown-it-task-lists') )

    .use(ticket_link_plugin)

    .use(model_link_plugin)

    .use(html_whitelist_plugin);



const VOID_ELEMENTS = new Set([
  "br",
  "hr",
  "input",
]);


/**
 * Additional attributes to add to HTML elements.
 */
const ADDITIONAL_ATTRIBUTES = {
    table: [
        ['class', 'pf-v6-c-table pf-m-grid-md pf-m-compact']
    ],
    thead: [
        ['class', 'pf-v6-c-table__thead']
    ],
    tr: [
        ['class', 'pf-v6-c-table__tr']
    ],
    th: [
        ['class', 'pf-v6-c-table__th']
    ],
    tbody: [
        ['class', 'pf-v6-c-table__tbody']
    ],
    td: [
        ['class', 'pf-v6-c-table__td']
    ],
};


/**
 * @summary Turns markdownIt attrs into props
 * 
 * @category Function
 * @since 0.1.0
 */
function attrsToProps(attrs) {

    if (!attrs) return {};

    const props: {[key: string]: any} = {};

    for (let [name, value] of attrs) {

        name = String(name).trim()
        value = String(value).trim()

        if( name === undefined || value === undefined ) continue;
        else if (name === "class") props.className = value;
        else if (name === "style") {

            // convert to jsx styles
            props.style = {};

            for (const declaration of value.split(';')) {

                const separator = declaration.indexOf(':');

                if (separator === -1) continue;

                const property = declaration.slice(0, separator).trim();
                const propertyValue = declaration.slice(separator + 1).trim();

                if (!property || !propertyValue) continue;

                const convertedName = property.replace(/-([a-z])/g, (_, c) => c.toUpperCase());

                props.style[convertedName] = propertyValue;

            }

        }
        else if (name === "tabindex") props.tabIndex = value;
        else if( ['checked', 'disabled'].includes(name) ) props[name] = typeof(value) === 'boolean' ? value : true
        else props[name] = value;

    }


    return props;

}


md.renderer.rules.footnote_ref = (tokens, idx, options, env, slf) => {
    const id = md.renderer.rules.footnote_anchor_name(tokens, idx, options, env, slf)

    const caption = md.renderer.rules.footnote_caption(tokens, idx, options, env, slf)
    let refid = id

    if (tokens[idx].meta.subId > 0) refid += `:${tokens[idx].meta.subId}`


    return {
        Tag: 'sup',
        props: { ...attrsToProps([
            ["class", "footnote-ref"]
        ])},
        children: [
            {
                Tag: 'a',
                props: { ...attrsToProps([
                    ["href",`#fn${id}`],
                    ["id",`fnref${refid}`]
                ])},
                children: [
                    caption
                ]
            }
        ]
    };

}


md.renderer.rules.footnote_anchor = (tokens, idx, options, env, slf) => {
    let id = md.renderer.rules.footnote_anchor_name(tokens, idx, options, env, slf)

    if (tokens[idx].meta.subId > 0) id += `:${tokens[idx].meta.subId}`


    return {
        Tag: 'a',
        props: { ...attrsToProps([
            ["class", "footnote-backref"],
            ["href",`#fnref${id}`]
        ])},
        children: [
            "\u21a9\uFE0E"
        ]
    };

}



md.renderer.rules.footnote_open = (tokens, idx, options, env, slf) => {

    let id = md.renderer.rules.footnote_anchor_name(tokens, idx, options, env, slf)

    if (tokens[idx].meta.subId > 0) id += `:${tokens[idx].meta.subId}`

    return {
        Tag: 'li',
        props: { ...attrsToProps([
            ["class", "footnote-item"],
            ["id",`fn${id}`]
        ])},
        children: []
    }
}


md.renderer.rules.footnote_block_open = () => {
    return [
        {
            Tag: 'hr',
            props: { ...attrsToProps([
                ["class", "pf-v6-c-divider footnotes-sep"]
            ])}
        },
        {
            Tag: 'section',
            props: { ...attrsToProps([
                ["class", "footnotes"]
            ])},
            children: [{
                Tag: 'h2',
                children: [
                    "Footnotes"
                ]
            },
            {
                Tag: 'ol',
                props: { ...attrsToProps([
                    ["class", "footnotes-list"]
                ])},
                children: []
            }]
        }
    ];
};





function tokensToJSX(tokens, depth = 0) {
    const output = [];

    const stack = [{ children: output }];

    tokens.forEach((token, idx) => {

        const key = `${depth}-${idx}`;

        const Tag = token.tag;


        if (token.jsx != null) {

            stack[stack.length - 1].children.push(token.jsx);

            return;

        }


        if (token.type.endsWith("_open") && Tag) {

            let element

            let props

            if( Tag === 'a' ) {
                /**
                 * Update HTML anchor tags to use react-router.Link
                 */

                let group_attrs = []

                for( let group of token.attrs ) {

                    let attrs = []

                    for( let attr of group) {
                        if( attr === 'href') {

                            attrs.push('to');
                            continue;

                        }

                        attrs.push(attr);


                    }

                    group_attrs.push(attrs);
                }

                props = { ...attrsToProps([...(group_attrs || []), ...(ADDITIONAL_ATTRIBUTES[token.tag] || [])]) };

                element = { Tag: Link, props, children: [] };

            } else {

                props = { ...attrsToProps([...(token.attrs || []), ...(ADDITIONAL_ATTRIBUTES[token.tag] || [])]) };

                element = { Tag, props, children: [] };

            }

                stack[stack.length - 1].children.push(element);

                stack.push(element);

        } else if( (token.type === 'fence' || token.type === 'code_block') && token.tag === 'code' ) {

            const lang = String(token.info || '').trim();

            const rawHtml = lang && hljs.getLanguage(lang)
                ? hljs.highlight(token.content, {
                    language: lang,
                    ignoreIllegals: true
                }).value
                : token.content;

            const safeHtml = DOMPurify.sanitize(rawHtml);

            stack[stack.length - 1].children.push(
                <pre key={key}>
                    <code
                        className="hljs"
                        dangerouslySetInnerHTML={{ __html: safeHtml }}
                    />
                </pre>
            );


            return;


        }  else if ( ["emoji", "front_matter", "text"].includes(token.type) ) {

            /**
             * DOMPurify not really required, as this is only emoji `:code:` or
             * plain text. However if markdown-it or a plugin changes it could
             * set the content field to contain html, so clean-it-up.
             */

            stack[stack.length - 1].children.push(DOMPurify.sanitize(token.content));


        } else if ( token.type === "code_inline" && token.content !== null ) {

            const props = { ...attrsToProps(token.attrs) };

            const children = [token.content];

            stack[stack.length - 1].children.push({ Tag, props, children });


        } else if ( token.type === "footnote_anchor" ) {

            const element = md.renderer.rules.footnote_anchor(tokens, idx, md.options, {docId: 0}, md.renderer)

            stack[stack.length - 1 ].children.push(
                element
            )


        } else if ( token.type === "footnote_block_open" ) {
            
            const element = md.renderer.rules.footnote_block_open(tokens, idx, md.options)

            stack[stack.length - 1 ].children.push(
                ...element
            )

            let aasd4 = 'ss'

            stack.push(element[element.length - 1]);


        } else if ( token.type === "footnote_open" ) {
        
            const sectionIDX = stack[stack.length - 1].children.length - 1

            const sectionElement = stack[stack.length - 1].children[sectionIDX]

            const olIDX = sectionElement.children.length - 1

            const olElement = sectionElement.children[ olIDX ]

            const element = md.renderer.rules.footnote_open(tokens, idx, md.options, {}, md.renderer)

            sectionElement.children.push(
                element
            )

            stack.push(element);


        } else if ( token.type === 'footnote_ref' ) {

            const element = md.renderer.rules.footnote_ref(tokens, idx, md.options, {docId: 0}, md.renderer)

            stack[stack.length - 1].children.push(element);


        } else if( token.type.endsWith("html_block") && token.content ) {

            stack[stack.length - 1].children.push(md.utils.escapeHtml(token.content));


        } else if( token.type === "html_inline" && token.content ) {

            const re = new RegExp(/<(?<tag>[a-z-]+)\s(?<attrs>.+)>/g);

            const attrs_re = new RegExp(/(?<name>[a-z]+)(?:\=")(?<value>[^"]*)(?:\")/g);

            const inline_html = [ ...String(token.content).matchAll(re) ]

            const found_attrs = [ ...String(inline_html[0].groups.attrs).matchAll(attrs_re)].map(m => [m.groups.name, m.groups.value])


            const element = {
                Tag: inline_html[0].groups.tag,
                props: { ...attrsToProps(found_attrs) },
                children: []
            }

            stack[stack.length - 1].children.push(element);


        }else if( token.tag === 'hr' && token.type === 'hr') {

            const props = { ...attrsToProps([ ['class', 'pf-v6-c-divider'] ]) };

            stack[stack.length - 1].children.push({ Tag, props });


        } else if ( token.type === "inline" && token.children ) {

            const children = tokensToJSX(token.children, depth + 1);

            stack[stack.length - 1].children.push(...children);


        }else if(
            (token.type.endsWith("_close") && Tag)
            || [
                "footnote_block_close",
                "footnote_close",
                "paragraph_close"
            ].includes(token.type)
        ) {

            stack.pop();

        } else if (VOID_ELEMENTS.has(token.tag)) {

            const props = { ...attrsToProps(token.attrs) };

            stack[stack.length - 1].children.push({ Tag, props });


        } else {

            const unknownToken = {
                content: token.content,
                props: attrsToProps(token.attrs),
                tag: Tag,
                type: token.type,
                token: token
            }

            /**
             * Capture tokens not parsed above. Something's clearly changed
             * As this error is not supposed to display.
             */
            console.warn('Unknown Token', unknownToken)


        }
    });


    function renderElement(elementOrString, index) {

        if (!elementOrString) return null;

        if (typeof elementOrString === "string") {
            return elementOrString.replace(/^"|"$/g, '');
        }

        if (React.isValidElement(elementOrString)) return elementOrString;

        if (typeof elementOrString !== "object" || !("Tag" in elementOrString)) return elementOrString;

        const { Tag, props = {}, children } = elementOrString;

        if (VOID_ELEMENTS.has(Tag)) {
            return <Tag key={index} {...props} />;
        }

        if( ! Tag ) return;

        return (
            <Tag key={index} {...props}>
                {(children || []).map(renderElement)}
            </Tag>
        );
    }


    return output.map(renderElement);
}



/**
 * 
 * @summary Updates all markdown links so they render correctly
 * 
 * @category Function
 * @since 0.18.0
 */
function preRenderHyperlinkUpdate({ markdown }) {

    let updatedMarkdown = markdown


    let relativeReplace = document.location.pathname
    let cleanURL = document.location.pathname
    let idLink = ''

    if( String(relativeReplace).includes('#') ) {
    
        idLink = relativeReplace.split('#')[1]

        relativeReplace = relativeReplace.split('#')[0]
        cleanURL = relativeReplace
    
    }


    let pathSplit = String(relativeReplace).split('/')
    let relativeReplaceTwo = relativeReplace
    let relativeReplaceThree = relativeReplace
    let relativeReplaceFour = relativeReplace

    if( cleanURL.endsWith('/') ) {

        pathSplit = String(relativeReplace).substring(1).substring(0, String(document.location.pathname).length -2).split('/')

        relativeReplace = String(cleanURL.substring(
            0, String(cleanURL).length - 1
        )).split(
            `/${pathSplit[pathSplit.length - 1]}/`
        )[0]

        relativeReplaceTwo = String(cleanURL.substring(
            0, String(cleanURL).length - 1
        )).split(
            `/${pathSplit[pathSplit.length - 3]}/`
        )[0]

        relativeReplaceThree = String(cleanURL.substring(
            0, String(cleanURL).length - 1
        )).split(
            `/${pathSplit[pathSplit.length - 4]}/`
        )[0]

        relativeReplaceFour = String(cleanURL.substring(
            0, String(cleanURL).length - 1
        )).split(
            `/${pathSplit[pathSplit.length - 5]}/`
        )[0]

    } else {

        relativeReplace = String(cleanURL).split(
            new RegExp(`\\/${pathSplit[pathSplit.length - 2]}(?=\\/|$)`)
        )[0]

        relativeReplaceTwo = String(cleanURL).split(
            new RegExp(`\\/${pathSplit[pathSplit.length - 3]}(?=\\/|$)`)
        )[0]

        relativeReplaceThree = String(cleanURL).split(
            new RegExp(`\\/${pathSplit[pathSplit.length - 4]}(?=\\/|$)`)
        )[0]

        relativeReplaceFour = String(cleanURL).split(
            new RegExp(`\\/${pathSplit[pathSplit.length - 5]}(?=\\/|$)`)
        )[0]

        cleanURL = String(cleanURL).split(
            new RegExp(`\\/${pathSplit[pathSplit.length - 1]}(?=\\/|$)`)
        )[0]

        cleanURL = `${cleanURL}/`

    }

    updatedMarkdown = String(
        updatedMarkdown
    ).replaceAll(
        '(./', `(${cleanURL}`
    ).replaceAll(
        '(../../../../', 
        `(${relativeReplaceFour}/`
    ).replaceAll(
        '(../../../', 
        `(${relativeReplaceThree}/`
    ).replaceAll(
        '(../../', 
        `(${relativeReplaceTwo}/`
    ).replaceAll(
        '(../', 
        `(${relativeReplace}/`
    ).replaceAll(
        'index.md)', ')'
    ).replaceAll(
        /\.md(#[a-zA-Z0-9\-_]+)?\)/g, '$1)'
    )


    return updatedMarkdown
}



/**
 * @summary Named params for RenderMarkdown
 */
export interface RenderMarkdownNamedParams {

    className?: string

    env: object

    full_width?: boolean

    frontmatterCallback?

    /**
     * The markdown document to render
     * 
     * @since 0.18.0
     */
    markdownDocument: string
}



/**
 * 
 * @summary Render a markdown document
 * 
 * @category Function
 * @expandType RenderMarkdownNamedParams
 * @since 0.1.0
 */
export default function RenderMarkdown({
    className = null,
    env,
    full_width=false,
    frontmatterCallback = null,
    markdownDocument
}: RenderMarkdownNamedParams) {

    const [tokens, setTokens] = useState([]);

    if( env === undefined ) {
        
        throw Error("'env' parameter must be specified. if not required use empty object `{}`");

    }


    useEffect(() => {

        if( frontmatterCallback 
            && mdFrontMatter !== null
        ) {
            frontmatterCallback(mdFrontMatter)
        }

    }, [
        mdFrontMatter
    ]);


    useEffect(() => {

        if (typeof markdownDocument !== "string") {

            setTokens([]);

            return;
        }

        const updatedMarkdown = preRenderHyperlinkUpdate({ markdown: markdownDocument })

        const parsed = md.parse(updatedMarkdown, env);

        setTokens(parsed);

    }, [
        markdownDocument,
        env
    ]);


    let class_name = 'markdown pf-v6-c-content'

    if( className ) {

        class_name = class_name.concat(' ' + className)
    }


    if( full_width ) {
        class_name = class_name.concat(' full-width')
    }


    return (
        tokens &&
        <div className={class_name}>
            {tokensToJSX(tokens)}
        </div>
    );
}
