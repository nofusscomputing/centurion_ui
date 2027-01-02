/**
 * HTML tag White Listing
 * 
 * Allows adding HTML tags to an "allow" list for them to be renderable.
 * 
 * HTML comments are always enabled and by default so are `details` and `summary`
 * tags.
 * 
 * This plugin is modified from the `html_block` rule from markdown-it source code.
 * 
 * Original Source / Details: 
 *   URL:     https://github.com/markdown-it/markdown-it/blob/0fe7ccb4b7f30236fb05f623be6924961d296d3/lib/rules_block/html_block.mjs
 *   Licence: MIT
 *   Fetced:  28 Jan 25
 */
let whitelisted_tags = []


function html_whitelist (state, startLine, endLine, silent) {

  let pos = state.bMarks[startLine] + state.tShift[startLine]
  let max = state.eMarks[startLine]

  const HTML_SEQUENCE = [
        // [/^<!--/,        /-->/,   true],    // When commented out, the comments dont render
    new RegExp('^</?(' + whitelisted_tags.join('|') + ')(?=[\\s/>])[^>]*>', 'i'),
    /^$/,
    true,
  ]



  // if it's indented more than 3 spaces, it should be a code block
  // if (state.sCount[startLine] - state.blkIndent >= 4) { return false }    // Allow rendeing under lists

  if (state.src.charCodeAt(pos) !== 0x3C/* < */) { return false }


  let lineText = String(state.src.slice(pos, max)).replace('><', '>\n<')

  if (!HTML_SEQUENCE[0].test(lineText)) { return false }

  if (silent) {
    // true if this sequence can be a terminator, false otherwise
    return HTML_SEQUENCE[2]
  }

  let nextLine = startLine + 1

  // If we are here - we detected HTML block.
  // Let's roll down till block end.
  if (!HTML_SEQUENCE[1].test(lineText)) {
    for (; nextLine < endLine; nextLine++) {
      if (state.sCount[nextLine] < state.blkIndent) { break }

      pos = state.bMarks[nextLine] + state.tShift[nextLine]
      max = state.eMarks[nextLine]
      lineText = state.src.slice(pos, max)

      if (HTML_SEQUENCE[1].test(lineText)) {
        if (lineText.length !== 0) { nextLine++ }
        break
      }
    }
  }

  state.line = nextLine

  /*

  Implementation has a potential security flaw. any html on the same line is rendered, even if it's not in list.

  token.content = state.getLines(startLine, nextLine, state.blkIndent, true).replace('<hr>','&lt;hr&gt;')

  */
  const content = state.getLines(startLine, nextLine, state.blkIndent, true)

  const tagRegex = /<\/?([a-z][a-z0-9:-]*)\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi
  const attrRegex = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g

  let lastIndex = 0

  for (const match of content.matchAll(tagRegex)) {

    const fullTag = match[0]
    const tag = match[1].toLowerCase()

    if (!whitelisted_tags.includes(tag)) {
      continue
    }

    const textContent = content.slice(lastIndex, match.index).replace(/^\s+$/, '')

    if (textContent) {
      const token = state.push('inline', '', 0)
      token.content = textContent
      token.children = []
    }

    if (fullTag.startsWith('</')) {

      const token = state.push(`${tag}_close`, tag, -1)
      token.content = ''

    } else {

      const token = state.push(`${tag}_open`, tag, 1)
      token.content = ''

      for (const attr of match[2].matchAll(attrRegex)) {
        token.attrSet(
          attr[1],
          attr[2] ?? attr[3] ?? attr[4] ?? ''
        )
      }

      if (fullTag.endsWith('/>')) {
        const closeToken = state.push(`${tag}_close`, tag, -1)
        closeToken.content = ''
      }
    }

    lastIndex = match.index + fullTag.length
  }

  const remaining = content.slice(lastIndex).replace(/^\s+$/, '')

  if (remaining) {
    const token = state.push('inline', '', 0)
    token.content = remaining
    token.children = []
  }

  return true
}


export default function html_whitelist_plugin (md, options = {tags: ["details", "summary", "span"]}) {

  whitelisted_tags = options.tags

  md.block.ruler.before('paragraph', 'html_whitelist', html_whitelist, {
    alt: ['paragraph']
  })

};