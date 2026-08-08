import { Pipe, PipeTransform } from '@angular/core';

const GENDER_LABELS: Record<string, string> = {
  M: 'Masculino',
  F: 'Feminino',
};

export function genderLabel(gender: string | null | undefined): string {
  return (gender && GENDER_LABELS[gender]) || '';
}

@Pipe({ name: 'genderLabel' })
export class GenderLabelPipe implements PipeTransform {
  transform(gender: string | null | undefined): string {
    return genderLabel(gender);
  }
}
