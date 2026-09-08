import { Pipe, PipeTransform } from '@angular/core';

const UNITS = ['B', 'KB', 'MB', 'GB'] as const;
const STEP = 1024;

// Formatação de tamanhos de ficheiros. Função + pipe é a convenção do projeto para
// formatação de domínio (ver shared/client-status.ts).
export function fileSize(bytes: number | null | undefined): string {
  if (bytes == null || bytes < 0) {
    return '-';
  }

  let value = bytes;
  let unit = 0;
  while (value >= STEP && unit < UNITS.length - 1) {
    value /= STEP;
    unit++;
  }

  const formatted = new Intl.NumberFormat('pt-PT', {
    maximumFractionDigits: unit === 0 ? 0 : 1,
  }).format(value);
  return `${formatted} ${UNITS[unit]}`;
}

@Pipe({ name: 'fileSize' })
export class FileSizePipe implements PipeTransform {
  transform(bytes: number | null | undefined): string {
    return fileSize(bytes);
  }
}
