const isBlank = (block) => {
  if (block.type === 'paragraph' && block.paragraph.rich_text.length === 0) {
    return true
  }
  return false
}

const handleBlock = (block) => {
  if (block.type === 'paragraph') {
    block.paragraph.rich_text.forEach((text) => {
      // add line break
      text.plain_text = text.plain_text.replace(/\n/, '<br>')
    })
  }
}

export { isBlank, handleBlock }
