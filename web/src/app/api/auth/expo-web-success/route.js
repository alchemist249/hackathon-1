// Only works when DEV_AUTH=true
export async function GET(request) {
  if (process.env.DEV_AUTH !== 'true') {
    return new Response('Dev auth disabled', { status: 403 });
  }

  const fakeUser = {
    id: 'devuser123',
    email: 'dev@example.com',
    name: 'Developer',
  };

  const fakeToken = 'dev-token-123';

  const message = {
    type: 'AUTH_SUCCESS',
    jwt: fakeToken,
    user: fakeUser,
  };

  return new Response(
    `
    <html>
      <body>
        <script>
          window.parent.postMessage(${JSON.stringify(message)}, '*');
        </script>
      </body>
    </html>
    `,
    {
      headers: {
        'Content-Type': 'text/html',
      },
    }
  );
}