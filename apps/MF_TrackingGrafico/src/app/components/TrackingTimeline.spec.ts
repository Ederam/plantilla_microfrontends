import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TrackingTimeline } from './TrackingTimeline';

describe('TrackingTimeline', () => {
  let component: TrackingTimeline;
  let fixture: ComponentFixture<TrackingTimeline>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrackingTimeline],
    }).compileComponents();

    fixture = TestBed.createComponent(TrackingTimeline);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
