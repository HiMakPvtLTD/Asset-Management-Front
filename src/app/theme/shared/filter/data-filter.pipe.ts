import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'dataFilter'
})
export class DataFilterPipe implements PipeTransform {
  transform(items: any[], filterOnKey: string, filterBy: string): any[] {
    if (!items || !filterBy) {
      return items;
    }
    return items.filter(item =>
      item[filterOnKey]?.toLowerCase().includes(filterBy.toLowerCase())
    );
  }
}
