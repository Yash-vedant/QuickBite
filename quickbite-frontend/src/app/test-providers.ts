import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';

export const testProviders = [
  provideHttpClient(), provideHttpClientTesting(), provideRouter([]), provideNoopAnimations()
];
