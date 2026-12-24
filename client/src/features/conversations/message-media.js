export function shareUrl(value) {
  const text = value.trim();
  if (!/^https?:\/\//iu.test(text) || /\s/u.test(text)) return null;
  try {
    const url = new URL(text);
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) return null;
    return url;
  } catch {
    return null;
  }
}

export function outgoingMessage(text, attachments) {
  const lines = attachments.map(({ kind, url }) => (kind === 'image' ? `![Ảnh tham khảo](${url})` : url));
  return [text.trim(), ...lines].filter(Boolean).join('\n');
}

export function messageParts(text) {
  return text.split(/\r?\n/u).map((line) => {
    const image = /^!\[Ảnh tham khảo\]\((https:\/\/[^\s]+)\)$/u.exec(line);
    const url = image && shareUrl(image[1]);
    return url ? { image: url.href } : { text: line };
  });
}
