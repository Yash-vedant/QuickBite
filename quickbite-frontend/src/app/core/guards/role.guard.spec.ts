import { testProviders } from '../../test-providers';
import { TestBed } from '@angular/core/testing';
import { CanActivateFn } from '@angular/router';

import { roleGuard } from './role.guard';

describe('roleGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) => 
      TestBed.runInInjectionContext(() => roleGuard(...guardParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({providers: testProviders,});
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });
});
