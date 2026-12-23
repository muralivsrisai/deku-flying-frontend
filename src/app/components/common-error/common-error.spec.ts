import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommonError } from './common-error';

describe('CommonError', () => {
  let component: CommonError;
  let fixture: ComponentFixture<CommonError>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommonError],
    }).compileComponents();

    fixture = TestBed.createComponent(CommonError);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
