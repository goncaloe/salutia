import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { ClientDocument, DocumentsService } from './documents-service';

// Primeiro spec de serviço do projeto, logo o padrão de mock de HttpClient fica definido
// aqui. Nota: o httpResource dispara o pedido a partir de um effect, por isso não há nada
// pendente até os efeitos correrem - é preciso whenStable() antes do expectOne e outra vez
// depois do flush antes de ler o signal. Sem isso o expectOne atira
// "Expected one matching request, found none" sem nada apontar para aqui.
describe('DocumentsService', () => {
  let httpTesting: HttpTestingController;
  let service: DocumentsService;

  const DOC: ClientDocument = {
    id: 9,
    filename: 'contrato.pdf',
    description: 'Contrato assinado',
    contentType: 'application/pdf',
    sizeBytes: 8,
    createdAt: '2026-09-08T10:00:00Z',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    httpTesting = TestBed.inject(HttpTestingController);
    service = TestBed.inject(DocumentsService);
  });

  afterEach(() => httpTesting.verify());

  async function settle(): Promise<void> {
    // O httpResource dispara o pedido a partir de um effect. O tick corre os effects e o
    // setTimeout deixa o scheduler executar o que eles agendaram - o pedido fica registado
    // no HttpTestingController na volta. Não usar whenStable(): com um pedido pendente ele
    // só resolve depois do flush, o que deadlocka o teste.
    TestBed.tick();
    await new Promise((resolve) => setTimeout(resolve));
  }

  it('não faz pedido enquanto o clientId é null', async () => {
    await settle();

    httpTesting.expectNone(() => true);
  });

  it('carrega os documentos do cliente selecionado', async () => {
    service.selectedClientId.set(42);
    await settle();

    httpTesting.expectOne('/api/clients/42/documents').flush([DOC]);
    await settle();

    expect(service.documents()).toEqual([DOC]);
  });

  it('upload faz POST de FormData, sem Content-Type manual, e acrescenta o documento sem refetch', async () => {
    service.selectedClientId.set(42);
    await settle();
    httpTesting.expectOne('/api/clients/42/documents').flush([]);
    await settle();

    const file = new File(['conteudo'], 'contrato.pdf', { type: 'application/pdf' });
    let created: ClientDocument | null = null;
    service.upload(42, file, 'Contrato assinado').subscribe((doc) => (created = doc));

    const req = httpTesting.expectOne('/api/clients/42/documents');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toBeInstanceOf(FormData);
    // Se alguém acrescentar um header Content-Type manual, o boundary perde-se.
    expect(req.request.headers.get('Content-Type')).toBeNull();

    req.flush(DOC);

    expect(created).toEqual(DOC);
    expect(service.documents()).toEqual([DOC]);
  });

  it('remove tira a linha do signal sem refetch', async () => {
    service.selectedClientId.set(42);
    await settle();
    httpTesting.expectOne('/api/clients/42/documents').flush([DOC]);
    await settle();

    service.remove(42, 9).subscribe();

    const req = httpTesting.expectOne('/api/clients/42/documents/9');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    expect(service.documents()).toEqual([]);
  });

  it('contentUrl constrói o URL de abrir e de descarregar', () => {
    expect(service.contentUrl(42, 9)).toBe('/api/clients/42/documents/9/content');
    expect(service.contentUrl(42, 9, true)).toBe('/api/clients/42/documents/9/content?download=true');
  });
});
