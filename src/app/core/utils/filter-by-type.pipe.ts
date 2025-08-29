import { Pipe, PipeTransform } from '@angular/core';
import { Property } from '../models/property.model';

@Pipe({
  name: 'filterByType'
})
export class FilterByTypePipe implements PipeTransform {
  transform(properties: Property[], type: string): Property[] {
    if (!type) return properties;
    return properties.filter(property => property.type === type);
  }
}
