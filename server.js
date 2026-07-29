const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');

process.env.NEXT_DISABLE_SWC = '1';
process.env.NODE_ENV = 'development';

const dev = true;
const hostname = 'localhost';
const port = 3000;

const app = next({ dev, hostname, port, dir: __dirname });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  createServer(async (req, res) => {
    try {
      await handle(req, res);
    } catch (err) {
      console.error('Error handling request:', err);
      res.statusCode = 500;
      res.end('Internal Server Error');
    }
  }).listen(port, (err) => {
    if (err) throw err;
    console.log(`> RentWheels 3D Server running on http://${hostname}:${port}`);
  });
}).catch((err) => {
  console.error('Failed to prepare Next app:', err);
  process.exit(1);
});
