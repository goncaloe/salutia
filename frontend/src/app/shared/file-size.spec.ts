import { fileSize, FileSizePipe } from './file-size';

describe('fileSize', () => {
  it('formata bytes sem casas decimais', () => {
    expect(fileSize(0)).toBe('0 B');
    expect(fileSize(512)).toBe('512 B');
    expect(fileSize(1023)).toBe('1023 B');
  });

  it('formata KB com vírgula decimal', () => {
    expect(fileSize(1024)).toBe('1 KB');
    expect(fileSize(1536)).toBe('1,5 KB');
  });

  it('formata MB', () => {
    expect(fileSize(10 * 1024 * 1024)).toBe('10 MB');
  });

  it('devolve um travessão para valores ausentes', () => {
    expect(fileSize(null)).toBe('-');
    expect(fileSize(undefined)).toBe('-');
  });
});

describe('FileSizePipe', () => {
  const pipe = new FileSizePipe();

  it('usa a mesma formatação da função', () => {
    expect(pipe.transform(1536)).toBe(fileSize(1536));
  });
});
