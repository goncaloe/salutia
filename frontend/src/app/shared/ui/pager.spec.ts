import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Pager } from './pager';

describe('Pager', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [Pager] });
  });

  function create(total: number, page: number): ComponentFixture<Pager> {
    const fixture = TestBed.createComponent(Pager);
    fixture.componentRef.setInput('total', total);
    fixture.componentRef.setInput('page', page);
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

  // com 20 itens fixos por página, 20 registos dão 1 página só, por isso os saltos
  // só são verificáveis com totais maiores (docs/design/assets/crm.js:719-723).
  describe('sequência de páginas', () => {
    it('mostra todas as páginas quando cabem sem saltos', () => {
      expect(sequence(create(40, 1))).toBe('1 2');
    });

    it('trunca à direita na primeira página', () => {
      expect(sequence(create(400, 1))).toBe('1 2 … 20');
    });

    it('trunca dos dois lados no meio', () => {
      expect(sequence(create(400, 10))).toBe('1 … 9 10 11 … 20');
    });

    it('trunca à esquerda na última página', () => {
      expect(sequence(create(400, 20))).toBe('1 … 19 20');
    });

    it('mostra sempre uma página, mesmo sem resultados', () => {
      expect(sequence(create(0, 1))).toBe('1');
    });
  });

  describe('lado esquerdo — página actual', () => {
    it('mostra a página actual e o total de páginas', () => {
      const text = create(400, 10).nativeElement.querySelector('.pager__side').textContent;
      expect(text.replace(/\s+/g, ' ').trim()).toBe('Página 10 de 20');
    });

    it('mostra a página 1 de 1 sem resultados', () => {
      const text = create(0, 1).nativeElement.querySelector('.pager__side').textContent;
      expect(text.replace(/\s+/g, ' ').trim()).toBe('Página 1 de 1');
    });
  });

  describe('lado direito — total de itens', () => {
    it('mostra o total e a unidade', () => {
      const fixture = create(40, 1);
      fixture.componentRef.setInput('unit', 'clientes');
      fixture.detectChanges();
      const text = fixture.nativeElement.querySelector('.pager__side--end').textContent;
      expect(text.replace(/\s+/g, ' ').trim()).toBe('40 clientes');
    });

    it('usa "registos" como unidade por omissão', () => {
      const text = create(40, 1).nativeElement.querySelector('.pager__side--end').textContent;
      expect(text.replace(/\s+/g, ' ').trim()).toBe('40 registos');
    });
  });

  describe('navegação', () => {
    it('escreve a página escolhida no model', () => {
      const fixture = create(400, 10);
      const target: HTMLButtonElement = fixture.nativeElement.querySelector(
        '[aria-label="Página 11"]',
      );
      target.click();
      expect(fixture.componentInstance.page()).toBe(11);
    });

    it('desactiva as setas nos extremos', () => {
      const first = create(40, 1).nativeElement;
      expect(first.querySelector('[aria-label="Página anterior"]').disabled).toBe(true);
      expect(first.querySelector('[aria-label="Página seguinte"]').disabled).toBe(false);

      const last = create(40, 2).nativeElement;
      expect(last.querySelector('[aria-label="Página anterior"]').disabled).toBe(false);
      expect(last.querySelector('[aria-label="Página seguinte"]').disabled).toBe(true);
    });
  });
});
