import { testProviders } from '../../../test-providers';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeliveryPartnersComponent } from './delivery-partners.component';

describe('DeliveryPartnersComponent', () => {
  let component: DeliveryPartnersComponent;
  let fixture: ComponentFixture<DeliveryPartnersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({providers: testProviders,
      imports: [DeliveryPartnersComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeliveryPartnersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
