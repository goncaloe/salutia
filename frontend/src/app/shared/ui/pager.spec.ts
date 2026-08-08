import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Pager } from './pager';

describe('Pager', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [Pager] });
  });

  function create(total: number, page: number, pageSize = 10): ComponentFixture<Pager> {
    const fixture = TestBed.createComponent(Pager);
    fixture.componentRef.setInput('total', total);
    fixture.componentRef.setInput('page', page);
    fixture.componentRef.setInput('pageSize', pageSize);
    fixture.detectChanges();
    return fixture;
  }

  /** Sequência de páginas visível, com "…" onde há saltos. As setas não têm texto. */
  function sequence(fixture: ComponentFixture<Pager>): string {
    const nodes: NodeListOf<Element> = fixture.nativeElement.querySelectorAll(
      '.pager__n > button, .pager__n > span.gap',
    );
    return Array.from(nodes)
      .map((el) => el.textContent?.trim() ?? '')
      .filter((text) => text !== '')
      .join(' ');
  }

  // 20 registos de seed dão no máximo 2 páginas, por isso os saltos só são
  // verificáveis aqui (docs/design/assets/crm.js:719-723).
  describe('sequência de páginas', () => {
    it('mostra todas as páginas quando cabem sem saltos', () => {
      expect(sequence(create(20, 1))).toBe('1 2');
    });

    it('trunca à direita na primeira página', () => {
      expect(sequence(create(200, 1))).toBe('1 2 … 20');
    });

    it('trunca dos dois lados no meio', () => {
      expect(sequence(create(200, 10))).toBe('1 … 9 10 11 … 20');
    });

    it('trunca à esquerda na última página', () => {
      expect(sequence(create(200, 20))).toBe('1 … 19 20');
    });

    it('mostra sempre uma página, mesmo sem resultados', () => {
      expect(sequence(create(0, 1))).toBe('1');
    });
  });

  describe('intervalo apresentado', () => {
    it('conta a partir do início da página actual', () => {
      const text = create(20, 2).nativeElement.querySelector('.pager__side--end').textContent;
      expect(text.replace(/\s+/g, ' ').trim()).toBe('11–20 de 20 registos');
    });

    it('mostra 0–0 sem resultados', () => {
      const text = create(0, 1).nativeElement.querySelector('.pager__side--end').textContent;
      expect(text.replace(/\s+/g, ' ').trim()).toBe('0–0 de 0 registos');
    });
  });

  describe('navegação', () => {
    it('escreve a página escolhida no model', () => {
      const fixture = create(200, 10);
      const target: HTMLButtonElement = fixture.nativeElement.querySelector(
        '[aria-label="Página 11"]',
      );
      target.click();
      expect(fixture.componentInstance.page()).toBe(11);
    });

    it('desactiva as setas nos extremos', () => {
      const first = create(20, 1).nativeElement;
      expect(first.querySelector('[aria-label="Página anterior"]').disabled).toBe(true);
      expect(first.querySelector('[aria-label="Página seguinte"]').disabled).toBe(false);

      const last = create(20, 2).nativeElement;
      expect(last.querySelector('[aria-label="Página anterior"]').disabled).toBe(false);
      expect(last.querySelector('[aria-label="Página seguinte"]').disabled).toBe(true);
    });
  });

  describe('tamanho da página', () => {
    it('reflecte o tamanho ligado no select', () => {
      const select: HTMLSelectElement = create(200, 1, 25).nativeElement.querySelector(
        '.pager__side select',
      );
      expect(select.value).toBe('25');
    });

    it('repõe a página a 1 ao mudar de tamanho', () => {
      const fixture = create(200, 10);
      const select: HTMLSelectElement = fixture.nativeElement.querySelector('.pager__side select');
      select.value = '25';
      select.dispatchEvent(new Event('change'));

      expect(fixture.componentInstance.pageSize()).toBe(25);
      expect(fixture.componentInstance.page()).toBe(1);
    });

    it('esconde o select quando não há opções', () => {
      const fixture = TestBed.createComponent(Pager);
      fixture.componentRef.setInput('total', 20);
      fixture.componentRef.setInput('page', 1);
      fixture.componentRef.setInput('pageSize', 10);
      fixture.componentRef.setInput('pageSizeOptions', []);
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.pager__side select')).toBeNull();
      // as colunas laterais mantêm-se, para o grupo de páginas ficar centrado
      expect(fixture.nativeElement.querySelectorAll('.pager__side').length).toBe(2);
    });
  });
});
