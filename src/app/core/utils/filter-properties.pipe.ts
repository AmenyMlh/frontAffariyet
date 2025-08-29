import { Pipe, PipeTransform } from '@angular/core';
import { Property } from '../models/property.model'; 

@Pipe({
  name: 'filterProperties'
})
export class FilterPropertiesPipe implements PipeTransform {
  transform(properties: Property[], filter: any): Property[] {
    if (!properties || !filter) {
      return properties;
    }

    return properties.filter(property => {
      return (
        (filter.title ? property.title.toLowerCase().includes(filter.title.toLowerCase()) : true) &&

        (filter.description ? property.description.toLowerCase().includes(filter.description.toLowerCase()) : true) &&

        (filter.type ? property.type.toLowerCase().includes(filter.type.toLowerCase()) : true) &&

        (filter.propertyStatus ? property.propertyStatus.toLowerCase().includes(filter.propertyStatus.toLowerCase()) : true) &&

        (filter.priceMin || filter.priceMax ? 
          (filter.priceMin ? property.price >= filter.priceMin : true) && 
          (filter.priceMax ? property.price <= filter.priceMax : true) : 
          true
        ) &&

        (filter.location ? property.location.toLowerCase().includes(filter.location.toLowerCase()) : true)
      );
    });
  }
}
