import { Pipe, PipeTransform } from '@angular/core';
import { Property } from '../models/property.model';

@Pipe({
  name: 'searchTerm'
})
export class SearchTermPipe implements PipeTransform {
  transform(properties: Property[], search: string): Property[] {
    if (!search) return properties;
    search = search.toLowerCase();
    return properties.filter(property =>
      property.title.toLowerCase().includes(search) ||
      property.type?.toLowerCase().includes(search) ||
      property.location?.toLowerCase().includes(search)
    );
  }
}
