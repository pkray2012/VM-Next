import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { eventDetailsResponseSchema } from '@vm-web/shared';
import { of } from 'rxjs';

import global from '../../../../../public/translate/de-DE/global.json';
import library from '../../../../../public/translate/de-DE/library.scope.json';
import { ActionRunner, ConfirmService } from '../../../core/actions/action-runner';
import { PrintLauncher } from '../../../core/actions/pending-features';
import { ApiClient } from '../../../core/api/api-client';
import { SessionStore } from '../../../core/auth/session.store';
import { BrandingStore } from '../../../core/branding/branding.store';
import { EditEventPage } from './edit-event-page';

const details = {
  id: 'e1',
  name: 'Frühjahrskonzert',
  date: '2027-04-10',
  ensemble: { id: 'en1', name: 'Verein' },
  showInMyArea: true,
  updatedAt: '2026-12-17T10:00:00.000Z',
};

const entry = (id: string) => ({ scoreId: id, title: `Stück ${id}`, composer: null });

describe('EditEventPage (N-16)', () => {
  async function header(count: number): Promise<string> {
    const setlist = { items: Array.from({ length: count }, (_, i) => entry(`s${i + 1}`)), nextCursor: null };
    const get = vi.fn((_url: string, schema: unknown) => of(schema === eventDetailsResponseSchema ? details : setlist));
    TestBed.configureTestingModule({
      imports: [
        EditEventPage,
        TranslocoTestingModule.forRoot({
          langs: { 'de-DE': global, 'library/de-DE': library },
          translocoConfig: { availableLangs: ['de-DE'], defaultLang: 'de-DE' },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideRouter([]),
        { provide: ApiClient, useValue: { get } },
        { provide: SessionStore, useValue: { can: () => true } },
        { provide: ActionRunner, useValue: {} },
        { provide: ConfirmService, useValue: {} },
        { provide: PrintLauncher, useValue: {} },
        { provide: BrandingStore, useValue: { clubName: () => null } },
      ],
    });
    const fixture = TestBed.createComponent(EditEventPage);
    fixture.componentRef.setInput('eventId', 'e1');
    await fixture.whenStable();
    fixture.detectChanges();
    return (fixture.nativeElement as HTMLElement).querySelector('h1 + p')?.textContent ?? '';
  }

  it('counts one piece in the setlist in the singular', async () => {
    expect(await header(1)).toContain('1 Stück in der Setlist');
  });

  it('counts several pieces in the plural', async () => {
    expect(await header(3)).toContain('3 Stücke in der Setlist');
  });
});
