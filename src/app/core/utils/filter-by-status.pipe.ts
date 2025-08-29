import { Pipe, PipeTransform } from '@angular/core';
import { Property } from '../models/property.model';

@Pipe({
  name: 'filterByStatus'
})
export class FilterByStatusPipe implements PipeTransform {
  transform(properties: Property[], status: string): Property[] {
    if (!status) return properties;
    return properties.filter(property => property.propertyStatus === status);
  }
}
