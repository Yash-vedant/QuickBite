import { testProviders } from '../../../test-providers';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WhyQuickbiteComponent } from './why-quickbite.component';

describe('WhyQuickbiteComponent', () => {
  let component: WhyQuickbiteComponent;
  let fixture: ComponentFixture<WhyQuickbiteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({providers: testProviders,
      imports: [WhyQuickbiteComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WhyQuickbiteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
