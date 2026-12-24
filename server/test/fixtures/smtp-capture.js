'use strict';
// Local SMTP receiver for tests, not a production mail server or transport.
const net = require('node:net');

async function smtpCapture() {
  const state = { messages: [], rejectData: false };
  const sockets = new Set();
  const server = net.createServer((socket) => {
    sockets.add(socket);
    socket.setEncoding('utf8');
    socket.on('error', () => {});
    socket.on('close', () => sockets.delete(socket));
    socket.write('220 localhost ESMTP test receiver\r\n');
    let buffer = '';
    let data = null;
    let envelope = [];
    socket.on('data', (chunk) => {
      buffer += chunk;
      for (let index; (index = buffer.indexOf('\r\n')) >= 0;) {
        const line = buffer.slice(0, index);
        buffer = buffer.slice(index + 2);
        if (data !== null) {
          if (line !== '.') {
            data.push(line.startsWith('..') ? line.slice(1) : line);
            continue;
          }
          if (state.rejectData) socket.write('451 4.3.0 Temporary test failure\r\n');
          else {
            state.messages.push({ envelope: [...envelope], data: data.join('\r\n') });
            socket.write('250 2.0.0 Accepted\r\n');
          }
          data = null;
        } else if (/^(EHLO|HELO)\b/i.test(line)) socket.write('250-localhost\r\n250 SIZE 1048576\r\n');
        else if (/^MAIL FROM:/i.test(line)) {
          envelope = [line];
          socket.write('250 OK\r\n');
        } else if (/^RCPT TO:/i.test(line)) {
          envelope.push(line);
          socket.write('250 OK\r\n');
        } else if (/^DATA$/i.test(line)) {
          data = [];
          socket.write('354 End with a dot\r\n');
        } else if (/^QUIT$/i.test(line)) socket.end('221 Bye\r\n');
        else if (/^(RSET|NOOP)$/i.test(line)) socket.write('250 OK\r\n');
        else socket.write('500 Unsupported command\r\n');
      }
    });
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  return {
    ...state,
    messages: state.messages,
    port: server.address().port,
    setRejectData(value) {
      state.rejectData = value;
    },
    async close() {
      const done = new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
      for (const socket of sockets) socket.destroy();
      await done;
    },
  };
}

function messageText(message) {
  const index = message.data.indexOf('\r\n\r\n');
  const headers = message.data.slice(0, index);
  let body = message.data.slice(index + 4);
  if (/Content-Transfer-Encoding: base64/i.test(headers))
    return Buffer.from(body.replace(/\s/g, ''), 'base64').toString('utf8');
  if (/Content-Transfer-Encoding: quoted-printable/i.test(headers)) {
    body = body.replace(/=\r\n/g, '').replace(/=([0-9a-f]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
    return Buffer.from(body, 'latin1').toString('utf8');
  }
  return body;
}

module.exports = { smtpCapture, messageText };
