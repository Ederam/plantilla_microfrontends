import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PrincipalPequeno } from './principalPequeno';

describe('PrincipalPequeno', () => {
  let component: PrincipalPequeno;
  let fixture: ComponentFixture<PrincipalPequeno>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PrincipalPequeno],
    }).compileComponents();

    fixture = TestBed.createComponent(PrincipalPequeno);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
