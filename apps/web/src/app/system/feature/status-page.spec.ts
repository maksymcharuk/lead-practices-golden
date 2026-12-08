import { provideHttpClient } from '@angular/common/http';
import { SystemStatus } from '@app/contracts';
import { render, screen } from '@testing-library/angular';
import { userEvent } from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { StatusPage } from './status-page';

const up: SystemStatus = { database: 'up', checkedAt: '2026-01-15T10:00:00.000Z' };
const server = setupServer();

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' });
});
afterEach(() => {
  server.resetHandlers();
});
afterAll(() => {
  server.close();
});

function respondWith(body: object, status = 200) {
  server.use(http.get('*/api/status', () => HttpResponse.json(body, { status })));
}

async function renderPage() {
  await render(StatusPage, { providers: [provideHttpClient()] });
}

describe('StatusPage', () => {
  it('says when everything works', async () => {
    respondWith(up);
    await renderPage();
    expect(await screen.findByText('The API and the database are working.')).toBeTruthy();
  });

  it('says when the database is unreachable', async () => {
    respondWith({ ...up, database: 'down' });
    await renderPage();
    expect(await screen.findByText(/cannot reach the database/)).toBeTruthy();
  });

  it('treats a response that breaks the contract as an error', async () => {
    respondWith({ database: 'maybe' });
    await renderPage();
    expect(await screen.findByText(/could not be loaded/)).toBeTruthy();
  });

  it('recovers from a failed request when the user tries again', async () => {
    respondWith({ error: 'internal_error' }, 500);
    await renderPage();
    await screen.findByText(/could not be loaded/);

    respondWith(up);
    await userEvent.click(screen.getByRole('button', { name: 'Check again' }));
    expect(await screen.findByText('The API and the database are working.')).toBeTruthy();
  });
});
