import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TrackingService } from './tracking.service';

describe('TrackingService', () => {
    let service: TrackingService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [TrackingService]
        });
        service = TestBed.inject(TrackingService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });



    // Add more test cases here once you provide the actual service implementation
    // For example:
    /*
    it('should fetch tracking data', (done) => {
        const mockData = {...};
        service.getTrackingData().subscribe(data => {
            expect(data).toEqual(mockData);
            done();
        });
    });
    */
});