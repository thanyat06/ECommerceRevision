import { FormControl } from '@angular/forms';
import { postalCodeValidator } from './postal-code.validator';

describe('postalCodeValidator', () => {
  const validator = postalCodeValidator();

  it('should accept a six-digit postal code', () => {
    const control = new FormControl('600001');

    expect(validator(control)).toBeNull();
  });

  it('should reject a five-digit postal code', () => {
    const control = new FormControl('60000');

    expect(validator(control)).toEqual({
      invalidPostalCode: true
    });
  });

  it('should reject alphabetic characters', () => {
    const control = new FormControl('ABC123');

    expect(validator(control)).toEqual({
      invalidPostalCode: true
    });
  });
});